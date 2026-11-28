# VARSHA — Architecture Specification (Phase 1)

## Overview

**VARSHA** is a specialized disaster-intelligence and emergency-management command platform engineered to predict village isolation, evaluate night-light radiance drops as a proxy for power grid blackouts, and prioritize civilian settlements for emergency relief.

Phase 1 provides a fully self-contained, deterministic prototype calibrated against the **October 2023 South Lhonak Glacial Lake Outburst Flood (GLOF) and Teesta River flash flood** in Sikkim and North Bengal.

---

## Architectural Principles

1. **Zero External API Dependency**:
   All data (villages, roads, relief centers, flood hydrographs, and satellite radiances) is bundled in local JSON/GeoJSON files. No API keys, cloud tokens, or external downloads are required.

2. **Explicit Simulated Attribution**:
   All village metrics, damage observations, and sensor radiances are marked as `is_simulated = True` and labeled `SIMULATED / DEMO` across every UI view and API payload.

3. **Separation of Concerns**:
   - `models/`: Strictly typed Pydantic v2 data contracts.
   - `engines/`: Isolated business logic for blackout evaluation, isolation diagnosis, and multi-criteria priority indexing.
   - `api/`: Clean REST endpoints delegating to data stores and engines.
   - `frontend/`: Reactive, typed React + Tailwind + Leaflet UI consuming FastAPI endpoints.

---

## Component Diagram

```
+-------------------------------------------------------------------+
|                           VARSHA UI                              |
|       (React 18 + TypeScript + Tailwind CSS + Leaflet Maps)        |
+---------------------------------+---------------------------------+
                                  |
                           HTTP / REST API
                          (Proxy via Vite)
                                  |
+---------------------------------v---------------------------------+
|                       FastAPI Backend Service                     |
|                                                                   |
|  +-------------------------------------------------------------+  |
|  |                        API Routers                          |  |
|  |  /api/health            /api/villages         /api/roads    |  |
|  |  /api/relief-centers    /api/flood-scenarios                |  |
|  |  /api/satellite-obs     /api/dashboard/overview             |  |
|  +------------------------------+------------------------------+  |
|                                 |                                 |
|  +------------------------------v------------------------------+  |
|  |                    Computational Engines                    |  |
|  |                                                             |  |
|  |  - BlackoutEngine: Evaluates VIIRS night-light delta        |  |
|  |  - IsolationEngine: Evaluates road severance & access       |  |
|  |  - PriorityEngine: Multi-criteria weighted triage ranking   |  |
|  +------------------------------+------------------------------+  |
|                                 |                                 |
|  +------------------------------v------------------------------+  |
|  |                      Local Data Store                       |  |
|  |  - villages.json (24 settlements)                           |  |
|  |  - roads.geojson (17 arterial segments)                     |  |
|  |  - relief_centers.json (6 staging bases)                    |  |
|  |  - flood_scenarios.json (4 hydrograph stages)               |  |
|  |  - satellite_observations.json (VIIRS + SAR + Optical)      |  |
|  +-------------------------------------------------------------+  |
+-------------------------------------------------------------------+
```

---

## Computational Engines

### 1. Isolation & Network Routing Engine (`IsolationEngine`)
Built with **NetworkX**, this engine converts the 17-segment road network (`roads.geojson`) into dual topological graphs:
- `G_full`: Complete physical topology connecting road junctions, bridges, and spurs.
- `G_passable`: Filtered subgraph excluding severed, inundated, or blocked segments.

**Capabilities**:
- Great-circle distance calculation via the Haversine formula ($R = 6371.0\text{ km}$).
- Dynamic road snapping: connects villages and operational relief centers to their nearest graph vertices.
- Shortest-path routing using **Dijkstra's Algorithm** with terrain impedance weights.
- Route extraction: generates sequential `[latitude, longitude]` coordinates for emergency ingress corridors rendered on the Leaflet map.
- Isolation determination: when all passable paths between a settlement and operational relief centers are broken, flags the settlement as isolated (`is_isolated = True`), clears route geometry (`route_geometry = None`), sets `accessibility_status = "Zero Ground Access — Road Corridor Severed"`, and falls back to geodesic distance.

### 2. Blackout & Radiance Drop Engine (`BlackoutEngine`)
Evaluates post-flood VIIRS Day/Night Band radiance against baseline values:
$$\text{Radiance Drop \%} = \frac{\text{Baseline} - \text{PostFlood}}{\text{Baseline}} \times 100$$
Categorizes power grid failure into `CRITICAL` (>80% drop), `SEVERE` (50–80%), `MODERATE` (25–50%), or `NOMINAL`.

### 3. Emergency Priority Index Engine (`PriorityEngine`)
Computes the multi-criteria Priority Index $P \in [0.0, 100.0]$ across five weighted disaster dimensions:

$$P = S_{\text{exposure}} + S_{\text{isolation}} + S_{\text{blackout}} + S_{\text{population}} + S_{\text{terrain}}$$

1. **Flood Inundation Exposure ($S_{\text{exposure}} \le 35$)**:
   - `Critical`: 35.0 pts
   - `High`: 25.0 pts
   - `Moderate`: 14.0 pts
   - `Low`: 4.0 pts

2. **Ground Isolation Factor ($S_{\text{isolation}} \le 30$)**:
   - Severed or inundated roadway: 30.0 pts
   - Blocked by landslide: 24.0 pts
   - Partially compromised single-lane: 10.0 pts
   - Fully open access: 2.0 pts

3. **Night-Light Blackout Severity ($S_{\text{blackout}} \le 20$)**:
   $$\text{Drop \%} = \frac{\text{Baseline} - \text{PostFlood}}{\text{Baseline}} \times 100$$
   $$S_{\text{blackout}} = \min\left(20.0, \frac{\text{Drop \%}}{100.0} \times 20.0\right)$$

4. **Population at Risk ($S_{\text{population}} \le 10$)**:
   $$S_{\text{population}} = \min\left(10.0, \frac{\text{Population}}{6000} \times 10.0\right)$$

5. **Distance to Nearest Relief Base ($S_{\text{terrain}} \le 5$)**:
   $$S_{\text{terrain}} = \min\left(5.0, \frac{\text{Distance (km)}}{35.0} \times 5.0\right)$$

---

## Directory Organization

```
VARSHA/
  ├── backend/
  │   ├── app/
  │   │   ├── main.py
  │   │   ├── api/
  │   │   │   ├── health.py
  │   │   │   ├── villages.py
  │   │   │   ├── roads.py
  │   │   │   ├── relief_centers.py
  │   │   │   ├── flood_scenarios.py
  │   │   │   ├── satellite_observations.py
  │   │   │   └── dashboard.py
  │   │   ├── engines/
  │   │   │   ├── blackout_engine.py
  │   │   │   ├── isolation_engine.py
  │   │   │   └── priority_engine.py
  │   │   ├── models/
  │   │   │   └── schemas.py
  │   │   └── data/
  │   │       ├── villages.json
  │   │       ├── roads.geojson
  │   │       ├── relief_centers.json
  │   │       ├── flood_scenarios.json
  │   │       └── satellite_observations.json
  │   └── requirements.txt
  ├── frontend/
  │   ├── src/
  │   │   ├── components/
  │   │   ├── pages/
  │   │   ├── services/
  │   │   ├── types/
  │   │   ├── App.tsx
  │   │   ├── main.tsx
  │   │   └── index.css
  │   ├── index.html
  │   ├── package.json
  │   ├── vite.config.ts
  │   └── tailwind.config.js
  ├── docs/
  └── README.md
```
