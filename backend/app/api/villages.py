import json
from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter, HTTPException
from backend.app.models.schemas import Village
from backend.app.engines.priority_engine import PriorityEngine
from backend.app.engines.simulation_engine import SimulationEngine

router = APIRouter(prefix="/villages", tags=["Villages"])

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "villages.json"

def load_raw_villages() -> list:
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)

@router.get("", response_model=List[Village])
def get_villages(
    district: Optional[str] = None,
    exposure: Optional[str] = None,
    is_isolated: Optional[bool] = None,
    blackout: Optional[bool] = None,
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
        ranked_villages = sim["villages"]
    else:
        raw_data = load_raw_villages()
        ranked_villages = PriorityEngine.process_and_rank_villages(raw_data)

    results = []
    for v in ranked_villages:
        if district and isinstance(district, str) and v.get("district", "").lower() != district.lower():
            continue
        if exposure and isinstance(exposure, str) and v.get("flood_exposure", "").lower() != exposure.lower():
            continue
        if is_isolated is not None and isinstance(is_isolated, bool) and v.get("is_isolated") != is_isolated:
            continue
        if blackout is not None and isinstance(blackout, bool) and v.get("blackout_detected") != blackout:
            continue
        results.append(v)

    return results

@router.get("/{village_id}", response_model=Village)
def get_village_by_id(village_id: str):
    raw_data = load_raw_villages()
    ranked_villages = PriorityEngine.process_and_rank_villages(raw_data)
    
    for v in ranked_villages:
        if v["id"].upper() == village_id.upper():
            return v
            
    raise HTTPException(status_code=404, detail=f"Village with ID {village_id} not found")
