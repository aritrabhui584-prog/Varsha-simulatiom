import json
from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter
from backend.app.models.schemas import ReliefCenter
from backend.app.data.scenarios_data import load_scenario_raw_data

router = APIRouter(prefix="/relief-centers", tags=["Relief Centers"])

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "relief_centers.json"

@router.get("", response_model=List[ReliefCenter])
def get_relief_centers(
    scenario: Optional[str] = None
):
    sc_val = scenario if isinstance(scenario, str) else None
    if sc_val and sc_val.lower() != "teesta":
        raw = load_scenario_raw_data(sc_val.lower())
        return raw["relief_centers"]

    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)
