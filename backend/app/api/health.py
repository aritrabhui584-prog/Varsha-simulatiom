from fastapi import APIRouter
from datetime import datetime, timezone

router = APIRouter(tags=["Health"])

@router.get("/health")
def get_health():
    return {
        "status": "healthy",
        "service": "VARSHA Tactical Grid Backend Intelligence Service",
        "version": "1.0.0-phase1",
        "mode": "DEMO_SIMULATED_DATA",
        "scenario": "October 2023 Teesta Flood Scenario",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "disclaimer": "All figures and satellite observations are simulated demonstration values."
    }
