"""Unit tests for Stage 4 read-only CSV ingestion loader (ml/ingestion/csv_loader.py)."""

from __future__ import annotations

from pathlib import Path

import pandas as pd
import pytest

from ml.ingestion.csv_loader import (
    DatasetSchemaError,
    MissingDatasetFileError,
    _compute_sha256,
    load_raw_datasets,
    load_single_dataset,
)
from ml.ingestion.dataset_registry import DATASET_SPECS
from tests.conftest import build_clean_synthetic_tables, materialize_tables, write_csv


def test_load_raw_datasets_preserves_types_literals_and_nullables(
    synthetic_raw_dir: Path,
) -> None:
    before_hashes = {
        name: _compute_sha256(synthetic_raw_dir / spec.filename)
        for name, spec in DATASET_SPECS.items()
    }

    bundle = load_raw_datasets(raw_dir=synthetic_raw_dir, strict=True)

    assert bundle.all_files_present is True
    assert bundle.all_loaded is True
    assert bundle.has_structural_errors is False

    bbb = bundle.datasets["ball_by_ball"]
    matches = bundle.datasets["matches"]
    p11 = bundle.datasets["playing_eleven"]

    # Literal 'None' strings MUST stay literal 'None', never <NA>/NaN
    assert int((bbb["extras_type"] == "None").sum()) > 0
    assert int((bbb["stroke"] == "None").sum()) == 3
    assert int((bbb["delivery_style"] == "None").sum()) == 1

    # Blank cells become pd.NA (never 0) for nullable integer IDs & booleans
    assert pd.isna(matches.loc[0, "revised_target"])
    assert pd.isna(matches.loc[0, "first_inn_revised_overs"])
    assert matches["man_of_the_match"].dtype == pd.Int64Dtype()
    assert int(matches.loc[0, "man_of_the_match"]) == 0
    assert bbb["dismissed_player_id"].dtype == pd.Int64Dtype()
    assert pd.isna(bbb.loc[0, "dismissed_player_id"])

    bench_row = p11.loc[~p11["is_played"]].iloc[0]
    assert pd.isna(bench_row["batting_order"])
    assert pd.isna(bench_row["is_captain"])
    assert pd.isna(bench_row["is_wk"])

    # Raw CSVs remain byte-for-byte identical
    after_hashes = {
        name: _compute_sha256(synthetic_raw_dir / spec.filename)
        for name, spec in DATASET_SPECS.items()
    }
    assert after_hashes == before_hashes


def test_missing_file_handling_strict_and_non_strict(synthetic_raw_dir: Path) -> None:
    (synthetic_raw_dir / "playing_eleven.csv").unlink()

    bundle = load_raw_datasets(raw_dir=synthetic_raw_dir, strict=False)
    assert bundle.summaries["playing_eleven"].exists is False
    assert bundle.summaries["playing_eleven"].loaded is False
    assert bundle.get("playing_eleven") is None
    assert bundle.get("ball_by_ball") is not None

    with pytest.raises(MissingDatasetFileError):
        load_single_dataset("playing_eleven", raw_dir=synthetic_raw_dir, strict=True)


def test_missing_column_and_unexpected_extra_column_preservation(tmp_path: Path) -> None:
    tables = build_clean_synthetic_tables()
    cols, rows = tables["competitions"]
    # Add unexpected column without removing expected columns
    tables["competitions"] = (cols + ["vendor_note"], [r + ["kept_value"] for r in rows])
    # Drop required column in teams
    t_cols, t_rows = tables["teams"]
    tables["teams"] = (t_cols[:-1], [r[:-1] for r in t_rows])

    raw_dir = materialize_tables(tmp_path / "raw", tables)
    bundle = load_raw_datasets(raw_dir=raw_dir, strict=False)

    comp_sum = bundle.summaries["competitions"]
    assert comp_sum.loaded is True
    assert comp_sum.unexpected_columns == ("vendor_note",)
    comp_df = bundle.datasets["competitions"]
    assert "vendor_note" in comp_df.columns
    assert list(comp_df["vendor_note"]) == ["kept_value", "kept_value"]

    team_sum = bundle.summaries["teams"]
    assert team_sum.missing_columns == ("team_name",)

    with pytest.raises(DatasetSchemaError):
        load_single_dataset("teams", raw_dir=raw_dir, strict=True)


def test_ragged_row_detection_and_strict_rejection(tmp_path: Path) -> None:
    tables = build_clean_synthetic_tables()
    raw_dir = materialize_tables(tmp_path / "raw", tables)

    # Append a ragged extra-comma line to teams.csv
    teams_path = raw_dir / "teams.csv"
    with teams_path.open("a", encoding="utf-8", newline="") as fh:
        fh.write("100,99,Extra Team,TrailingExtraCol\n")

    bundle = load_raw_datasets(raw_dir=raw_dir, strict=False)
    t_sum = bundle.summaries["teams"]
    assert t_sum.bad_col_rows == 1
    assert len(t_sum.bad_col_row_examples) == 1

    with pytest.raises(DatasetSchemaError):
        load_single_dataset("teams", raw_dir=raw_dir, strict=True)


def test_parse_error_does_not_silently_coerce_to_zero(tmp_path: Path) -> None:
    tables = build_clean_synthetic_tables()
    b_cols, b_rows = tables["ball_by_ball"]
    runs_idx = b_cols.index("runs")
    b_rows[0][runs_idx] = "bad_int"
    tables["ball_by_ball"] = (b_cols, b_rows)

    raw_dir = materialize_tables(tmp_path / "raw", tables)
    df, summary = load_single_dataset("ball_by_ball", raw_dir=raw_dir, strict=False)
    assert df is not None
    assert summary.parse_error_columns == {"runs": 1}
    assert df.loc[0, "runs"] == "bad_int"


def test_duplicate_rows_are_never_silently_dropped(tmp_path: Path) -> None:
    tables = build_clean_synthetic_tables()
    p_cols, p_rows = tables["playing_eleven"]
    # Duplicate an active row (as occurs in Super Over feeds)
    p_rows.append(list(p_rows[0]))
    tables["playing_eleven"] = (p_cols, p_rows)

    raw_dir = materialize_tables(tmp_path / "raw", tables)
    df, summary = load_single_dataset("playing_eleven", raw_dir=raw_dir, strict=False)
    assert df is not None
    assert len(df) == len(p_rows)
    assert summary.row_count == len(p_rows)


def test_write_csv_empty_file_fails_cleanly(tmp_path: Path) -> None:
    tables = build_clean_synthetic_tables()
    raw_dir = materialize_tables(tmp_path / "raw", tables)
    write_csv(raw_dir / "competitions.csv", [], [])
    # overwrite truly empty
    (raw_dir / "competitions.csv").write_text("", encoding="utf-8")

    df, summary = load_single_dataset("competitions", raw_dir=raw_dir, strict=False)
    assert df is None
    assert summary.loaded is False
    assert summary.error_message is not None
