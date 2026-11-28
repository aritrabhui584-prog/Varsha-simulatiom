import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Database, 
  ShieldAlert, 
  Server, 
  Code, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Terminal,
  ExternalLink,
  Layers,
  Cpu
} from 'lucide-react';
import { apiService } from '../services/api';

export const SettingsPage: React.FC = () => {
  const [healthData, setHealthData] = useState<any>(null);
  const [isPinging, setIsPinging] = useState<boolean>(false);

  const pingBackend = async () => {
    setIsPinging(true);
    try {
      const data = await apiService.getHealth();
      setHealthData(data);
    } catch (e: any) {
      setHealthData({ error: 'Failed to connect to FastAPI backend at /api/health' });
    } finally {
      setIsPinging(false);
    }
  };

  useEffect(() => {
    pingBackend();
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="border-b border-gray-800 pb-4">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-gray-400" />
          <h2 className="text-lg font-bold font-mono text-gray-100 uppercase tracking-wide">
            System Architecture & Data Information
          </h2>
        </div>
        <p className="text-xs text-gray-400 mt-0.5 font-mono">
          Platform Provenance, Data Disclaimers, API Documentation & Technical Specifications
        </p>
      </div>

      {/* Critical Simulated Data Disclosure */}
      <div className="bg-amber-950/20 border-2 border-amber-600/50 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2.5 text-amber-300 font-mono font-bold text-sm">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
          <span>MANDATORY DISCLAIMER & SIMULATED DATA POLICY</span>
        </div>
        <p className="text-xs text-amber-200/90 leading-relaxed font-sans">
          <strong>VARSHA Phase 1</strong> is an engineering prototype for disaster command evaluation. The scenario is calibrated against the historical <strong>October 2023 South Lhonak Glacial Lake Outburst Flood (GLOF)</strong> and Teesta River flash flood in Sikkim and North Bengal. All village population vulnerability figures, VIIRS night-light radiance values, road washouts, and priority indices in this release are <strong>DEMONSTRATION AND SIMULATED METRICS</strong>.
        </p>
        <p className="text-xs text-amber-300/80 leading-relaxed font-sans">
          Never represent these simulated figures or satellite observations as certified legal records or verified real-time disaster facts. Phase 1 operates completely offline without external live API dependencies.
        </p>
      </div>

      {/* System Status & Live API Diagnostic */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-emerald-400" />
            <h3 className="font-mono text-sm font-bold text-gray-100 uppercase tracking-wide">
              FastAPI Backend Connection Status
            </h3>
          </div>
          <button
            onClick={pingBackend}
            disabled={isPinging}
            className="px-3 py-1 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded text-xs font-mono border border-gray-700 transition"
          >
            {isPinging ? 'Pinging...' : 'Ping /api/health'}
          </button>
        </div>

        <div className="bg-gray-900 p-3 rounded-lg border border-gray-800 font-mono text-xs text-gray-300 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Endpoint:</span>
            <span className="text-blue-400">GET http://127.0.0.1:8000/api/health</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Response Status:</span>
            <span className={healthData?.status === 'healthy' ? 'text-emerald-400 font-bold' : 'text-red-400'}>
              {healthData?.status ? healthData.status.toUpperCase() : 'CHECKING...'}
            </span>
          </div>
          {healthData && (
            <pre className="bg-gray-950 p-2.5 rounded text-[11px] text-gray-300 overflow-x-auto border border-gray-800">
              {JSON.stringify(healthData, null, 2)}
            </pre>
          )}
        </div>
      </div>

      {/* API Endpoints Catalog */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-800">
          <Code className="w-4 h-4 text-blue-400" />
          <h3 className="font-mono text-sm font-bold text-gray-100 uppercase tracking-wide">
            Phase 1 REST API Endpoints Specification
          </h3>
        </div>

        <div className="space-y-2 text-xs font-mono">
          {[
            { method: 'GET', path: '/api/health', desc: 'System health, scenario metadata and demo mode flag' },
            { method: 'GET', path: '/api/villages', desc: 'Full village dataset with computed isolation, blackout drop %, priority index' },
            { method: 'GET', path: '/api/villages/{id}', desc: 'Single village detail with connectivity and relief route analysis' },
            { method: 'GET', path: '/api/roads', desc: 'GeoJSON FeatureCollection of highway and valley road network status' },
            { method: 'GET', path: '/api/relief-centers', desc: 'Active evacuation hubs, occupancy, food supplies and helipad status' },
            { method: 'GET', path: '/api/flood-scenarios', desc: 'Predefined flood progression stages (Baseline to Post-Peak)' },
            { method: 'GET', path: '/api/satellite-observations', desc: 'Simulated VIIRS night-light delta, Sentinel-1 SAR and optical data' },
            { method: 'GET', path: '/api/dashboard/overview', desc: 'Aggregated command metrics, top 5 priority triage list & timeline' },
          ].map((ep, i) => (
            <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-2.5 bg-gray-900/70 rounded-lg border border-gray-800 gap-2">
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[10px] font-bold">
                  {ep.method}
                </span>
                <span className="text-gray-200 font-semibold">{ep.path}</span>
              </div>
              <span className="text-gray-400 text-[11px] font-sans">{ep.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Data Files and Technology Stack Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-3 font-mono text-xs">
          <div className="flex items-center gap-2 text-gray-200 font-bold uppercase pb-2 border-b border-gray-800">
            <Database className="w-4 h-4 text-cyan-400" />
            <span>Local Hardcoded Datasets</span>
          </div>
          <div className="space-y-2 text-gray-300">
            <div className="flex justify-between border-b border-gray-800/60 pb-1">
              <span>backend/app/data/villages.json</span>
              <span className="text-cyan-400">24 Settlements</span>
            </div>
            <div className="flex justify-between border-b border-gray-800/60 pb-1">
              <span>backend/app/data/roads.geojson</span>
              <span className="text-cyan-400">17 Segments</span>
            </div>
            <div className="flex justify-between border-b border-gray-800/60 pb-1">
              <span>backend/app/data/relief_centers.json</span>
              <span className="text-cyan-400">6 Hubs</span>
            </div>
            <div className="flex justify-between border-b border-gray-800/60 pb-1">
              <span>backend/app/data/flood_scenarios.json</span>
              <span className="text-cyan-400">4 Stages</span>
            </div>
            <div className="flex justify-between">
              <span>backend/app/data/satellite_observations.json</span>
              <span className="text-cyan-400">VIIRS + SAR</span>
            </div>
          </div>
        </div>

        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-3 font-mono text-xs">
          <div className="flex items-center gap-2 text-gray-200 font-bold uppercase pb-2 border-b border-gray-800">
            <Cpu className="w-4 h-4 text-purple-400" />
            <span>Architecture Stack</span>
          </div>
          <div className="space-y-2 text-gray-300">
            <div className="flex justify-between border-b border-gray-800/60 pb-1">
              <span className="text-gray-400">Frontend:</span>
              <span className="text-purple-300">React 18 + TypeScript + Vite</span>
            </div>
            <div className="flex justify-between border-b border-gray-800/60 pb-1">
              <span className="text-gray-400">Styles:</span>
              <span className="text-purple-300">Tailwind CSS (Command Dark)</span>
            </div>
            <div className="flex justify-between border-b border-gray-800/60 pb-1">
              <span className="text-gray-400">Maps:</span>
              <span className="text-purple-300">Leaflet + React-Leaflet</span>
            </div>
            <div className="flex justify-between border-b border-gray-800/60 pb-1">
              <span className="text-gray-400">Analytics:</span>
              <span className="text-purple-300">Recharts Responsive Charts</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Backend:</span>
              <span className="text-purple-300">Python FastAPI + Pydantic v2</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
