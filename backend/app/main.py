from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.api.health import router as health_router
from backend.app.api.villages import router as villages_router
from backend.app.api.roads import router as roads_router
from backend.app.api.relief_centers import router as relief_centers_router
from backend.app.api.flood_scenarios import router as flood_scenarios_router
from backend.app.api.satellite_observations import router as satellite_observations_router
from backend.app.api.dashboard import router as dashboard_router
from backend.app.api.simulation import router as simulation_router

app = FastAPI(
    title="VARSHA — National Disaster Response & Satellite Triage Grid",
    description="Backend API for NDMA, NDRF, and State Disaster Management Authorities (VARSHA Tactical Grid)",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Enable CORS for local Vite frontend and general access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers with /api prefix
app.include_router(health_router, prefix="/api")
app.include_router(villages_router, prefix="/api")
app.include_router(roads_router, prefix="/api")
app.include_router(relief_centers_router, prefix="/api")
app.include_router(flood_scenarios_router, prefix="/api")
app.include_router(satellite_observations_router, prefix="/api")
app.include_router(dashboard_router, prefix="/api")
app.include_router(simulation_router, prefix="/api")

@app.get("/")
def root():
    return {
        "platform": "VARSHA // NDMA · NDRF TACTICAL GRID",
        "agency": "National Disaster Management Authority (NDMA) / NDRF",
        "description": "National Disaster Response & Satellite Triage Grid for village isolation prediction and blackout triage",
        "docs_url": "/docs",
        "api_endpoints": {
            "health": "/api/health",
            "villages": "/api/villages",
            "roads": "/api/roads",
            "relief_centers": "/api/relief-centers",
            "flood_scenarios": "/api/flood-scenarios",
            "satellite_observations": "/api/satellite-observations",
            "dashboard_overview": "/api/dashboard/overview",
            "simulation": "/api/simulation"
        },
        "disclaimer": "SIMULATED / DEMO DATA ONLY. Built for emergency response decision support evaluation."
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
