import math
from typing import Dict, Any, List, Optional, Tuple
import networkx as nx

class IsolationEngine:
    @staticmethod
    def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculates great-circle distance between two geographic coordinates in kilometers.
        """
        R = 6371.0 # Earth's radius in kilometers
        phi1, phi2 = math.radians(lat1), math.radians(lat2)
        dphi = math.radians(lat2 - lat1)
        dlam = math.radians(lon2 - lon1)
        
        a = math.sin(dphi / 2.0)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlam / 2.0)**2
        c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
        return R * c

    @classmethod
    def build_road_network(
        cls, 
        roads_features: List[Dict[str, Any]], 
        road_status_overrides: Optional[Dict[str, str]] = None
    ) -> Tuple[nx.Graph, nx.Graph, List[Tuple[float, float]]]:
        """
        Constructs two NetworkX graphs from GeoJSON road features:
        1. G_full: The entire physical road network topology.
        2. G_passable: Only segments that are operational / passable (excluding severed or blocked).
        Returns (G_full, G_passable, road_nodes).
        """
        G_full = nx.Graph()
        G_passable = nx.Graph()
        passable_edge_set = set()

        for road in roads_features:
            props = road.get("properties", {})
            road_id = props.get("road_id", "")
            
            # Check for dynamic override from flood simulation or use static property
            status = road_status_overrides.get(road_id, props.get("status", "Passable / Operational")) if road_status_overrides else props.get("status", "Passable / Operational")
            stat_clean = status.lower()

            # Passable logic: exclude severed, inundated, completely blocked roads
            is_passable = not any(term in stat_clean for term in ["severed", "inundated", "blocked", "closed", "collapsed"])

            # Coordinates are in GeoJSON standard: [longitude, latitude]
            coords = road.get("geometry", {}).get("coordinates", [])
            for i in range(len(coords) - 1):
                p1 = (round(coords[i][0], 4), round(coords[i][1], 4)) # (lon, lat)
                p2 = (round(coords[i+1][0], 4), round(coords[i+1][1], 4))

                d = cls.haversine_distance(coords[i][1], coords[i][0], coords[i+1][1], coords[i+1][0])
                
                # Weight multiplier for partially compromised roads (emergency convoy crawl)
                edge_weight = d * (1.5 if "partially" in stat_clean else 1.0)

                edge_attrs = {
                    "weight": edge_weight,
                    "length_km": d,
                    "road_id": road_id,
                    "road_name": props.get("road_name", ""),
                    "status": status,
                    "is_passable": is_passable,
                    "geometry": [[coords[i][1], coords[i][0]], [coords[i+1][1], coords[i+1][0]]]
                }

                G_full.add_edge(p1, p2, **edge_attrs)

                if is_passable:
                    G_passable.add_edge(p1, p2, **edge_attrs)

        road_nodes = [n for n in G_full.nodes if isinstance(n, tuple)]
        return G_full, G_passable, road_nodes

    @classmethod
    def calculate_isolation_and_routes(
        cls,
        villages: List[Dict[str, Any]],
        roads_features: List[Dict[str, Any]],
        relief_centers: List[Dict[str, Any]],
        road_status_overrides: Optional[Dict[str, str]] = None
    ) -> List[Dict[str, Any]]:
        """
        Dynamically calculates village isolation, nearest accessible relief center,
        and shortest accessible road routes using NetworkX Dijkstra shortest-path algorithms.
        """
        G_full, G_passable, road_nodes = cls.build_road_network(roads_features, road_status_overrides)

        if not road_nodes:
            return villages

        # 1. Connect relief centres to the nearest road vertices
        rc_graph_connections = {}
        for rc in relief_centers:
            # Only consider operational centers
            if rc.get("status") not in ["Operational", "Crowded / Critical Supply"]:
                continue

            rc_lat, rc_lon = float(rc["latitude"]), float(rc["longitude"])
            nearest_n = min(road_nodes, key=lambda n: cls.haversine_distance(rc_lat, rc_lon, n[1], n[0]))
            dist_to_road = cls.haversine_distance(rc_lat, rc_lon, nearest_n[1], nearest_n[0])
            
            rc_id = rc["id"]
            rc_graph_connections[rc_id] = (nearest_n, dist_to_road, rc)
            
            # Attach to both graphs
            G_full.add_edge(rc_id, nearest_n, weight=dist_to_road, type="relief_connector")
            G_passable.add_edge(rc_id, nearest_n, weight=dist_to_road, type="relief_connector")

        # 2. Connect villages and calculate shortest paths
        updated_villages = []
        for v in villages:
            v_copy = dict(v)
            v_id = v_copy["id"]
            v_lat, v_lon = float(v_copy["latitude"]), float(v_copy["longitude"])

            nearest_n = min(road_nodes, key=lambda n: cls.haversine_distance(v_lat, v_lon, n[1], n[0]))
            dist_to_road = cls.haversine_distance(v_lat, v_lon, nearest_n[1], nearest_n[0])

            # Temporarily add village node to G_passable
            G_passable.add_edge(v_id, nearest_n, weight=dist_to_road, type="village_connector")

            # Check accessible operational relief centers via Dijkstra
            accessible_routes = []
            for rc_id, (rc_road_node, rc_conn_dist, rc_info) in rc_graph_connections.items():
                if G_passable.has_node(rc_id) and nx.has_path(G_passable, v_id, rc_id):
                    path_len = nx.shortest_path_length(G_passable, v_id, rc_id, weight="weight")
                    node_path = nx.shortest_path(G_passable, v_id, rc_id, weight="weight")
                    accessible_routes.append({
                        "relief_center_id": rc_id,
                        "relief_center_name": rc_info["name"],
                        "total_distance_km": round(path_len, 1),
                        "node_path": node_path
                    })

            # Clean up temporary village node
            G_passable.remove_node(v_id)

            if accessible_routes:
                # Select the nearest reachable operational relief center
                accessible_routes.sort(key=lambda r: r["total_distance_km"])
                best_route = accessible_routes[0]

                # Convert node path to [lat, lon] coordinates for map rendering
                route_coords: List[List[float]] = [[v_lat, v_lon]]
                for node in best_route["node_path"]:
                    if isinstance(node, tuple): # (lon, lat)
                        route_coords.append([node[1], node[0]])
                
                # Append target relief center coordinates
                target_rc = rc_graph_connections[best_route["relief_center_id"]][2]
                route_coords.append([float(target_rc["latitude"]), float(target_rc["longitude"])])

                v_copy["is_isolated"] = False
                v_copy["has_accessible_route"] = True
                v_copy["nearest_relief_center_id"] = best_route["relief_center_id"]
                v_copy["nearest_relief_center_name"] = best_route["relief_center_name"]
                v_copy["distance_to_relief_km"] = best_route["total_distance_km"]
                v_copy["route_geometry"] = route_coords
                v_copy["accessibility_status"] = "Direct Road Ingress Operational"
                v_copy["road_connectivity"] = "Partially Compromised" if "partially" in v_copy.get("road_connectivity", "").lower() else "Normal Access"
            else:
                # No path exists in passable graph: ISOLATED!
                # Select the geographically closest relief center via direct Haversine formula
                closest_rc = min(
                    relief_centers, 
                    key=lambda rc: cls.haversine_distance(v_lat, v_lon, float(rc["latitude"]), float(rc["longitude"]))
                )
                geo_dist = cls.haversine_distance(v_lat, v_lon, float(closest_rc["latitude"]), float(closest_rc["longitude"]))

                v_copy["is_isolated"] = True
                v_copy["has_accessible_route"] = False
                v_copy["nearest_relief_center_id"] = closest_rc["id"]
                v_copy["nearest_relief_center_name"] = closest_rc["name"]
                v_copy["distance_to_relief_km"] = round(geo_dist, 1)
                v_copy["route_geometry"] = None
                v_copy["accessibility_status"] = "Zero Ground Access — Road Corridor Severed"
                v_copy["road_connectivity"] = "Severed / Inundated" if v_copy.get("road_connectivity") != "Blocked by Landslide" else "Blocked by Landslide"

            updated_villages.append(v_copy)

        return updated_villages

    @classmethod
    def assess_connectivity(cls, road_connectivity: str, distance_to_relief_km: float, is_isolated: bool) -> Dict[str, Any]:
        """
        Diagnostic helper providing evacuation mode and transit estimates.
        """
        connectivity_clean = road_connectivity.strip().lower()
        
        if is_isolated or "severed" in connectivity_clean or "inundated" in connectivity_clean:
            accessibility_level = "Zero Ground Access"
            ingress_method = "Aviation Only (Helicopter / Drone Drop)"
            urgency_factor = 1.0
        elif "blocked" in connectivity_clean or "landslide" in connectivity_clean:
            accessibility_level = "Severely Obstructed"
            ingress_method = "Mountain Trek / Track Clearing in Progress"
            urgency_factor = 0.8
        elif "partially" in connectivity_clean:
            accessibility_level = "Single-Lane / Heavy Machinery Only"
            ingress_method = "High-Clearance 4x4 / Military Convoy"
            urgency_factor = 0.4
        else:
            accessibility_level = "Unrestricted"
            ingress_method = "All Vehicles Permitted"
            urgency_factor = 0.1

        transit_time_hours = round(max(0.5, (distance_to_relief_km / 15.0) * (3.0 if is_isolated else 1.0)), 1)

        return {
            "accessibility_level": accessibility_level,
            "ingress_method": ingress_method,
            "urgency_factor": urgency_factor,
            "estimated_ground_transit_hours": transit_time_hours
        }
