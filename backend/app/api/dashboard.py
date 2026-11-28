import json
from pathlib import Path
from typing import List, Dict, Any, Optional
from fastapi import APIRouter
from backend.app.models.schemas import DashboardOverview, PriorityVillageSummary
from backend.app.engines.priority_engine import PriorityEngine
from backend.app.engines.simulation_engine import SimulationEngine

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

@router.get("/overview", response_model=DashboardOverview)
def get_dashboard_overview(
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
        kpis = sim["kpis"]
        ranked_villages = sim["villages"]
        
        top_5: List[PriorityVillageSummary] = []
        for v in ranked_villages[:5]:
            top_5.append(PriorityVillageSummary(
                id=v["id"],
                name=v["name"],
                district=v["district"],
                population=v["population"],
                elevation_m=v["elevation_m"],
                flood_exposure=v["flood_exposure"],
                is_isolated=v["is_isolated"],
                blackout_detected=v["blackout_detected"],
                night_light_drop_pct=v.get("night_light_drop_pct", 0.0),
                priority_score=v.get("priority_score", 0.0),
                priority_rank=v.get("priority_rank", 1),
                recommended_action=v.get("recommended_action", "Standby"),
                distance_to_relief_km=v.get("distance_to_relief_km", 0.0),
                nearest_relief_center_name=v.get("nearest_relief_center_name", "Base"),
                has_accessible_route=v.get("has_accessible_route", False),
                accessibility_status=v.get("accessibility_status", "Normal")
            ))

        avg_pri = round(sum(v.get("priority_score", 0.0) for v in ranked_villages) / max(1, len(ranked_villages)), 1)

        return DashboardOverview(
            scenario_info={
                "scenario_id": sim["scenario"]["id"],
                "name": sim["scenario"]["name"],
                "subtitle": sim["scenario"]["subtitle"],
                "timeline_state": tl,
                "step": st
            },
            total_villages=kpis["total_villages"],
            high_risk_villages=sum(1 for v in ranked_villages if v.get("flood_exposure") in ["Critical", "High"]),
            potentially_isolated_villages=kpis["isolated_villages"],
            possible_blackout_villages=sum(1 for v in ranked_villages if v.get("blackout_detected")),
            affected_population_estimate=sum(v.get("population", 0) for v in ranked_villages if v.get("is_isolated") or v.get("flood_exposure") in ["Critical", "High"]),
            average_priority_score=avg_pri,
            relief_centers_active=kpis["active_relief_centers"],
            severed_road_segments=kpis["severed_roads"],
            top_priority_villages=top_5,
            event_timeline=[
                {"time": "00:00 UTC", "title": f"{sim['scenario']['name']} Trigger", "description": sim['scenario']['subtitle'], "severity": "CRITICAL"}
            ],
            disclaimer="DEMO SIMULATED DATA"
        )

    # Canonical default Teesta overview for 100% test compatibility
    with open(DATA_DIR / "villages.json", "r", encoding="utf-8") as f:
        raw_villages = json.load(f)
    ranked_villages = PriorityEngine.process_and_rank_villages(raw_villages)

    with open(DATA_DIR / "relief_centers.json", "r", encoding="utf-8") as f:
        relief_centers = json.load(f)

    with open(DATA_DIR / "roads.geojson", "r", encoding="utf-8") as f:
        roads_geojson = json.load(f)

    with open(DATA_DIR / "flood_scenarios.json", "r", encoding="utf-8") as f:
        scenarios = json.load(f)

    total_villages = len(ranked_villages)
    high_risk_villages = sum(1 for v in ranked_villages if v.get("flood_exposure") in ["Critical", "High"])
    potentially_isolated = sum(1 for v in ranked_villages if v.get("is_isolated") is True)
    possible_blackout = sum(1 for v in ranked_villages if v.get("blackout_detected") is True)

    affected_pop = sum(
        v.get("population", 0) 
        for v in ranked_villages 
        if v.get("flood_exposure") in ["Critical", "High"] or v.get("is_isolated") is True
    )

    avg_priority = round(sum(v.get("priority_score", 0.0) for v in ranked_villages) / max(1, total_villages), 1)

    severed_roads = sum(
        1 for r in roads_geojson.get("features", [])
        if "severed" in r.get("properties", {}).get("status", "").lower() or "inundated" in r.get("properties", {}).get("status", "").lower()
    )

    top_5 = []
    for v in ranked_villages[:5]:
        top_5.append(PriorityVillageSummary(
            id=v["id"],
            name=v["name"],
            district=v["district"],
            population=v["population"],
            elevation_m=v["elevation_m"],
            flood_exposure=v["flood_exposure"],
            is_isolated=v["is_isolated"],
            blackout_detected=v["blackout_detected"],
            night_light_drop_pct=v["night_light_drop_pct"],
            priority_score=v["priority_score"],
            priority_rank=v["priority_rank"],
            recommended_action=v["recommended_action"],
            distance_to_relief_km=v["distance_to_relief_km"],
            nearest_relief_center_name=v["nearest_relief_center_name"],
            has_accessible_route=v.get("has_accessible_route", False),
            accessibility_status=v.get("accessibility_status", "Accessible via Road Network")
        ))

    timeline_events = [
      {
        "time": "03 Oct 22:00 IST",
        "title": "Glacial Lake Outburst Inception",
        "description": "South Lhonak moraine failure begins at 5,200m; sudden surge enters Teesta headwaters.",
        "severity": "CRITICAL"
      },
      {
        "time": "04 Oct 02:40 IST",
        "title": "Chungthang Dam Breach",
        "description": "1200MW Teesta-III dam overtopped and breached; transmission lines to Mangan district severed.",
        "severity": "CRITICAL"
      },
      {
        "time": "04 Oct 03:30 IST",
        "title": "Flash Wave Transmission",
        "description": "Surge crest passes Dikchu power station; water level rises 15 meters above danger mark.",
        "severity": "CRITICAL"
      },
      {
        "time": "04 Oct 06:30 IST",
        "title": "Singtam & Rangpo Submergence",
        "description": "Indreni bridge washed away; riverbed industrial & residential quarters inundated.",
        "severity": "HIGH"
      },
      {
        "time": "04 Oct 08:30 IST",
        "title": "Teesta Bazaar NH-10 Severance",
        "description": "Critical road artery NH-10 submerged and roadbed collapsed, isolating Kalimpong & Sikkim.",
        "severity": "CRITICAL"
      }
    ]

    return DashboardOverview(
        scenario_info={
            "scenario_id": "SCN-02",
            "name": "Peak GLOF Surge & Dam Overtopping",
            "event_date": "2023-10-04",
            "primary_corridor": "Chungthang to Melli (Teesta River)"
        },
        total_villages=total_villages,
        high_risk_villages=high_risk_villages,
        potentially_isolated_villages=potentially_isolated,
        possible_blackout_villages=possible_blackout,
        affected_population_estimate=affected_pop,
        average_priority_score=avg_priority,
        relief_centers_active=len([rc for rc in relief_centers if rc.get("status") in ["Operational", "Crowded / Critical Supply"]]),
        severed_road_segments=severed_roads,
        top_priority_villages=top_5,
        event_timeline=timeline_events,
        disclaimer="DEMO DATA ONLY"
    )
