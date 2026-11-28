"""
Simulation Engine for VARSHA:
Coordinates dynamic multi-scenario simulation across timeline states (BEFORE vs AFTER)
and step scrubbers (T+0h Baseline, T+6h Surge, T+18h Peak Isolation).
"""

from typing import Dict, Any, List, Optional
from backend.app.data.scenarios_data import load_scenario_raw_data, SCENARIO_METADATA
from backend.app.engines.isolation_engine import IsolationEngine
from backend.app.engines.blackout_engine import BlackoutEngine
from backend.app.engines.priority_engine import PriorityEngine

class SimulationEngine:
    @classmethod
    def run_simulation(
        cls,
        scenario_id: str = "teesta",
        timeline_state: str = "AFTER",
        step: str = "t18"
    ) -> Dict[str, Any]:
        """
        Runs the end-to-end multi-criteria disaster simulation for the selected scenario,
        timeline mode (BEFORE vs AFTER), and hourly scrubber step (t0, t6, t18).
        """
        sc_id = scenario_id.lower() if scenario_id else "teesta"
        raw_data = load_scenario_raw_data(sc_id)
        
        meta = raw_data["meta"]
        raw_villages = [dict(v) for v in raw_data["villages"]]
        raw_roads = dict(raw_data["roads"])
        road_features = [dict(r) for r in raw_roads.get("features", [])]
        relief_centers = [dict(rc) for rc in raw_data["relief_centers"]]
        broken_bridges = [dict(b) for b in raw_data["broken_bridges"]]
        cell_towers = [dict(t) for t in raw_data["cell_towers"]]
        sar_polygons = [dict(p) for p in raw_data["sar_polygons"]]

        is_before = timeline_state.upper() == "BEFORE" or step.lower() == "t0"
        is_t6 = step.lower() == "t6" and not is_before
        is_t18 = (step.lower() == "t18" or not step) and not is_before

        step_code = "t0" if is_before else ("t6" if is_t6 else "t18")
        step_label = "T+0h Baseline" if is_before else ("T+6h Surge" if is_t6 else "T+18h Peak Isolation")

        # -------------------------------------------------------------
        # 1. TIMELINE & SCRUBBER TRANSFORMATIONS
        # -------------------------------------------------------------
        processed_roads = []
        road_overrides = {}

        for idx, feat in enumerate(road_features):
            rf = dict(feat)
            rf_props = dict(rf.get("properties", {}))
            road_id = rf_props.get("road_id", f"RD-{idx}")

            if is_before:
                # 100% green passable roads in BEFORE state
                rf_props["status"] = "Passable / Operational"
                rf_props["color"] = "#10b981"
                rf_props["traffic_status"] = "Open to All Traffic"
                rf_props["damage_level"] = "None"
                road_overrides[road_id] = "Passable / Operational"
            elif is_t6:
                # Early surge: only roughly 40% of damaged roads are severed
                orig_status = rf_props.get("status", "")
                if "severed" in orig_status.lower() and idx % 2 == 1:
                    rf_props["status"] = "Partially Compromised / Water Logging"
                    rf_props["color"] = "#eab308"
                    road_overrides[road_id] = "Partially Compromised"
                elif "severed" in orig_status.lower():
                    rf_props["color"] = "#ef4444"
                    road_overrides[road_id] = "Severed / Inundated"
            else: # is_t18: Full peak disaster state
                orig_status = rf_props.get("status", "")
                if "severed" in orig_status.lower() or "inundated" in orig_status.lower():
                    rf_props["color"] = "#ef4444"
                elif "corridor" in orig_status.lower() or "rescue" in orig_status.lower():
                    rf_props["color"] = "#f59e0b"
                elif "blocked" in orig_status.lower():
                    rf_props["color"] = "#ef4444"
                else:
                    rf_props["color"] = "#10b981"

            rf["properties"] = rf_props
            processed_roads.append(rf)

        # -------------------------------------------------------------
        # 2. CELL TOWERS & TELECOM STATUS
        # -------------------------------------------------------------
        processed_towers = []
        for idx, tower in enumerate(cell_towers):
            tw = dict(tower)
            if is_before:
                tw["status"] = "ACTIVE"
            elif is_t6:
                # In T+6h, only immediate riverbank towers go down
                if idx in [0, 1]:
                    tw["status"] = "OFFLINE"
                else:
                    tw["status"] = "ACTIVE"
            # In T+18h, keep scenario-defined OFFLINE / ACTIVE
            processed_towers.append(tw)

        # -------------------------------------------------------------
        # 3. BROKEN BRIDGES
        # -------------------------------------------------------------
        active_bridges = []
        for b in broken_bridges:
            br = dict(b)
            if is_before:
                br["active"] = False
                br["status"] = "OPERATIONAL"
            elif is_t6:
                br["active"] = True if b.get("id", "").endswith("01") or b.get("id", "").endswith("02") else False
                br["status"] = "INITIAL OVERFLOW" if br["active"] else "OPERATIONAL"
            else:
                br["active"] = True
            active_bridges.append(br)

        # -------------------------------------------------------------
        # 4. VILLAGES & DYNAMIC ISOLATION / BLACKOUT
        # -------------------------------------------------------------
        for v in raw_villages:
            if is_before:
                v["flood_exposure"] = "Low"
                v["is_isolated"] = False
                v["blackout_detected"] = False
                v["post_flood_night_light"] = v.get("baseline_night_light", 30.0)
                v["road_connectivity"] = "Normal Access"
            elif is_t6:
                orig_exp = v.get("flood_exposure", "Moderate")
                if orig_exp == "Critical":
                    v["flood_exposure"] = "High"
                    v["post_flood_night_light"] = round(v.get("baseline_night_light", 30.0) * 0.45, 1)
                elif orig_exp == "High":
                    v["flood_exposure"] = "Moderate"
                    v["post_flood_night_light"] = round(v.get("baseline_night_light", 30.0) * 0.70, 1)
                else:
                    v["flood_exposure"] = "Low"
                    v["post_flood_night_light"] = v.get("baseline_night_light", 30.0)
                
                # Check blackout
                drp = BlackoutEngine.calculate_drop_pct(v.get("baseline_night_light", 30.0), v["post_flood_night_light"])
                v["blackout_detected"] = drp >= 50.0

        # Run NetworkX Graph isolation and Dijkstra route calculation
        villages_with_routes = IsolationEngine.calculate_isolation_and_routes(
            raw_villages,
            processed_roads,
            relief_centers,
            road_status_overrides=road_overrides if (is_before or is_t6) else None
        )

        # Process Night-light drop & priority ranking
        processed_villages = []
        for v in villages_with_routes:
            v_dict = dict(v)
            base_nl = float(v_dict.get("baseline_night_light", 30.0))
            post_nl = float(v_dict.get("post_flood_night_light", 30.0))
            drop_eval = BlackoutEngine.evaluate_settlement(base_nl, post_nl)
            
            v_dict["night_light_drop_pct"] = drop_eval["drop_pct"]
            v_dict["blackout_detected"] = drop_eval["is_blackout"] if not is_before else False

            # Check dead zone proximity to offline cell towers
            v_lat, v_lon = float(v_dict["latitude"]), float(v_dict["longitude"])
            in_offline_zone = False
            for tw in processed_towers:
                if tw["status"] == "OFFLINE":
                    d_km = IsolationEngine.haversine_distance(v_lat, v_lon, tw["coords"][0], tw["coords"][1])
                    if d_km <= (tw.get("radius_m", 7000) / 1000.0):
                        in_offline_zone = True
                        break

            # Silent distress flag:
            # Settlement has flood threat AND is in an offline dead zone / blackout
            if not is_before and (in_offline_zone or v_dict["blackout_detected"]) and (v_dict["is_isolated"] or v_dict["flood_exposure"] in ["Critical", "High"]):
                v_dict["silent_distress"] = True
                v_dict["blackout_detected"] = True
            else:
                v_dict["silent_distress"] = False

            # Optimal Dispatch Mode determination
            elev = int(v_dict.get("elevation_m", 100))
            if not v_dict["is_isolated"] and v_dict.get("has_accessible_route", False):
                v_dict["optimal_dispatch_mode"] = "4x4 Truck"
            elif sc_id in ["brahmaputra", "kerala", "koshi"] and elev < 300:
                v_dict["optimal_dispatch_mode"] = "NDRF Boat"
            elif elev < 250 and ("river" in v_dict.get("primary_hazard_note", "").lower() or "embankment" in v_dict.get("primary_hazard_note", "").lower()):
                v_dict["optimal_dispatch_mode"] = "NDRF Boat"
            else:
                v_dict["optimal_dispatch_mode"] = "Airdrop"

            # Fallback direct rescue corridor for isolated settlements without ground roads
            if v_dict["is_isolated"] and not v_dict.get("route_geometry"):
                # Supply air / amphibious straight-line or waypoint vector from nearest relief center
                target_rc = next(
                    (rc for rc in relief_centers if rc["id"] == v_dict["nearest_relief_center_id"]),
                    relief_centers[0] if relief_centers else None
                )
                if target_rc:
                    rc_lat, rc_lon = float(target_rc["latitude"]), float(target_rc["longitude"])
                    # Mid-point slightly offset for curve
                    mid_lat = (v_lat + rc_lat) / 2.0 + 0.005
                    mid_lon = (v_lon + rc_lon) / 2.0 - 0.005
                    v_dict["rescue_corridor_geometry"] = [
                        [rc_lat, rc_lon],
                        [mid_lat, mid_lon],
                        [v_lat, v_lon]
                    ]
                else:
                    v_dict["rescue_corridor_geometry"] = None
            else:
                v_dict["rescue_corridor_geometry"] = v_dict.get("route_geometry")

            # Score village
            if is_before:
                v_dict["priority_score"] = round(float(v_dict.get("population", 1000)) / 1000.0 * 2.5 + 5.0, 1)
                v_dict["recommended_action"] = "Routine Monitoring"
            else:
                v_dict["priority_score"] = PriorityEngine.score_village(v_dict)
                v_dict["recommended_action"] = PriorityEngine.recommend_action(
                    v_dict["priority_score"],
                    v_dict["is_isolated"],
                    elev,
                    v_dict.get("population", 1000)
                )

            processed_villages.append(v_dict)

        # Sort descending by priority score and assign rank 1..N
        processed_villages.sort(key=lambda x: x["priority_score"], reverse=True)
        for i, v in enumerate(processed_villages):
            v["priority_rank"] = i + 1

        # -------------------------------------------------------------
        # 5. SAR WATER EXTENT POLYGONS
        # -------------------------------------------------------------
        processed_sar = []
        if not is_before:
            for p in sar_polygons:
                poly = dict(p)
                if is_t6:
                    poly["depth_m"] = round(poly.get("depth_m", 3.0) * 0.55, 1)
                processed_sar.append(poly)

        # -------------------------------------------------------------
        # 6. COMPACT KPIS FOR RIGHT SIDEBAR
        # -------------------------------------------------------------
        total_villages = len(processed_villages)
        isolated_villages = sum(1 for v in processed_villages if v.get("is_isolated"))
        silent_blackout_pop = sum(
            v.get("population", 0)
            for v in processed_villages
            if v.get("silent_distress") or (v.get("blackout_detected") and v.get("is_isolated"))
        )
        severed_roads_count = sum(
            1 for r in processed_roads
            if any(term in str(r.get("properties", {}).get("status", "")).lower() for term in ["severed", "inundated", "blocked", "closed"])
        )

        kpis = {
            "total_villages": total_villages,
            "isolated_villages": isolated_villages,
            "silent_blackout_pop": silent_blackout_pop,
            "severed_roads": severed_roads_count,
            "total_roads": len(processed_roads),
            "active_relief_centers": len(relief_centers)
        }

        return {
            "scenario": {
                "id": meta["id"],
                "name": meta["name"],
                "subtitle": meta["subtitle"],
                "region": meta["region"],
                "center": meta["center"],
                "zoom": meta["zoom"],
                "river": meta["river"],
                "hazard_type": meta["hazard_type"],
                "timeline_state": "BEFORE" if is_before else "AFTER",
                "step": step_code,
                "step_label": step_label
            },
            "kpis": kpis,
            "villages": processed_villages,
            "roads": {
                "type": "FeatureCollection",
                "name": f"{sc_id}_roads_{step_code}",
                "features": processed_roads
            },
            "relief_centers": relief_centers,
            "sar_polygons": processed_sar,
            "cell_towers": processed_towers,
            "broken_bridges": active_bridges
        }
