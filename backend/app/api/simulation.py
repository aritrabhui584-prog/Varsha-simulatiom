from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Query
from backend.app.engines.simulation_engine import SimulationEngine
from backend.app.data.scenarios_data import SCENARIO_METADATA

router = APIRouter(prefix="/simulation", tags=["Simulation"])

@router.get("/scenarios", response_model=List[Dict[str, Any]])
def get_available_scenarios():
    """
    Returns the 4 distinct Indian flood simulations supported by VARSHA.
    """
    return list(SCENARIO_METADATA.values())

@router.get("/state")
def get_simulation_state(
    scenario: str = Query("teesta", description="Scenario ID: teesta, brahmaputra, kerala, koshi"),
    timeline: str = Query("AFTER", description="Timeline State: BEFORE or AFTER"),
    step: str = Query("t18", description="Simulation Step: t0, t6, t18")
):
    """
    Runs synchronized multi-criteria flood intelligence simulation:
    road network cuts, telecom blackouts, SAR extent, and rescue triage priority.
    """
    return SimulationEngine.run_simulation(
        scenario_id=scenario,
        timeline_state=timeline,
        step=step
    )
