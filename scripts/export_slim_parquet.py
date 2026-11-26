"""Stage 1: Standalone export and verification of slim Parquet runtime datasets.

Reads the frozen Bowling BCM and PCS delivery contribution `.pkl.gz` files
read-only, extracts strictly the columns required by the FastAPI backend
services, exports slim Parquet datasets alongside the originals, and verifies
row counts, column order, null counts, dtypes, exact values, and duplicate parity.
"""

from __future__ import annotations

import hashlib
import json
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List

import numpy as np
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from backend.core.config import settings

# Exact columns read by BowlingDataService on deliv_df:
# - Startup indexing & phase aggregations: match_id, innings, bowler_id,
#   innings_phase, is_legal_delivery, bowler_runs, is_bowler_wkt, dot_ball,
#   is_boundary_four, is_boundary_six, erp, bcs, bwpa, leverage
# - Tournament-phase leaderboard + get_spell_deliveries(): all remaining fields
BOWLING_DELIVERY_REQUIRED_COLS: frozenset[str] = frozenset({
    "match_id",
    "innings",
    "bowler_id",
    "innings_ball_num",
    "overid",
    "over_ball_num",
    "innings_phase",
    "striker_id",
    "non_striker_id",
    "resolved_dismissed_player_id",
    "batter_runs",
    "bowler_runs",
    "team_runs",
    "extras_type",
    "is_legal_delivery",
    "dot_ball",
    "is_boundary_four",
    "is_boundary_six",
    "is_wicket_event",
    "is_bowler_wkt",
    "dismissal_type_canonical",
    "score_before",
    "wickets_lost_before",
    "legal_balls_remaining_before",
    "score_after",
    "wickets_lost_after",
    "required_run_rate",
    "current_run_rate",
    "exp_bowler_runs",
    "erp",
    "WQM",
    "V_wkt",
    "leverage",
    "dot_pressure_index",
    "rrr_pressure_index",
    "bcs",
    "bwpa",
    "delta_wp_bowl",
})

# Exact columns read by PCSDataService on deliv_df:
# - Startup indexing: match_id, innings, bowler_id
# - get_match_detail() & get_spell_deliveries(): timeline + match metadata fields
PCS_DELIVERY_REQUIRED_COLS: frozenset[str] = frozenset({
    "match_id",
    "innings",
    "bowler_id",
    "innings_ball_num",
    "overid",
    "over_ball_num",
    "striker_id",
    "non_striker_id",
    "is_wicket_event",
    "is_bowler_wkt",
    "dismissal_type_canonical",
    "score_before",
    "wickets_lost_before",
    "legal_balls_remaining_before",
    "current_run_rate",
    "required_run_rate",
    "team_runs",
    "bowler_runs",
    "is_legal_delivery",
    "is_wide",
    "is_no_ball",
    "is_dot_ball",
    "is_boundary_four",
    "is_boundary_six",
    "leverage",
    "pti",
    "swi",
    "dci",
    "sup",
    "leakage",
    "rpe",
    "pcs_delivery",
    "season",
    "match_date",
    "competition_category",
    "venue_id",
})


@dataclass(frozen=True)
class ExportTarget:
    name: str
    source_pkl: Path
    dest_parquet: Path
    required_cols: frozenset[str]


TARGETS: List[ExportTarget] = [
    ExportTarget(
        name="Bowling Delivery Contributions",
        source_pkl=settings.DELIVERIES_FILE,
        dest_parquet=settings.PROCESSED_BOWLING_DIR / "bowling_delivery_contributions_slim_v1.parquet",
        required_cols=BOWLING_DELIVERY_REQUIRED_COLS,
    ),
    ExportTarget(
        name="PCS Delivery Contributions",
        source_pkl=settings.PCS_DELIVERIES_FILE,
        dest_parquet=settings.PROCESSED_PCS_DIR / "pcs_delivery_contributions_slim_v1.parquet",
        required_cols=PCS_DELIVERY_REQUIRED_COLS,
    ),
]


def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def _verify_exact_values(ref_df: pd.DataFrame, pq_df: pd.DataFrame) -> Dict[str, List[str]]:
    """Verify exact value, null, and dtype parity per column between reference and Parquet."""
    dtype_diffs: List[str] = []
    value_diffs: List[str] = []

    for col in ref_df.columns:
        s_ref = ref_df[col]
        s_pq = pq_df[col]

        if str(s_ref.dtype) != str(s_pq.dtype):
            dtype_diffs.append(f"{col}: {s_ref.dtype} -> {s_pq.dtype}")

        null_ref = s_ref.isna().to_numpy()
        null_pq = s_pq.isna().to_numpy()
        if not np.array_equal(null_ref, null_pq):
            value_diffs.append(f"{col}: null mask mismatch")
            continue

        valid = ~null_ref
        if not valid.any():
            continue

        v_ref = s_ref.iloc[valid].to_numpy()
        v_pq = s_pq.iloc[valid].to_numpy()
        if not np.array_equal(v_ref, v_pq):
            value_diffs.append(f"{col}: non-null value mismatch")

    return {"dtype_diffs": dtype_diffs, "value_diffs": value_diffs}


