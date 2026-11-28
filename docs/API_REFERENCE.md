# VARSHA — REST API Reference (Phase 1)

**Base URL**: `http://localhost:8000/api`  
**Swagger UI**: `http://localhost:8000/docs`  
**ReDoc**: `http://localhost:8000/redoc`

---

### 1. Health Check
- **Endpoint**: `GET /api/health`
- **Description**: Returns operational health, system version, scenario context, and simulation verification mode.
- **Response**:
```json
{
  "status": "healthy",
  "service": "VARSHA Tactical Grid Backend Intelligence Service",
  "version": "1.0.0-phase1",
  "mode": "DEMO_SIMULATED_DATA",
  "scenario": "October 2023 Teesta Flood Scenario",
  "timestamp": "2026-11-20T18:14:25.123456Z",
  "disclaimer": "All figures and satellite observations are simulated demonstration values."
}
```

---

### 2. Dashboard Overview
- **Endpoint**: `GET /api/dashboard/overview`
- **Description**: Aggregates top-level disaster command metrics, counts of isolated and blackout settlements, total affected population estimate, top 5 emergency priority villages, and chronological timeline.
- **Response**:
```json
{
  "scenario_info": {
    "event_name": "October 2023 Teesta Glacial Lake Outburst Flood (Simulated)",
    "river_basin": "Teesta River Basin (Sikkim & North Bengal)",
    "simulation_reference_date": "2023-10-04",
    "current_simulated_stage": "Post-Peak Isolation & Emergency Relief Phase",
    "simulated": true
  },
  "total_villages": 24,
  "high_risk_villages": 17,
  "potentially_isolated_villages": 13,
  "possible_blackout_villages": 19,
  "affected_population_estimate": 42500,
  "average_priority_score": 62.4,
  "relief_centers_active": 6,
  "severed_road_segments": 10,
  "top_priority_villages": [ ... ],
  "event_timeline": [ ... ],
  "disclaimer": "DEMONSTRATION SYSTEM: All metrics, radiances, and village figures are simulated models for disaster response evaluation."
}
```

---

### 3. Villages
- **Endpoint**: `GET /api/villages`
- **Query Parameters**:
  - `district` (string, optional): e.g. "Mangan", "Kalimpong", "Gangtok"
  - `exposure` (string, optional): "Critical", "High", "Moderate", "Low"
  - `is_isolated` (boolean, optional): true / false
  - `blackout` (boolean, optional): true / false
- **Description**: Returns list of settlements enriched with night-light drop %, blackout detection flag, priority score (0-100), priority rank (1-24), and recommended response action.

- **Endpoint**: `GET /api/villages/{village_id}`
- **Description**: Returns complete detail for a specific village by ID (e.g. `VIL-001`).

---

### 4. Road Network (GeoJSON)
- **Endpoint**: `GET /api/roads`
- **Description**: Returns GeoJSON `FeatureCollection` representing highway corridors (NH-10, North Sikkim Highway, Dzongu access links, etc.), including road status, surface conditions, damage severity, and estimated clearance days.

---

### 5. Relief Centers
- **Endpoint**: `GET /api/relief-centers`
- **Description**: Returns list of active civil and military staging hubs, showing capacity, current occupancy, water/food reserves, radio callsigns, and helipad accessibility.

---

### 6. Flood Scenarios
- **Endpoint**: `GET /api/flood-scenarios`
- **Description**: Returns 4 predefined hydrograph stages:
  1. `SCN-01`: Pre-Event Baseline (Oct 3 22:00 IST)
  2. `SCN-02`: Peak GLOF Surge & Dam Overtopping (Oct 4 03:30 IST)
  3. `SCN-03`: Downstream Inundation & Gorge Compression (Oct 4 09:30 IST)
  4. `SCN-04`: Current Assessment & Isolation Operations (Oct 5 12:00 IST)

- **Endpoint**: `GET /api/flood-scenarios/{scenario_id}`

---

### 7. Satellite Observations
- **Endpoint**: `GET /api/satellite-observations`
- **Description**: Returns simulated multi-sensor telemetry:
  - `viirs_night_light`: Pre-event baseline vs post-flood radiance values (nW/cm²/sr) and drop percentages.
  - `sar_water_detection`: Sentinel-1 C-band synthetic aperture radar flood extent and inundation zones.
  - `high_res_optical`: Optical reconnaissance findings regarding dam failure, bridge collapses, and roadbed scouring.
