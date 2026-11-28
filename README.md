# VARSHA — National Disaster Response & Satellite Triage Grid

**VARSHA** (National Disaster Response & Satellite Triage Grid — built for NDMA, NDRF, and State Disaster Management Authorities in India) is a professional disaster-intelligence and emergency-management tactical command platform. It is engineered to predict village isolation, evaluate electrical grid blackouts through satellite night-light radiance observations, and prioritize settlements for emergency air-drops, boat evacuations, and road restoration.

> **CRITICAL DEMONSTRATION NOTICE**:  
> Phase 1 is a self-contained, offline demonstration prototype based on parameters from the **October 2023 South Lhonak Glacial Lake Outburst Flood (GLOF) and Teesta River flash flood** in Sikkim and North Bengal.  
> **All village casualty figures, night-light radiance values, road washouts, and priority indices are simulated models for evaluation.**  
> Never represent these synthetic figures as verified historical facts. No external API keys or network connections are required.

---

## Key Features & Capabilities

- **Command Center Dashboard**: Real-time aggregated statistics (Total Villages, High-Risk Settlements, Isolated Enclaves, Possible Blackouts, Affected Civilians).
- **Interactive Leaflet Map**: High-contrast dark tactical cartography showing color-coded village risk markers (Red, Orange, Yellow, Green), road network polylines (severed, blocked, operational), and active relief staging bases with interactive popups and layer toggles.
- **Hydrodynamic Flood Simulator**: 4 simulated flood stages (Pre-Event Baseline, Peak GLOF Surge, Downstream Inundation, Current Triage) with river stage hydrographs and an interactive surge height delta slider.
- **Village Isolation Analysis**: Detailed road network connectivity matrix diagnosing severed highways (NH-10, North Sikkim Highway), estimated isolation duration (in days), and emergency ingress modes (airborne vs surface).
- **Satellite Remote Sensing Intelligence**: Pre-flood vs post-flood VIIRS Day/Night Band night-light radiance delta charts, power grid failure percentage tracking, and Sentinel-1 SAR microwave flood extent mapping.
- **Emergency Priority Triage Engine**: Transparent multi-criteria decision algorithm (0–100 score) prioritizing settlements for IAF helicopter drops, NDRF speedboats, and BRO route clearance, with full CSV export capabilities.
- **System Architecture & Data Catalog**: Full API documentation, local JSON schemas, and live health diagnostic pinger.

---

## Technology Stack

- **Frontend**:
  - React 18 + TypeScript + Vite
  - Tailwind CSS (Dark command center aesthetic)
  - Leaflet & React-Leaflet (Interactive GIS maps)
  - Recharts (River stage hydrographs & night-light radiance delta charts)
  - Lucide React (Tactical iconography)
- **Backend**:
  - Python 3.10+
  - FastAPI (High-performance async REST API)
  - Pydantic v2 (Data modeling and strict schema validation)
  - NetworkX 3.0+ (Graph-theory road network connectivity & Dijkstra shortest paths)
  - Uvicorn (ASGI server)
- **Data**:
  - Local JSON and GeoJSON datasets (Fully deterministic and reproducible)

---

## Project Structure

```
VARSHA/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI application entrypoint
│   │   ├── api/                     # REST API routers
│   │   │   ├── health.py            # GET /api/health
│   │   │   ├── villages.py          # GET /api/villages, /api/villages/{id}
│   │   │   ├── roads.py             # GET /api/roads (GeoJSON)
│   │   │   ├── relief_centers.py    # GET /api/relief-centers
│   │   │   ├── flood_scenarios.py   # GET /api/flood-scenarios
│   │   │   ├── satellite_observations.py # GET /api/satellite-observations
│   │   │   └── dashboard.py         # GET /api/dashboard/overview
│   │   ├── engines/                 # Computational intelligence engines
│   │   │   ├── blackout_engine.py   # VIIRS night-light drop & outage logic
│   │   │   ├── isolation_engine.py  # Road severance & access diagnostics
│   │   │   └── priority_engine.py   # Multi-criteria 0-100 triage index
│   │   ├── models/
│   │   │   └── schemas.py           # Pydantic models
│   │   └── data/
│   │       ├── villages.json        # 24 Teesta corridor settlements
│   │       ├── roads.geojson        # 17 highway & arterial road segments
│   │       ├── relief_centers.json  # 6 civil-military staging bases
│   │       ├── flood_scenarios.json # 4 hydrodynamic progression stages
│   │       └── satellite_observations.json # VIIRS + SAR observations
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/              # Tactical UI components & Leaflet Map
│   │   ├── pages/                   # 6 specialized command pages
│   │   ├── services/api.ts          # Typed REST API client
│   │   ├── types/index.ts           # TypeScript interfaces
│   │   ├── App.tsx                  # Root state & page router
│   │   ├── main.tsx
│   │   └── index.css                # Dark theme & Leaflet styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── docs/
│   ├── ARCHITECTURE.md              # Technical design & scoring formulas
│   ├── API_REFERENCE.md             # Endpoint catalog & sample responses
│   └── TEESTA_SCENARIO.md           # October 2023 Sikkim flood context
└── README.md
```

