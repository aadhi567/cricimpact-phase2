"""Regression and parity tests for Render 512 MiB RAM optimization."""

from __future__ import annotations

import pandas as pd
import pytest
from fastapi.testclient import TestClient

from backend.core.config import settings
from backend.main import app
from backend.services.batting_data_service import BattingDataService
from backend.services.bowling_data_service import BowlingDataService
from backend.services.pcs_data_service import PCSDataService
from backend.services.pri_data_service import PRIDataService
from backend.services.reference_data import ReferenceDataCache
from ml.contribution.pressure_reliability.filters import load_pakistan_player_ids


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_health_and_zero_retained_delivery_frames(client: TestClient) -> None:
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "healthy"
    assert body["deliveries"] == 190575
    assert body["pcs_deliveries"] == 190575
    assert body["pri_batting_pressure_innings"] == 4857
    assert body["pri_bowling_pressure_spells"] == 5027

    bowl_svc = BowlingDataService.get_instance()
    pcs_svc = PCSDataService.get_instance()
    pri_svc = PRIDataService.get_instance()
    assert bowl_svc._uses_parquet is True
    assert pcs_svc._uses_parquet is True
    assert bowl_svc.deliv_df.empty
    assert pcs_svc.deliv_df.empty
    assert pri_svc.batting_innings_df.empty
    assert pri_svc.bowling_spells_df.empty


def test_reference_data_cache_shared_and_consistent(client: TestClient) -> None:
    ref = ReferenceDataCache.get_instance()
    assert ref.is_loaded is True
    pri_svc = PRIDataService.get_instance()
    assert pri_svc.pakistan_player_ids == load_pakistan_player_ids(settings.PLAYER_MAPPING_FILE)


def test_bowling_tournament_phase_and_spell_endpoint(client: TestClient) -> None:
    t_res = client.get("/api/bowling/tournaments").json()
    comp_id = next(t["comp_id"] for t in t_res["items"] if t["match_count"] >= 5)

    for phase in ("Powerplay", "Middle", "Death"):
        r = client.get(f"/api/bowling/leaderboard?tournament={comp_id}&phase={phase}&min_balls=6")
        assert r.status_code == 200
        assert r.json()["status"] == "success"

    m_res = client.get("/api/bowling/matches?page=1&page_size=3").json()
    mid = (m_res.get("items") or m_res.get("matches"))[0]["match_id"]
    sp_res = client.get(f"/api/bowling/matches/{mid}/spells").json()
    spell_id = sp_res["spells"][0]["spell_id"]

    api_deliv = client.get(f"/api/bowling/spells/{spell_id}/deliveries")
    assert api_deliv.status_code == 200
    items = api_deliv.json()["deliveries"]
    assert len(items) > 0


@pytest.mark.skipif(
    not settings.DELIVERIES_FILE.exists(),
    reason="Original Bowling delivery pickle is absent (untracked for Render; runtime uses slim Parquet)",
)
def test_bowling_spell_parity_with_original_pickle(client: TestClient) -> None:
    m_res = client.get("/api/bowling/matches?page=1&page_size=3").json()
    mid = (m_res.get("items") or m_res.get("matches"))[0]["match_id"]
    sp_res = client.get(f"/api/bowling/matches/{mid}/spells").json()
    spell_id = sp_res["spells"][0]["spell_id"]

    api_deliv = client.get(f"/api/bowling/spells/{spell_id}/deliveries")
    assert api_deliv.status_code == 200
    items = api_deliv.json()["deliveries"]

    orig_df = pd.read_pickle(settings.DELIVERIES_FILE)
    m_id, inn, b_id = (int(x) for x in spell_id.split("_"))
    sub = orig_df[
        (orig_df["match_id"] == m_id) & (orig_df["innings"] == inn) & (orig_df["bowler_id"] == b_id)
    ].sort_values(by=["innings_ball_num", "over_ball_num"])
    assert len(items) == len(sub)
    assert [d["innings_ball_num"] for d in items] == [int(x) for x in sub["innings_ball_num"]]
    assert [d["bcs"] for d in items] == [round(float(x), 3) for x in sub["bcs"]]


def test_pcs_match_detail_endpoint(client: TestClient) -> None:
    m_res = client.get("/api/pcs/matches?page=1&page_size=3").json()
    mid = m_res["matches"][0]["match_id"]

    api_match = client.get(f"/api/pcs/matches/{mid}")
    assert api_match.status_code == 200
    timeline = api_match.json()["delivery_timeline"]
    assert len(timeline) > 0


@pytest.mark.skipif(
    not settings.PCS_DELIVERIES_FILE.exists(),
    reason="Original PCS delivery pickle is absent (untracked for Render; runtime uses slim Parquet)",
)
def test_pcs_match_parity_with_original_pickle(client: TestClient) -> None:
    m_res = client.get("/api/pcs/matches?page=1&page_size=3").json()
    mid = m_res["matches"][0]["match_id"]

    api_match = client.get(f"/api/pcs/matches/{mid}")
    assert api_match.status_code == 200
    timeline = api_match.json()["delivery_timeline"]

    orig_df = pd.read_pickle(settings.PCS_DELIVERIES_FILE)
    sub = orig_df[orig_df["match_id"] == mid].sort_values(["innings", "innings_ball_num"])
    assert len(timeline) == len(sub)
    assert [d["pcs_delivery"] for d in timeline] == [round(float(x), 2) for x in sub["pcs_delivery"]]


def test_batting_bounded_trajectory_cache_and_zero_raw_retention(client: TestClient) -> None:
    bat_svc = BattingDataService.get_instance()
    assert not hasattr(bat_svc, "match_stints_raw")
    assert bat_svc.matches_evaluated_count == 798
    assert len(bat_svc.match_teams_map) == 798

    m_res = client.get("/api/batting/matches?page=1&page_size=24").json()
    for item in m_res["items"][:20]:
        r = client.get(f"/api/batting/matches/{item['match_id']}")
        assert r.status_code == 200
    assert len(bat_svc.trajectory_cache) <= bat_svc.MAX_TRAJECTORY_CACHE
