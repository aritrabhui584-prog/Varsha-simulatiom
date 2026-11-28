import json
from pathlib import Path
from typing import List, Dict, Any, Optional
from backend.app.engines.blackout_engine import BlackoutEngine
from backend.app.engines.isolation_engine import IsolationEngine

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

class PriorityEngine:
    @classmethod
    def score_village(cls, village: Dict[str, Any]) -> float:
        """
        Calculates a deterministic Emergency Priority Index (0.0 to 100.0) based on:
        - Flood Exposure (Max 35 pts)
        - Ground Isolation Status (Max 30 pts)
        - Night-Light Blackout Severity (Max 20 pts)
        - Population At-Risk Factor (Max 10 pts)
        - Distance / Terrain Vulnerability (Max 5 pts)
        """
        # 1. Flood Exposure (Max 35)
        exposure_map = {
            "critical": 35.0,
            "high": 25.0,
            "moderate": 14.0,
            "low": 4.0
        }
        exposure_key = str(village.get("flood_exposure", "low")).lower()
        score_exposure = exposure_map.get(exposure_key, 5.0)

        # 2. Road Isolation (Max 30) - Dynamically calculated from road network
        is_isolated = village.get("is_isolated", False)
        road_conn = str(village.get("road_connectivity", "")).lower()
        if is_isolated and ("severed" in road_conn or "inundated" in road_conn or "zero" in str(village.get("accessibility_status", "")).lower()):
            score_isolation = 30.0
        elif is_isolated or ("blocked" in road_conn):
            score_isolation = 24.0
        elif "partially" in road_conn:
            score_isolation = 10.0
        else:
            score_isolation = 2.0

        # 3. Blackout Severity (Max 20)
        baseline = float(village.get("baseline_night_light", 0.0))
        post_flood = float(village.get("post_flood_night_light", 0.0))
        eval_blackout = BlackoutEngine.evaluate_settlement(baseline, post_flood)
        drop_pct = eval_blackout["drop_pct"]
        
        # Scaling 0-100% drop into 0-20 points
        score_blackout = round((drop_pct / 100.0) * 20.0, 1)

        # 4. Population Scale (Max 10)
        pop = float(village.get("population", 1000))
        score_pop = min(10.0, round((pop / 6000.0) * 10.0, 1))

        # 5. Distance & Terrain Vulnerability (Max 5)
        dist_km = float(village.get("distance_to_relief_km", 10.0))
        score_dist = min(5.0, round((dist_km / 35.0) * 5.0, 1))

        total_score = round(score_exposure + score_isolation + score_blackout + score_pop + score_dist, 1)
        return min(100.0, max(0.0, total_score))

    @classmethod
    def recommend_action(cls, score: float, is_isolated: bool, elevation_m: int, pop: int) -> str:
        if score >= 85.0 and is_isolated:
            return "Air-drop essential rations, satellite comms & medical evacuation via IAF/SDRF helicopter"
        elif score >= 75.0 and is_isolated:
            return "Emergency foot-recon team insertion with high-frequency radio and trauma supplies"
        elif score >= 70.0 and elevation_m < 250:
            return "NDRF motorboat evacuation and downstream flood embankment sandbagging"
        elif score >= 60.0:
            return "Priority BRO heavy machinery road clearance & emergency water tanker dispatch"
        elif score >= 40.0:
            return "Mobile medical clinic convoy and fuel generator staging"
        else:
            return "Community shelter-in-place advisory with continuous telemetry monitoring"

    @classmethod
    def process_and_rank_villages(
        cls, 
        villages: List[Dict[str, Any]],
        roads_features: Optional[List[Dict[str, Any]]] = None,
        relief_centers: Optional[List[Dict[str, Any]]] = None,
        road_status_overrides: Optional[Dict[str, str]] = None
    ) -> List[Dict[str, Any]]:
        """
        Processes villages by executing:
        1. NetworkX graph isolation & route calculation.
        2. VIIRS night-light blackout analysis.
        3. Multi-criteria priority index scoring.
        4. Sorting and assigning 1-indexed ranks and operational action recommendations.
        """
        # Load roads and relief centers if not supplied
        if roads_features is None:
            try:
                with open(DATA_DIR / "roads.geojson", "r", encoding="utf-8") as f:
                    roads_features = json.load(f).get("features", [])
            except Exception:
                roads_features = []

        if relief_centers is None:
            try:
                with open(DATA_DIR / "relief_centers.json", "r", encoding="utf-8") as f:
                    relief_centers = json.load(f)
            except Exception:
                relief_centers = []

        # Run NetworkX Graph isolation recalculation
        if roads_features and relief_centers:
            network_villages = IsolationEngine.calculate_isolation_and_routes(
                villages, 
                roads_features, 
                relief_centers, 
                road_status_overrides=road_status_overrides
            )
        else:
            network_villages = [dict(v) for v in villages]

        enriched = []
        for v_item in network_villages:
            v_copy = dict(v_item)
            baseline = float(v_copy.get("baseline_night_light", 0.0))
            post = float(v_copy.get("post_flood_night_light", 0.0))
            b_eval = BlackoutEngine.evaluate_settlement(baseline, post)
            
            score = cls.score_village(v_copy)
            v_copy["night_light_drop_pct"] = b_eval["drop_pct"]
            v_copy["blackout_detected"] = b_eval["is_blackout"]
            v_copy["priority_score"] = score
            v_copy["recommended_action"] = cls.recommend_action(
                score, 
                v_copy.get("is_isolated", False), 
                int(v_copy.get("elevation_m", 500)),
                int(v_copy.get("population", 1000))
            )
            enriched.append(v_copy)

        # Sort descending by priority_score, breaking ties by population descending
        enriched.sort(key=lambda x: (x["priority_score"], x["population"]), reverse=True)
        
        # Assign 1-indexed rank
        for rank, v_item in enumerate(enriched, start=1):
            v_item["priority_rank"] = rank
            
        return enriched

    @classmethod
    def rank_villages(
        cls, 
        villages: List[Dict[str, Any]], 
        **kwargs
    ) -> List[Dict[str, Any]]:
        """Convenience alias for process_and_rank_villages."""
        return cls.process_and_rank_villages(villages, **kwargs)