def export_and_verify(target: ExportTarget) -> None:
    """Export slim Parquet file from frozen source pickle and verify complete parity."""
    if not target.source_pkl.exists():
        raise FileNotFoundError(f"Source pickle not found: {target.source_pkl}")

    pre_hash = _sha256(target.source_pkl)
    orig_df = pd.read_pickle(target.source_pkl)

    missing = sorted(target.required_cols - set(orig_df.columns))
    if missing:
        raise KeyError(f"{target.name}: missing expected columns in source pickle: {missing}")

    # Preserve exact original column order and row order
    ordered_cols = [c for c in orig_df.columns if c in target.required_cols]
    ref_df = orig_df[ordered_cols].reset_index(drop=True)

    target.dest_parquet.parent.mkdir(parents=True, exist_ok=True)
    ref_df.to_parquet(
        target.dest_parquet,
        engine="pyarrow",
        compression="zstd",
        row_group_size=10_000,
        index=False,
    )

    post_hash = _sha256(target.source_pkl)
    if pre_hash != post_hash:
        raise RuntimeError(f"Source pickle hash changed unexpectedly for {target.source_pkl}")

    # Read back Parquet and verify against reference slice
    pq_df = pd.read_parquet(target.dest_parquet, engine="pyarrow")

    assert len(pq_df) == len(orig_df) == len(ref_df), (
        f"Row count mismatch: pq={len(pq_df)}, orig={len(orig_df)}"
    )
    assert list(pq_df.columns) == list(ref_df.columns), (
        f"Column names/order mismatch"
    )
    assert pq_df.isna().sum().equals(ref_df.isna().sum()), (
        f"Null count mismatch"
    )

    parity = _verify_exact_values(ref_df, pq_df)
    assert not parity["value_diffs"], f"Exact value mismatches: {parity['value_diffs']}"

    dup_ref = int(ref_df.duplicated().sum())
    dup_pq = int(pq_df.duplicated().sum())
    assert dup_ref == dup_pq, f"Duplicate row count mismatch: ref={dup_ref}, pq={dup_pq}"

    orig_disk_mb = target.source_pkl.stat().st_size / (1024 * 1024)
    pq_disk_mb = target.dest_parquet.stat().st_size / (1024 * 1024)
    orig_ram_mb = orig_df.memory_usage(deep=True).sum() / (1024 * 1024)
    pq_ram_mb = pq_df.memory_usage(deep=True).sum() / (1024 * 1024)

    print(f"=== {target.name} ===")
    print(f"  Source (.pkl.gz): {target.source_pkl.relative_to(PROJECT_ROOT)}")
    print(f"  Output (.parquet): {target.dest_parquet.relative_to(PROJECT_ROOT)}")
    print(f"  Source SHA-256 unchanged: {pre_hash}")
    print(f"  Rows: {len(pq_df)} (orig={len(orig_df)})")
    print(f"  Columns retained: {len(ordered_cols)} / {len(orig_df.columns)} (exact order preserved)")
    print(f"  Retained columns: {ordered_cols}")
    print(f"  Null counts match: PASS (total nulls={int(pq_df.isna().sum().sum())})")
    print(f"  Exact values match: PASS (0 mismatches)")
    print(f"  Duplicate rows: ref={dup_ref}, parquet={dup_pq} (PASS)")
    print(f"  Dtype differences: {parity['dtype_diffs'] if parity['dtype_diffs'] else 'NONE (100% exact match)'}")
    print(f"  Disk size: {orig_disk_mb:.2f} MiB (.pkl.gz) -> {pq_disk_mb:.2f} MiB (.parquet)")
    print(f"  In-memory DataFrame (deep): {orig_ram_mb:.2f} MiB (orig) -> {pq_ram_mb:.2f} MiB (slim parquet)")


def export_match_teams_metadata() -> None:
    """Export lightweight match_teams_meta.json from 798 trajectory JSONs and verify parity."""
    if not settings.BATTING_MATCH_DATA_FILE.exists() or not settings.BATTING_TRAJECTORIES_DIR.exists():
        print("Skipping match_teams_meta.json export: worm_graph sources not found.")
        return

    with open(settings.BATTING_MATCH_DATA_FILE, "r", encoding="utf-8") as f:
        match_stints_raw = json.load(f)

    meta_out: Dict[str, List[str]] = {}
    for mid in sorted(match_stints_raw.keys(), key=lambda x: int(x) if str(x).isdigit() else str(x)):
        t_path = settings.BATTING_TRAJECTORIES_DIR / f"{mid}.json"
        if t_path.exists():
            with open(t_path, "r", encoding="utf-8") as tf:
                tdata = json.load(tf)
            meta_out[str(mid)] = [
                tdata.get("team_a_name") or "",
                tdata.get("team_b_name") or "",
                tdata.get("team_a_color") or "#EC4899",
                tdata.get("team_b_color") or "#3B82F6",
            ]

    out_path = settings.BATTING_MATCH_TEAMS_META_FILE
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(meta_out, f, separators=(",", ":"))

    with open(out_path, "r", encoding="utf-8") as f:
        loaded = json.load(f)
    assert loaded == meta_out, "match_teams_meta.json round-trip mismatch!"
    print(f"=== Batting Match Teams Metadata ===")
    print(f"  Output: {out_path.relative_to(PROJECT_ROOT)} ({len(loaded)} matches, {out_path.stat().st_size / 1024:.2f} KiB)")


def main() -> None:
    for target in TARGETS:
        export_and_verify(target)
    export_match_teams_metadata()
    print("\nStage 1 slim Parquet export and verification completed with 0 errors.")


if __name__ == "__main__":
    main()
