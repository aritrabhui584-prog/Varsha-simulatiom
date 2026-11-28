export type FloodExposure = 'Critical' | 'High' | 'Moderate' | 'Low';
export type RoadConnectivity = 'Severed / Inundated' | 'Blocked by Landslide' | 'Partially Compromised' | 'Normal Access';
export type DispatchMode = '4x4 Truck' | 'NDRF Boat' | 'Airdrop';
export type TimelineState = 'BEFORE' | 'AFTER';
export type SimulationStep = 't0' | 't6' | 't18';
export type ScenarioId = 'teesta' | 'brahmaputra' | 'kerala' | 'koshi';
export type RescueMode = 'ROAD' | 'RAIL' | 'BOAT' | 'AIR';

export interface Village {
  id: string;
  name: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  population: number;
  elevation_m: number;
  baseline_night_light: number;
  post_flood_night_light: number;
  flood_exposure: FloodExposure;
  road_connectivity: RoadConnectivity;
  nearest_relief_center_id: string;
  nearest_relief_center_name: string;
  distance_to_relief_km: number;
  is_isolated: boolean;
  blackout_detected: boolean;
  estimated_isolated_days: number;
  primary_hazard_note: string;
  evacuation_urgency: string;
  is_simulated: boolean;
  night_light_drop_pct?: number;
  priority_score?: number;
  priority_rank?: number;
  recommended_action?: string;
  has_accessible_route?: boolean;
  accessibility_status?: string;
  route_geometry?: [number, number][];
  
  // Tactical Command Extensions
  silent_distress?: boolean;
  optimal_dispatch_mode?: DispatchMode;
  rescue_corridor_geometry?: [number, number][];
}

export interface RoadProperty {
  road_id: string;
  road_name: string;
  highway_code: string;
  segment: string;
  status: string;
  damage_level: string;
  surface_condition: string;
  clearance_time_est_days: number;
  traffic_status: string;
  priority_for_restoration: number;
  color: string;
  is_simulated: boolean;
}

export interface RoadFeature {
  type: 'Feature';
  id: string;
  properties: RoadProperty;
  geometry: {
    type: 'LineString';
    coordinates: [number, number][]; // [lon, lat]
  };
}

export interface RoadFeatureCollection {
  type: 'FeatureCollection';
  name: string;
  metadata?: {
    event?: string;
    event_date?: string;
    disclaimer?: string;
    total_segments?: number;
  };
  features: RoadFeature[];
}

export interface ReliefCenter {
  id: string;
  name: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  elevation_m: number;
  capacity_persons: number;
  current_occupancy: number;
  medical_team_available: boolean;
  emergency_food_days: number;
  clean_water_status: string;
  satellite_comms_active: boolean;
  helipad_accessible: boolean;
  contact_callsign: string;
  status: string;
  is_simulated: boolean;
}

export interface FloodScenario {
  scenario_id: string;
  name: string;
  timestamp_ist: string;
  stage: string;
  river_stage_meters: number;
  flow_rate_cumecs: number;
  isolated_villages_count: number;
  blackout_villages_count: number;
  high_risk_villages_count: number;
  affected_population: number;
  status: string;
  description: string;
  key_events: string[];
  is_simulated: boolean;
}

export interface CellTower {
  id: string;
  name: string;
  coords: [number, number]; // [lat, lon]
  radius_m: number;
  status: 'ACTIVE' | 'OFFLINE';
  channel: string;
}

export interface BrokenBridge {
  id: string;
  name: string;
  coords: [number, number]; // [lat, lon]
  status: string;
  river: string;
  active: boolean;
}

export interface SARPolygon {
  id: string;
  name: string;
  confidence: number;
  depth_m: number;
  color: string;
  coordinates: [number, number][]; // [lat, lon]
}

export interface SimulationScenarioMeta {
  id: ScenarioId;
  name: string;
  subtitle: string;
  region: string;
  center: [number, number];
  zoom: number;
  river: string;
  hazard_type: string;
  timeline_state: TimelineState;
  step: SimulationStep;
  step_label: string;
}

export interface SimulationKPIs {
  total_villages: number;
  isolated_villages: number;
  silent_blackout_pop: number;
  severed_roads: number;
  total_roads: number;
  active_relief_centers: number;
}

export interface SimulationState {
  scenario: SimulationScenarioMeta;
  kpis: SimulationKPIs;
  villages: Village[];
  roads: RoadFeatureCollection;
  relief_centers: ReliefCenter[];
  sar_polygons: SARPolygon[];
  cell_towers: CellTower[];
  broken_bridges: BrokenBridge[];
}

export interface DashboardOverview {
  total_villages: number;
  high_risk_villages: number;
  potentially_isolated: number;
  possible_blackout: number;
  affected_population: number;
  average_priority_score: number;
  severed_roads_count: number;
  top_priority_villages: any[];
  crisis_timeline: any[];
  infrastructure_status: Record<string, string>;
  is_simulated: boolean;
}

export interface SatelliteObservationPayload {
  mission_metadata: any;
  viirs_night_light: any;
  sar_water_detection: any;
  high_res_optical: any;
}