---

## Installation & Execution (Windows PowerShell)

### Prerequisites

- Python 3.10 or higher (`python --version`)
- Node.js v18 or higher (`node --version`)
- npm (`npm --version`)

---

### Step 1: Start the FastAPI Backend

Open a PowerShell terminal in the project root:

```powershell
cd VARSHA

# Create and activate a Python virtual environment (recommended)
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install backend dependencies
pip install -r backend\requirements.txt

# Start the FastAPI server with live reloading
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

The backend is now accessible at:
- **API Base**: `http://127.0.0.1:8000/`
- **Interactive Swagger Docs**: `http://127.0.0.1:8000/docs`
- **Health Check**: `http://127.0.0.1:8000/api/health`

---

### Step 2: Start the React Frontend

Open a **second** PowerShell terminal in the project root:

```powershell
cd VARSHA\frontend

# Install frontend dependencies
npm install

# Start the Vite development server
npm run dev
```

The frontend dashboard will launch at:
- **Dashboard URL**: `http://localhost:5173/`

Vite is preconfigured with a proxy to automatically route `/api/*` requests to the FastAPI backend running on port 8000.

---

## Verification & Testing

To run the 10-point automated Phase 1 test suite (NetworkX connectivity, dynamic simulation, Dijkstra shortest path routing, priority ranking, and API regressions):

```powershell
python -m unittest tests/test_backend.py -v
```

To verify backend integrity directly via Python command line:

```powershell
python -c "from backend.app.main import app; print('Backend loaded successfully:', app.title)"
```

To run the automated data verification test suite:

```powershell
python -c "
from backend.app.api.dashboard import get_dashboard_overview
from backend.app.api.villages import get_villages
from backend.app.api.roads import get_roads
from backend.app.api.relief_centers import get_relief_centers

ov = get_dashboard_overview()
print('Total Villages:', ov.total_villages)
print('High Risk Villages:', ov.high_risk_villages)
print('Potentially Isolated:', ov.potentially_isolated_villages)
print('Possible Blackouts:', ov.possible_blackout_villages)
print('Top Priority #1:', ov.top_priority_villages[0].name, 'Score:', ov.top_priority_villages[0].priority_score)
print('Road Segments:', len(get_roads()['features']))
print('Relief Hubs:', len(get_relief_centers()))
"
```

Expected Output:
```
Total Villages: 24
High Risk Villages: 17
Potentially Isolated: 13
Possible Blackouts: 19
Top Priority #1: Chungthang Score: 94.7
Road Segments: 17
Relief Hubs: 6
```

---

## Frontend Dashboard Pages

1. **Overview (`/`)**:
   Top-level command telemetry, 5 critical KPI cards, interactive Leaflet risk map, Top 5 emergency priority settlements, and chronological disaster timeline.
2. **Flood Simulation**:
   Hydrodynamic scenario selector (Baseline, Peak Surge, Downstream Inundation, Recession), water stage progression chart, and hypothetical surge height slider (+1m to +8m) dynamically updating impacted populations.
3. **Village Isolation**:
   Ground accessibility assessment, severed highway registry (NH-10, NH-310A, Dzongu bridges), estimated days cut off, and filterable settlement isolation cards.
4. **Satellite Intelligence**:
   VIIRS Day/Night Band night-light delta comparison bar chart (pre-flood baseline vs post-flood radiance), grid failure indicators, and Sentinel-1 SAR microwave flood extent mapping.
5. **Emergency Priority**:
   Multi-criteria decision triage table ranking all 24 villages with search, risk filters, sorting by rank/population, actionable response recommendations, and full CSV export.
6. **Settings / Data Information**:
   Mandatory simulated data policy, live FastAPI backend health pinger, REST API endpoint catalog, local data file registry, and technical stack specifications.

---

## License & Attribution

- **Project**: VARSHA (NDMA · NDRF Tactical Satellite Grid)
- **Release**: Phase 1 (Demonstration Prototype)
- **Calibration Scenario**: October 2023 South Lhonak GLOF / Teesta Flash Flood
- **Notice**: All data in Phase 1 is simulated for research, user interface validation, and emergency response logic development. Not for real-time operational rescue missions.
