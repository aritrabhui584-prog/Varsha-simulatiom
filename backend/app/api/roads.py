import json
from pathlib import Path
from typing import Optional
from fastapi import APIRouter
from backend.app.models.schemas import RoadFeatureCollection
from backend.app.engines.simulation_engine import SimulationEngine

router = APIRouter(prefix="/roads", tags=["Roads"])

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "roads.geojson"

@router.get("", response_model=RoadFeatureCollection)
def get_roads(
    scenario: Optional[str] = None,
    timeline: Optional[str] = None,
    step: Optional[str] = None
):
    sc_val = scenario if isinstance(scenario, str) else None
    tl_val = timeline if isinstance(timeline, str) else None
    st_val = step if isinstance(step, str) else None

    if sc_val or tl_val or st_val:
        sc_id = sc_val or "teesta"
        tl = tl_val or "AFTER"
        st = st_val or ("t0" if tl == "BEFORE" else "t18")
        sim = SimulationEngine.run_simulation(sc_id, tl, st)
        return sim["roads"]

    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)
