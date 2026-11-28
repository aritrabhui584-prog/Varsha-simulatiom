import React, { useState } from 'react';
import { Village, RoadFeatureCollection, ReliefCenter } from '../types';
import { 
  Split, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ShieldAlert, 
  MapPin, 
  Navigation, 
  Clock, 
  HelpCircle,
  Truck,
  Plane
} from 'lucide-react';

interface VillageIsolationPageProps {
  villages: Village[];
  roads: RoadFeatureCollection | null;
  reliefCenters: ReliefCenter[];
  onSelectVillage: (village: Village) => void;
}

export const VillageIsolationPage: React.FC<VillageIsolationPageProps> = ({
  villages,
  roads,
  reliefCenters,
  onSelectVillage
}) => {
  const [districtFilter, setDistrictFilter] = useState<string>('ALL');
  const [isolationFilter, setIsolationFilter] = useState<'ALL' | 'ISOLATED' | 'ACCESSIBLE'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const districts = ['ALL', ...Array.from(new Set(villages.map(v => v.district)))];

  const filteredVillages = villages.filter(v => {
    if (districtFilter !== 'ALL' && v.district !== districtFilter) return false;
    if (isolationFilter === 'ISOLATED' && !v.is_isolated) return false;
    if (isolationFilter === 'ACCESSIBLE' && v.is_isolated) return false;
    if (searchQuery && !v.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const totalIsolated = villages.filter(v => v.is_isolated).length;
  const isolatedPopulation = villages
    .filter(v => v.is_isolated)
    .reduce((acc, curr) => acc + curr.population, 0);

  const severedRoads = roads?.features.filter(r => 
    r.properties.status.toLowerCase().includes('severed') || 
    r.properties.status.toLowerCase().includes('inundated')
  ) || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Split className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-bold font-mono text-gray-100 uppercase tracking-wide">
              Village Isolation & Ground Connectivity Intelligence
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-0.5 font-mono">
            Analysis of Severed Road Corridors, Bridge Collapses & Ingress Constraints
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-red-950/40 border border-red-500/40 px-3 py-1.5 rounded-lg text-xs font-mono">
            <span className="text-gray-400">Total Isolated: </span>
            <span className="font-bold text-red-400">{totalIsolated} Settlements</span>
          </div>
          <div className="bg-amber-950/40 border border-amber-500/40 px-3 py-1.5 rounded-lg text-xs font-mono">
            <span className="text-gray-400">Cut-off Pop: </span>
            <span className="font-bold text-amber-400">{isolatedPopulation.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Road Lifelines Status Banner */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-3">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-amber-400" />
            <h3 className="font-mono text-sm font-bold text-gray-100 uppercase tracking-wide">
              Critical Arterial Roadway Severances (NH-10 & Valley Corridors)
            </h3>
          </div>
          <span className="text-xs font-mono text-red-400 bg-red-950/50 px-2 py-0.5 rounded border border-red-800/50">
            {severedRoads.length} SEVERED HIGHWAY LINKS
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {severedRoads.slice(0, 6).map((road) => (
            <div key={road.id} className="p-3 rounded-lg bg-gray-900/80 border border-red-500/30 text-xs space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-red-300 font-mono">{road.properties.road_name}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 uppercase">
                  {road.properties.damage_level}
                </span>
              </div>
              <div className="text-[11px] text-gray-400 font-mono">
                Segment: {road.properties.segment}
              </div>
              <div className="text-[11px] text-gray-300 bg-gray-850 p-1.5 rounded border border-gray-800">
                {road.properties.surface_condition}
              </div>
              <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-gray-800">
                <span>Clearance: <strong className="text-amber-400 font-mono">{road.properties.clearance_time_est_days} days</strong></span>
                <span className="text-red-400 font-mono">{road.properties.traffic_status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111827] p-3 rounded-xl border border-gray-800">
        <div className="flex items-center flex-wrap gap-2">
          {/* District selector */}
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <span>District:</span>
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="bg-gray-900 border border-gray-700 text-gray-200 text-xs rounded px-2 py-1 focus:ring-1 focus:ring-blue-500 outline-none"
            >
              {districts.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Isolation status filter */}
          <div className="flex items-center gap-1 bg-gray-900 p-0.5 rounded border border-gray-800 text-xs">
            {(['ALL', 'ISOLATED', 'ACCESSIBLE'] as const).map(f => (
              <button
                key={f}
                onClick={() => setIsolationFilter(f)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono transition ${
                  isolationFilter === f
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Search input */}
        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Search village name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 text-gray-200 text-xs rounded px-3 py-1.5 focus:ring-1 focus:ring-blue-500 outline-none placeholder-gray-500 font-mono"
          />
        </div>
      </div>

      {/* Village Isolation Detailed Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVillages.map((village) => {
          return (
            <div
              key={village.id}
              onClick={() => onSelectVillage(village)}
              className={`p-4 rounded-xl border transition-all cursor-pointer group flex flex-col justify-between ${
                village.is_isolated
                  ? 'bg-red-950/15 border-red-500/30 hover:border-red-500/60'
                  : 'bg-gray-900/60 border-gray-800 hover:border-gray-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h4 className="font-bold font-mono text-sm text-gray-100 group-hover:text-blue-400 transition">
                      {village.name}
                    </h4>
                    <div className="text-[11px] text-gray-400 font-mono">
                      {village.district}, {village.state} • {village.elevation_m}m ASL
                    </div>
                  </div>

                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase border ${
                    village.is_isolated
                      ? 'bg-red-500/20 text-red-300 border-red-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  }`}>
                    {village.is_isolated ? 'ISOLATED' : 'ACCESSIBLE'}
                  </span>
                </div>

                {/* Connectivity & Isolation diagnostics */}
                <div className="space-y-2 pt-2 border-t border-gray-800/80 text-xs">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-gray-400">Road Condition:</span>
                    <span className={village.is_isolated ? 'text-red-400 font-semibold' : 'text-emerald-400'}>
                      {village.road_connectivity}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-gray-400">Ground Route:</span>
                    <span className={village.has_accessible_route ? 'text-emerald-400 font-semibold' : 'text-red-400 font-semibold'}>
                      {village.has_accessible_route ? 'Passable Route (Open)' : 'No Passable Road Route'}
                    </span>
                  </div>

                  {village.accessibility_status && (
                    <div className="text-[10px] font-mono text-gray-400 bg-gray-900/80 px-2 py-1 rounded border border-gray-800">
                      <span className="text-gray-500">Status: </span>
                      <span className={village.has_accessible_route ? 'text-emerald-300' : 'text-red-300'}>
                        {village.accessibility_status}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-gray-400">Est. Cut-off Duration:</span>
                    <span className="text-amber-400 font-bold">
                      {village.estimated_isolated_days > 0 ? `${village.estimated_isolated_days} Days` : '0 Days (Open)'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-gray-400">Evacuation Mode:</span>
                    <span className="text-blue-300 flex items-center gap-1 font-semibold">
                      {village.is_isolated ? <Plane className="w-3 h-3 text-cyan-400" /> : <Truck className="w-3 h-3 text-emerald-400" />}
                      {village.evacuation_urgency}
                    </span>
                  </div>

                  <div className="bg-gray-850 p-2 rounded border border-gray-800 text-[11px] text-gray-300 leading-snug">
                    <span className="text-amber-400 font-semibold">Local Obstacle: </span>
                    {village.primary_hazard_note}
                  </div>
                </div>
              </div>

              {/* Nearest Relief Base Footer */}
              <div className="mt-3 pt-2.5 border-t border-gray-800/80 flex items-center justify-between text-[11px] font-mono text-gray-400">
                <span className="truncate max-w-[170px]" title={village.nearest_relief_center_name}>
                  Hub: <strong className="text-cyan-400">{village.nearest_relief_center_name.split(' ')[0]}...</strong>
                </span>
                <span className="text-gray-300 font-bold whitespace-nowrap" title={village.has_accessible_route ? "Shortest accessible road path" : "Direct geodesic straight-line distance"}>
                  {village.distance_to_relief_km} km {village.has_accessible_route ? '(road)' : '(direct)'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
