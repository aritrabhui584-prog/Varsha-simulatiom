import React from 'react';
import { 
  DashboardOverview, 
  Village, 
  RoadFeatureCollection, 
  ReliefCenter 
} from '../types';
import { StatCard } from '../components/StatCard';
import { InteractiveMap } from '../components/InteractiveMap';
import { TimelineCard } from '../components/TimelineCard';
import { 
  Building2, 
  AlertTriangle, 
  Split, 
  ZapOff, 
  Users, 
  Award, 
  ExternalLink,
  ChevronRight,
  Shield,
  Activity
} from 'lucide-react';

interface OverviewPageProps {
  overview: DashboardOverview | null;
  villages: Village[];
  roads: RoadFeatureCollection | null;
  reliefCenters: ReliefCenter[];
  onSelectVillage: (village: Village) => void;
  onNavigateToPriority: () => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  overview,
  villages,
  roads,
  reliefCenters,
  onSelectVillage,
  onNavigateToPriority
}) => {
  return (
    <div className="space-y-6">
      {/* KPI Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Total Monitored"
          value={overview?.total_villages ?? '--'}
          subtext="Teesta Corridor Settlements"
          icon={Building2}
          variant="neutral"
          badge="100% Surveyed"
        />

        <StatCard
          label="High-Risk Villages"
          value={overview?.high_risk_villages ?? '--'}
          subtext="Critical or High Inundation"
          icon={AlertTriangle}
          variant="danger"
          badge="Urgent Triage"
        />

        <StatCard
          label="Isolated Villages"
          value={overview?.potentially_isolated_villages ?? '--'}
          subtext="Roads Severed / Blocked"
          icon={Split}
          variant="warning"
          badge="Ground Cut-Off"
        />

        <StatCard
          label="Blackout Villages"
          value={overview?.possible_blackout_villages ?? '--'}
          subtext="Night-Light Drop >= 50%"
          icon={ZapOff}
          variant="caution"
          badge="Grid Down"
        />

        <StatCard
          label="At-Risk Population"
          value={overview ? overview.affected_population_estimate.toLocaleString() : '--'}
          subtext="Est. Persons in Impact Zone"
          icon={Users}
          variant="info"
          badge="Civilians"
        />
      </div>

      {/* Main Command Center Layout: Map + Side Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Tactical Map (8 Cols on Desktop) */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-gray-200">
                Teesta Basin Tactical Geolocation Map
              </h2>
            </div>
            <div className="text-xs font-mono text-gray-400">
              Center: <span className="text-blue-400">27.22°N, 88.52°E</span>
            </div>
          </div>

          <InteractiveMap
            villages={villages}
            roads={roads}
            reliefCenters={reliefCenters}
            onSelectVillage={onSelectVillage}
            heightClass="h-[520px]"
          />
        </div>

        {/* Right Column: Top 5 Emergency Priority Villages (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col space-y-4">
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-3">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" />
                  <h3 className="font-mono text-sm font-bold text-gray-100 uppercase tracking-wide">
                    Top 5 Emergency Priority
                  </h3>
                </div>
                <button 
                  onClick={onNavigateToPriority}
                  className="text-xs font-mono text-blue-400 hover:text-blue-300 flex items-center gap-1 transition"
                >
                  <span>Full Triage</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Village List */}
              <div className="space-y-2.5">
                {overview?.top_priority_villages.map((village) => (
                  <div
                    key={village.id}
                    onClick={() => {
                      const fullVillage = villages.find(v => v.id === village.id);
                      if (fullVillage) onSelectVillage(fullVillage);
                    }}
                    className="p-3 rounded-lg bg-gray-900/80 hover:bg-gray-800/90 border border-gray-800 hover:border-gray-700 transition cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded bg-red-500/20 text-red-400 font-mono text-xs font-bold flex items-center justify-center border border-red-500/30">
                          #{village.priority_rank}
                        </span>
                        <div>
                          <div className="font-bold text-sm text-gray-100 group-hover:text-blue-400 transition font-mono">
                            {village.name}
                          </div>
                          <div className="text-[11px] text-gray-400">
                            {village.district} • Elev: {village.elevation_m}m
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="font-mono text-sm font-bold text-red-400">
                          {village.priority_score.toFixed(1)}
                        </div>
                        <div className="text-[10px] text-gray-400 font-mono">Priority Index</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-gray-800/60 text-[10px] font-mono">
                      <span className={`px-1.5 py-0.5 rounded border ${
                        village.is_isolated ? 'bg-red-500/20 text-red-300 border-red-500/40' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      }`}>
                        {village.is_isolated ? 'ISOLATED' : 'OPEN'}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded border ${
                        village.blackout_detected ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-gray-800 text-gray-400 border-gray-700'
                      }`}>
                        {village.blackout_detected ? `BLACKOUT (-${village.night_light_drop_pct}%)` : 'POWER OK'}
                      </span>
                      <span className="text-gray-400 self-center">
                        Pop: {village.population.toLocaleString()}
                      </span>
                    </div>

                    <div className="mt-2 text-[10px] text-blue-300/90 bg-blue-950/40 p-1.5 rounded border border-blue-900/30 line-clamp-1 font-mono">
                      {village.recommended_action}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-gray-800 text-[11px] text-gray-400 flex items-center justify-between">
              <span>Avg Priority: <strong className="text-white font-mono">{overview?.average_priority_score} / 100</strong></span>
              <span>Relief Bases: <strong className="text-cyan-400 font-mono">{overview?.relief_centers_active} active</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Section: Event Timeline & Relief Infrastructure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <TimelineCard timeline={overview?.event_timeline || []} />
        </div>

        {/* Operational Relief Bases Summary */}
        <div className="lg:col-span-4 bg-[#111827] border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-400" />
                <h3 className="font-mono text-sm font-bold text-gray-100 uppercase tracking-wide">
                  Active Relief Hubs
                </h3>
              </div>
              <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/50 px-2 py-0.5 rounded border border-cyan-800/50">
                {reliefCenters.length} STATIONS
              </span>
            </div>

            <div className="space-y-2 overflow-y-auto max-h-[360px] pr-1">
              {reliefCenters.map((rc) => (
                <div key={rc.id} className="p-2.5 rounded-lg bg-gray-900/70 border border-gray-800 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-cyan-300 font-mono">{rc.name}</span>
                    <span className="text-[10px] font-mono text-gray-400">{rc.district}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[11px] text-gray-300">
                    <div>Capacity: <span className="font-bold text-white">{rc.capacity_persons}</span></div>
                    <div>Occupancy: <span className="text-amber-300 font-bold">{rc.current_occupancy}</span></div>
                    <div>Rations: <span className="text-emerald-400">{rc.emergency_food_days} days</span></div>
                    <div>Helipad: <span className={rc.helipad_accessible ? "text-cyan-300 font-semibold" : "text-gray-500"}>{rc.helipad_accessible ? "Available" : "No"}</span></div>
                  </div>
                  <div className="text-[10px] text-gray-400 pt-1 border-t border-gray-800/80 font-mono">
                    Callsign: <span className="text-gray-300">{rc.contact_callsign}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-gray-800 text-[10px] text-gray-500 font-mono">
            Relief staging centers coordinate with SDRF, NDRF, BRO, and IAF logistics.
          </div>
        </div>
      </div>
    </div>
  );
};
