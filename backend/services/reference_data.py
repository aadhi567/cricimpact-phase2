"""Shared read-only reference CSV cache to avoid duplicate loads across backend services."""

from __future__ import annotations

from typing import Dict, Optional, Set
import pandas as pd

from backend.core.config import settings
from ml.contribution.pressure_reliability.schema import PAKISTAN_TEAM_NAMES


class ReferenceDataCache:
    """Singleton holding shared player/team/match/competition metadata loaded once."""

    _instance: Optional["ReferenceDataCache"] = None

    def __init__(self) -> None:
        self.is_loaded: bool = False
        self.player_names: Dict[int, str] = {}
        self.team_names: Dict[int, str] = {}
        self.bowling_pakistan_ids: Set[int] = set()
        self.pri_pakistan_ids: Set[int] = set()
        self.competitions_df: pd.DataFrame = pd.DataFrame()
        self.matches_df: pd.DataFrame = pd.DataFrame()
        self.match_to_comp: Dict[int, int] = {}

    @classmethod
    def get_instance(cls) -> "ReferenceDataCache":
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def ensure_loaded(self) -> "ReferenceDataCache":
        """Load shared CSV reference mappings once and discard transient DataFrames."""
        if self.is_loaded:
            return self

        if settings.PLAYER_MAPPING_FILE.exists():
            mapping_df = pd.read_csv(settings.PLAYER_MAPPING_FILE)
            self.player_names = dict(zip(mapping_df["player_id"].astype(int), mapping_df["player_name"]))
            self.team_names = dict(zip(mapping_df["team_id"].astype(int), mapping_df["team_name"]))

            team_upper = mapping_df["team_name"].astype(str).str.strip().str.upper()
            pak_mask_bowl = team_upper.isin(["PAKISTAN", "PAKISTAN A", "PAK"])
            self.bowling_pakistan_ids = set(
                mapping_df.loc[pak_mask_bowl, "player_id"].dropna().astype(int).unique()
            )

            team_clean = mapping_df["team_name"].fillna("").astype(str).str.strip()
            pak_mask_pri = team_clean.isin(PAKISTAN_TEAM_NAMES)
            self.pri_pakistan_ids = set(
                mapping_df.loc[pak_mask_pri, "player_id"].dropna().astype(int).unique()
            )
            del mapping_df

        comp_path = settings.RAW_DIR / "competitions.csv"
        matches_path = settings.RAW_DIR / "matches.csv"
        if comp_path.exists():
            self.competitions_df = pd.read_csv(comp_path)
        if matches_path.exists():
            self.matches_df = pd.read_csv(matches_path)
            self.match_to_comp = dict(
                zip(self.matches_df["match_id"].astype(int), self.matches_df["comp_id"].astype(int))
            )

        self.is_loaded = True
        return self
