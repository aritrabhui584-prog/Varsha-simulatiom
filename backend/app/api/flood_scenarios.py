import json
from pathlib import Path
from typing import List
from fastapi import APIRouter, HTTPException
from backend.app.models.schemas import FloodScenario

router = APIRouter(prefix="/flood-scenarios", tags=["Flood Scenarios"])

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "flood_scenarios.json"

def load_scenarios() -> list:
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)

@router.get("", response_model=List[FloodScenario])
def get_flood_scenarios():
    return load_scenarios()

@router.get("/{scenario_id}", response_model=FloodScenario)
def get_flood_scenario_by_id(scenario_id: str):
    scenarios = load_scenarios()
    for sc in scenarios:
        if sc["scenario_id"].upper() == scenario_id.upper():
            return sc
    raise HTTPException(status_code=404, detail=f"Scenario {scenario_id} not found")
