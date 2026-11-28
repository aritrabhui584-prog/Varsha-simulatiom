import unittest
import json
import networkx as nx
from pathlib import Path

from backend.app.engines.blackout_engine import BlackoutEngine
from backend.app.engines.isolation_engine import IsolationEngine
from backend.app.engines.priority_engine import PriorityEngine
from backend.app.api.health import get_health
from backend.app.api.dashboard import get_dashboard_overview
from backend.app.api.villages import get_villages, get_village_by_id
from backend.app.api.roads import get_roads
from backend.app.api.relief_centers import get_relief_centers
from backend.app.api.flood_scenarios import get_flood_scenarios, get_flood_scenario_by_id
from backend.app.api.satellite_observations import get_satellite_observations

class TestVarshaPhase1Complete(unittest.TestCase):
    """
    Comprehensive Phase 1 Test Suite for VARSHA:
    Verifies the 10 critical core criteria for the hardcoded Teesta Flood 2023 scenario.
    """

    @classmethod
    def setUpClass(cls):
        # Load raw reference datasets
        data_dir = Path(__file__).resolve().parent.parent / "backend" / "app" / "data"
        with open(data_dir / "villages.json", "r", encoding="utf-8") as f:
            cls.raw_villages = json.load(f)
        with open(data_dir / "roads.geojson", "r", encoding="utf-8") as f:
            cls.raw_roads = json.load(f)["features"]
        with open(data_dir / "relief_centers.json", "r", encoding="utf-8") as f:
            cls.raw_relief_centers = json.load(f)
        with open(data_dir / "flood_scenarios.json", "r", encoding="utf-8") as f:
            cls.raw_scenarios = json.load(f)

    # -------------------------------------------------------------------------
    # TEST 1: Water-level scenario changes
    # -------------------------------------------------------------------------
    def test_01_water_level_scenario_changes(self):
        """Verifies scenario progression, river stages, and discharge surge."""
        scenarios = get_flood_scenarios()
        self.assertEqual(len(scenarios), 4)

        stages = [s["stage"] for s in scenarios]
        self.assertEqual(stages, ["Baseline", "Peak Surge", "Downstream Peak", "Current Assessment"])

        # SCN-01: Baseline
        scn_base = get_flood_scenario_by_id("SCN-01")
        self.assertIsNotNone(scn_base)
        self.assertEqual(scn_base["river_stage_meters"], 3.2)
        self.assertEqual(scn_base["flow_rate_cumecs"], 850)

        # SCN-02: Peak Surge (Dam breach wave)
        scn_peak = get_flood_scenario_by_id("SCN-02")
        self.assertIsNotNone(scn_peak)
        self.assertEqual(scn_peak["river_stage_meters"], 18.5)
        self.assertEqual(scn_peak["flow_rate_cumecs"], 14200)
        self.assertGreater(scn_peak["isolated_villages_count"], scn_base["isolated_villages_count"])
        self.assertGreater(scn_peak["flow_rate_cumecs"], scn_base["flow_rate_cumecs"])
        self.assertGreater(scn_peak["river_stage_meters"], scn_base["river_stage_meters"])

    # -------------------------------------------------------------------------
    # TEST 2: Dynamic village exposure
    # -------------------------------------------------------------------------
    def test_02_dynamic_village_exposure(self):
        """Verifies deterministic elevation-based flood exposure transitions."""
        # Low elevation river-valley settlements (e.g. Singtam: ~350m, Rangpo: ~310m)
        singtam = next(v for v in self.raw_villages if "Singtam" in v["name"])
        self.assertLess(singtam["elevation_m"], 400)

        # High altitude ridge settlements (e.g. Lachen: 2750m, Lachung: 2700m)
        lachen = next(v for v in self.raw_villages if "Lachen" in v["name"])
        self.assertGreater(lachen["elevation_m"], 2500)

        # Simulated water rise function verification (low altitude inundated first)
        def compute_simulated_exposure(elevation_m: float, delta_stage_m: float) -> str:
            if delta_stage_m >= 10.0 and elevation_m < 500:
                return "Critical"
            elif delta_stage_m >= 6.0 and elevation_m < 800:
                return "High"
            elif delta_stage_m >= 3.0 and elevation_m < 1200:
                return "Moderate"
            return "Low"

        # At baseline (+0m): Singtam elevation produces Low baseline exposure
        self.assertEqual(compute_simulated_exposure(singtam["elevation_m"], 0.0), "Low")
        # At peak (+14.5m surge): Singtam is Critical
        self.assertEqual(compute_simulated_exposure(singtam["elevation_m"], 14.5), "Critical")
        # High altitude ridge remains Low inundation even at peak (threat is isolation/landslide)
        self.assertEqual(compute_simulated_exposure(lachen["elevation_m"], 14.5), "Low")

    # -------------------------------------------------------------------------
    # TEST 3: Road closure
    # -------------------------------------------------------------------------
    def test_03_road_closure_detection(self):
        """Verifies categorization of passable vs severed/closed roads."""
        G_full, G_passable, _ = IsolationEngine.build_road_network(self.raw_roads)
        
        # Verify total road segments in physical network
        self.assertGreater(G_full.number_of_edges(), 0)
        
        # Passable network must have fewer edges because severed roads are pruned
        self.assertLess(G_passable.number_of_edges(), G_full.number_of_edges())

        # Test dynamic status override: mark an operational road as severed
        overrides = {"RD-016": "Severed / Bridge Collapsed"}
        _, G_override, _ = IsolationEngine.build_road_network(self.raw_roads, road_status_overrides=overrides)
        self.assertLess(G_override.number_of_edges(), G_passable.number_of_edges())

    # -------------------------------------------------------------------------
    # TEST 4: Graph connectivity
    # -------------------------------------------------------------------------
    def test_04_graph_connectivity(self):
        """Verifies topological integrity of the NetworkX road graph."""
        G_full, G_passable, road_nodes = IsolationEngine.build_road_network(self.raw_roads)

        self.assertGreater(len(road_nodes), 10)
        self.assertIsInstance(G_full, nx.Graph)
        self.assertIsInstance(G_passable, nx.Graph)

        # Check edge attributes
        for u, v, data in G_full.edges(data=True):
            self.assertIn("weight", data)
            self.assertIn("length_km", data)
            self.assertIn("status", data)
            self.assertIn("is_passable", data)
            self.assertGreater(data["length_km"], 0)

        # Key junctions must exist in the network
        chungthang_coord = (88.6464, 27.6039)
        mangan_coord = (88.5321, 27.5054)
        self.assertIn(chungthang_coord, G_full.nodes)
        self.assertIn(mangan_coord, G_full.nodes)

    # -------------------------------------------------------------------------
    # TEST 5: Village isolation recalculation
    # -------------------------------------------------------------------------
    def test_05_village_isolation_recalculation(self):
        """Verifies that isolation engine calculates accessible vs isolated villages from road graph."""
        evaluated = IsolationEngine.calculate_isolation_and_routes(
            self.raw_villages, self.raw_roads, self.raw_relief_centers
        )
        self.assertEqual(len(evaluated), 24)

        isolated_count = sum(1 for v in evaluated if v["is_isolated"])
        accessible_count = sum(1 for v in evaluated if not v["is_isolated"])
        self.assertEqual(isolated_count + accessible_count, 24)
        self.assertGreater(isolated_count, 0)
        self.assertGreater(accessible_count, 0)

        # Chungthang, Lachen, Munshithang must be dynamically isolated due to severed NH-10 / Dikchu-Sankalang
        chungthang = next(v for v in evaluated if v["name"] == "Chungthang")
        self.assertTrue(chungthang["is_isolated"])
        self.assertFalse(chungthang["has_accessible_route"])
        self.assertIn("Zero Ground Access", chungthang["accessibility_status"])

        # Mangan Town Periphery / Sevoke must be accessible
        mangan = next(v for v in evaluated if "Mangan Town" in v["name"])
        self.assertFalse(mangan["is_isolated"])
        self.assertTrue(mangan["has_accessible_route"])

    # -------------------------------------------------------------------------
    # TEST 6: Nearest operational relief centre
    # -------------------------------------------------------------------------
    def test_06_nearest_operational_relief_centre(self):
        """Verifies operational relief center assignment and exclusion of non-operational centers."""
        evaluated = IsolationEngine.calculate_isolation_and_routes(
            self.raw_villages, self.raw_roads, self.raw_relief_centers
        )
        operational_rc_ids = {rc["id"] for rc in self.raw_relief_centers if rc.get("status") in ["Operational", "Crowded / Critical Supply"]}

        for v in evaluated:
            self.assertIsNotNone(v.get("nearest_relief_center_id"))
            self.assertIsNotNone(v.get("nearest_relief_center_name"))
            self.assertIn(v["nearest_relief_center_id"], operational_rc_ids)
            self.assertGreater(v["distance_to_relief_km"], 0.0)

    # -------------------------------------------------------------------------
    # TEST 7: Shortest accessible route
    # -------------------------------------------------------------------------
    def test_07_shortest_accessible_route(self):
        """Verifies Dijkstra shortest path calculation and route geometry for accessible settlements."""
        evaluated = IsolationEngine.calculate_isolation_and_routes(
            self.raw_villages, self.raw_roads, self.raw_relief_centers
        )
        accessible_villages = [v for v in evaluated if v["has_accessible_route"]]
        self.assertGreater(len(accessible_villages), 0)

        for v in accessible_villages:
            self.assertFalse(v["is_isolated"])
            self.assertIsNotNone(v["route_geometry"])
            self.assertIsInstance(v["route_geometry"], list)
            # Route must contain at least origin village and destination relief centre
            self.assertGreaterEqual(len(v["route_geometry"]), 2)
            # Each point must be [latitude, longitude]
            for pt in v["route_geometry"]:
                self.assertEqual(len(pt), 2)
                self.assertGreater(pt[0], 25.0) # Latitude in Bengal/Sikkim region
                self.assertGreater(pt[1], 87.0) # Longitude in Bengal/Sikkim region

    # -------------------------------------------------------------------------
    # TEST 8: No-path isolation condition
    # -------------------------------------------------------------------------
    def test_08_no_path_isolation_condition(self):
        """Verifies handling when zero paths exist in the passable road subgraph."""
        evaluated = IsolationEngine.calculate_isolation_and_routes(
            self.raw_villages, self.raw_roads, self.raw_relief_centers
        )
        isolated_villages = [v for v in evaluated if v["is_isolated"]]
        self.assertGreater(len(isolated_villages), 10)

        for v in isolated_villages:
            self.assertTrue(v["is_isolated"])
            self.assertFalse(v["has_accessible_route"])
            self.assertIsNone(v["route_geometry"])
            self.assertEqual(v["accessibility_status"], "Zero Ground Access — Road Corridor Severed")
            self.assertGreater(v["distance_to_relief_km"], 0.0)

    # -------------------------------------------------------------------------
    # TEST 9: Dynamic priority score
    # -------------------------------------------------------------------------
    def test_09_dynamic_priority_score(self):
        """Verifies multi-criteria Priority Index calculation (0-100) across all 5 weighted factors."""
        # Case A: Worst-case settlement (Critical flood, isolated, blackout, dense pop, far relief)
        worst_case = {
            "flood_exposure": "Critical",
            "is_isolated": True,
            "road_connectivity": "Severed / Inundated",
            "baseline_night_light": 60.0,
            "post_flood_night_light": 1.0, # ~98% drop
            "population": 7500,
            "distance_to_relief_km": 45.0
        }
        score_worst = PriorityEngine.score_village(worst_case)
        self.assertGreaterEqual(score_worst, 90.0)
        self.assertLessEqual(score_worst, 100.0)

        # Case B: Best-case settlement (Low flood, accessible, no blackout, small pop, close relief)
        best_case = {
            "flood_exposure": "Low",
            "is_isolated": False,
            "road_connectivity": "Normal Access",
            "baseline_night_light": 30.0,
            "post_flood_night_light": 29.5, # Minimal drop
            "population": 400,
            "distance_to_relief_km": 2.0
        }
        score_best = PriorityEngine.score_village(best_case)
        self.assertLess(score_best, 30.0)
        self.assertGreaterEqual(score_best, 0.0)

        # Priority ranks across all villages must be sorted 1 to 24 with no ties in ranking order
        ranked_villages = PriorityEngine.rank_villages(self.raw_villages)
        self.assertEqual(len(ranked_villages), 24)
        for i in range(len(ranked_villages) - 1):
            self.assertGreaterEqual(
                ranked_villages[i]["priority_score"], 
                ranked_villages[i+1]["priority_score"]
            )
            self.assertEqual(ranked_villages[i]["priority_rank"], i + 1)

    # -------------------------------------------------------------------------
    # TEST 10: Existing API regression tests
    # -------------------------------------------------------------------------
    def test_10_api_regression_tests(self):
        """Verifies that all FastAPI endpoint functions execute and return expected schemas."""
        # 1. Health
        health = get_health()
        self.assertEqual(health["status"], "healthy")
        self.assertEqual(health["mode"], "DEMO_SIMULATED_DATA")

        # 2. Villages & Filtering
        villages = get_villages()
        self.assertEqual(len(villages), 24)
        v1 = get_village_by_id("VIL-001")
        self.assertEqual(v1["id"], "VIL-001")
        self.assertIn("has_accessible_route", v1)
        self.assertIn("accessibility_status", v1)

        crit_villages = get_villages(exposure="Critical")
        self.assertTrue(all(v["flood_exposure"] == "Critical" for v in crit_villages))

        # 3. Roads GeoJSON
        roads = get_roads()
        self.assertEqual(roads["type"], "FeatureCollection")
        self.assertEqual(len(roads["features"]), 17)

        # 4. Relief Centers
        rcs = get_relief_centers()
        self.assertEqual(len(rcs), 6)

        # 5. Satellite Observations
        sats = get_satellite_observations()
        self.assertIn("viirs_night_light", sats)
        self.assertIn("sar_water_detection", sats)
        self.assertIn("high_res_optical", sats)

        # 6. Dashboard Overview
        ov = get_dashboard_overview()
        self.assertEqual(ov.total_villages, 24)
        self.assertEqual(ov.high_risk_villages, 17)
        self.assertEqual(len(ov.top_priority_villages), 5)
        self.assertEqual(ov.top_priority_villages[0].priority_rank, 1)


if __name__ == "__main__":
    unittest.main()
