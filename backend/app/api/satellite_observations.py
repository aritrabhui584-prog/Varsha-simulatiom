import json
from pathlib import Path
from fastapi import APIRouter
from backend.app.models.schemas import SatelliteObservationPayload

router = APIRouter(prefix="/satellite-observations", tags=["Satellite Observations"])

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "satellite_observations.json"

@router.get("", response_model=SatelliteObservationPayload)
def get_satellite_observations():
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)
