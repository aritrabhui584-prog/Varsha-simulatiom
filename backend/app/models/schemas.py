from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class ReliefCenter(BaseModel):
    id: str
    name: str
    district: str
    state: str
    latitude: float
    longitude: float
    elevation_m: int
    capacity_persons: int
    current_occupancy: int
    medical_team_available: bool
    emergency_food_days: int
    clean_water_status: str
    satellite_comms_active: bool
    helipad_accessible: bool
    contact_callsign: str
    status: str
    is_simulated: bool = True

class Village(BaseModel):
    id: str
    name: str
    district: str
    state: str
    latitude: float
    longitude: float
    population: int
    elevation_m: int
    baseline_night_light: float
    post_flood_night_light: float
    flood_exposure: str # "Critical", "High", "Moderate", "Low"
    road_connectivity: str # "Severed / Inundated", "Blocked by Landslide", "Partially Compromised", "Normal Access"
    nearest_relief_center_id: str
    nearest_relief_center_name: str
    distance_to_relief_km: float
    is_isolated: bool
    blackout_detected: bool
    estimated_isolated_days: int
    primary_hazard_note: str
    evacuation_urgency: str
    is_simulated: bool = True
    
    # Engine-computed fields
    night_light_drop_pct: Optional[float] = None
    priority_score: Optional[float] = None
    priority_rank: Optional[int] = None
    recommended_action: Optional[str] = None
    
    # NetworkX Graph routing fields
    has_accessible_route: bool = False
    accessibility_status: Optional[str] = None
    route_geometry: Optional[List[List[float]]] = None

class RoadProperty(BaseModel):
    road_id: str
    road_name: str
    highway_code: str
    segment: str
    status: str
    damage_level: str
    surface_condition: str
    clearance_time_est_days: int
    traffic_status: str
    priority_for_restoration: int
    color: str
    is_simulated: bool = True

class RoadFeature(BaseModel):
    type: str = "Feature"
    id: str
    properties: RoadProperty
    geometry: Dict[str, Any]

class RoadFeatureCollection(BaseModel):
    type: str = "FeatureCollection"
    name: str
    metadata: Dict[str, Any]
    features: List[RoadFeature]

class FloodScenario(BaseModel):
    scenario_id: str
    name: str
    timestamp_ist: str
    stage: str
    river_stage_meters: float
    flow_rate_cumecs: int
    isolated_villages_count: int
    blackout_villages_count: int
    high_risk_villages_count: int
    affected_population: int
    status: str
    description: str
    key_events: List[str]
    is_simulated: bool = True

class NightLightVillageObservation(BaseModel):
    village_id: str
    name: str
    baseline: float
    post_flood: float
    drop_pct: float
    blackout: bool
    confidence: str

class SatelliteObservationPayload(BaseModel):
    mission_metadata: Dict[str, Any]
    viirs_night_light: Dict[str, Any]
    sar_water_detection: Dict[str, Any]
    high_res_optical: Dict[str, Any]

class PriorityVillageSummary(BaseModel):
    id: str
    name: str
    district: str
    population: int
    elevation_m: int
    flood_exposure: str
    is_isolated: bool
    blackout_detected: bool
    night_light_drop_pct: float
    priority_score: float
    priority_rank: int
    recommended_action: str
    distance_to_relief_km: float
    nearest_relief_center_name: str
    has_accessible_route: bool = False
    accessibility_status: Optional[str] = None

class DashboardOverview(BaseModel):
    scenario_info: Dict[str, Any]
    total_villages: int
    high_risk_villages: int
    potentially_isolated_villages: int
    possible_blackout_villages: int
    affected_population_estimate: int
    average_priority_score: float
    relief_centers_active: int
    severed_road_segments: int
    top_priority_villages: List[PriorityVillageSummary]
    event_timeline: List[Dict[str, Any]]
    disclaimer: str
