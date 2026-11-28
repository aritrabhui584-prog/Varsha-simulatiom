import React, { useState, useMemo } from 'react';
import { FloodScenario, Village, RoadFeatureCollection, ReliefCenter, RoadFeature, FloodExposure } from '../types';
import { 
  Waves, 
  Gauge, 
  Activity, 
  Sliders, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  TrendingUp,
  MapPin,
  ShieldCheck,
  Split
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { InteractiveMap } from '../components/InteractiveMap';

interface FloodSimulationPageProps {
  scenarios: FloodScenario[];
  villages: Village[];
  roads: RoadFeatureCollection | null;
  reliefCenters: ReliefCenter[];
}

export const FloodSimulationPage: React.FC<FloodSimulationPageProps> = ({
  scenarios,
  villages,
  roads,
  reliefCenters
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('SCN-03');
  const [hypotheticalSurgeOffset, setHypotheticalSurgeOffset] = useState<number>(0);

  const activeScenario = scenarios.find(s => s.scenario_id === selectedScenarioId) || scenarios[0];

  // Hydrograph dataset across simulation timeline
  const hydrographData = [
    { time: '03 Oct 20:00', stage_m: 3.2, flow_cumecs: 850, label: 'Baseline Base Flow' },
    { time: '04 Oct 01:45', stage_m: 6.8, flow_cumecs: 3200, label: 'Breach Initial Wave' },
    { time: '04 Oct 02:40', stage_m: 14.5, flow_cumecs: 11200, label: 'Chungthang Dam Impact' },
    { time: '04 Oct 03:30', stage_m: 18.5, flow_cumecs: 14200, label: 'GLOF Crest Peak' },
    { time: '04 Oct 06:30', stage_m: 16.2, flow_cumecs: 12800, label: 'Singtam Riverbed Surge' },
    { time: '04 Oct 09:30', stage_m: 14.8, flow_cumecs: 11500, label: 'Teesta Bazaar Choke' },
    { time: '04 Oct 16:00', stage_m: 12.0, flow_cumecs: 8400, label: 'Jalpaiguri Plains Overflow' },
    { time: '05 Oct 06:00', stage_m: 10.4, flow_cumecs: 5600, label: 'Partial Recession' },
    { time: '05 Oct 12:00', stage_m: 9.4, flow_cumecs: 4200, label: 'Current Assessment' },
  ];

  // Dynamic calculation of river stage and discharge with hypothetical surge offset
  const simulatedStage = Math.max(1.0, activeScenario.river_stage_meters + hypotheticalSurgeOffset);
  const simulatedFlow = Math.round(activeScenario.flow_rate_cumecs * (1 + hypotheticalSurgeOffset * 0.12));

  // 1. DYNAMIC ROAD NETWORK CONDITIONS (Immutably derived via useMemo)
  const simulatedRoads = useMemo<RoadFeatureCollection | null>(() => {
    if (!roads) return null;

    const isBaseline = activeScenario.stage === 'Baseline' && hypotheticalSurgeOffset === 0;

    const updatedFeatures: RoadFeature[] = roads.features.map((feat) => {
      const roadId = feat.properties.road_id;

      // In baseline condition, all roads are open and green
      if (isBaseline) {
        return {
          ...feat,
          properties: {
            ...feat.properties,
            status: "Passable / Operational",
            color: "#22c55e",
            damage_level: "None",
            traffic_status: "Open to All Traffic",
            clearance_time_est_days: 0
          }
        };
      }

      // Elevation and inundation thresholds per corridor segment
      let newStatus = feat.properties.status;
      let newColor = feat.properties.color;
      let newDamage = feat.properties.damage_level;
      let newClearance = feat.properties.clearance_time_est_days;

      // Low plains: Domohani / Gazaldoba breach
      if (roadId === 'RD-015') {
        if (simulatedStage >= 8.0) {
          newStatus = "Severed / Inundated";
          newColor = "#ef4444";
          newDamage = "Severe";
        } else {
          newStatus = "Passable / Operational";
          newColor = "#22c55e";
          newDamage = "None";
        }
      }
      // Foothill gorge: Kalijhora - Sevoke (Coronation Gate)
      else if (roadId === 'RD-013') {
        if (simulatedStage >= 12.0) {
          newStatus = "Severed / Inundated";
          newColor = "#ef4444";
          newDamage = "Critical";
          newClearance = 8;
        } else if (simulatedStage >= 8.0) {
          newStatus = "Partially Compromised";
          newColor = "#f59e0b";
          newDamage = "Moderate";
          newClearance = 2;
        } else {
          newStatus = "Passable / Operational";
          newColor = "#22c55e";
          newDamage = "None";
        }
      }
      // Rambi to Kalijhora rockfall
      else if (roadId === 'RD-012') {
        if (simulatedStage >= 14.0) {
          newStatus = "Severed / Inundated";
          newColor = "#ef4444";
          newDamage = "Critical";
        } else if (simulatedStage >= 9.0) {
          newStatus = "Blocked by Landslide";
          newColor = "#f97316";
          newDamage = "Moderate";
        } else {
          newStatus = "Passable / Operational";
          newColor = "#22c55e";
        }
      }
      // Teesta Bazaar to Rambi
      else if (roadId === 'RD-011' || roadId === 'RD-010') {
        if (simulatedStage >= 10.0) {
          newStatus = "Severed / Inundated";
          newColor = "#ef4444";
          newDamage = "Critical";
        } else if (simulatedStage >= 6.0) {
          newStatus = "Partially Compromised";
          newColor = "#f59e0b";
          newDamage = "Moderate";
        } else {
          newStatus = "Passable / Operational";
          newColor = "#22c55e";
        }
      }
      // Singtam to Rangpo to Melli (NH-10)
      else if (roadId === 'RD-008' || roadId === 'RD-009') {
        if (simulatedStage >= 12.0) {
          newStatus = "Severed / Inundated";
          newColor = "#ef4444";
          newDamage = "Critical";
        } else if (simulatedStage >= 7.0) {
          newStatus = "Partially Compromised";
          newColor = "#f59e0b";
          newDamage = "Moderate";
        } else {
          newStatus = "Passable / Operational";
          newColor = "#22c55e";
        }
      }
      // Dikchu to Singtam
      else if (roadId === 'RD-007' || roadId === 'RD-006') {
        if (simulatedStage >= 12.5) {
          newStatus = "Severed / Inundated";
          newColor = "#ef4444";
          newDamage = "Critical";
        } else if (simulatedStage >= 8.0) {
          newStatus = "Blocked by Landslide";
          newColor = "#f97316";
        } else {
          newStatus = "Passable / Operational";
          newColor = "#22c55e";
        }
      }
      // Upstream dam burst wave: Chungthang - Lachen / Lachung / Toong
      else if (roadId === 'RD-001' || roadId === 'RD-002' || roadId === 'RD-003' || roadId === 'RD-004') {
        if (simulatedStage >= 10.0) {
          newStatus = "Severed / Inundated";
          newColor = "#ef4444";
          newDamage = "Critical";
        } else if (simulatedStage >= 6.0) {
          newStatus = "Partially Compromised";
          newColor = "#f59e0b";
        } else {
          newStatus = "Passable / Operational";
          newColor = "#22c55e";
        }
      }
      // Sevoke to Gazaldoba link (Plains bypass)
      else if (roadId === 'RD-014') {
        if (simulatedStage >= 18.0) {
          newStatus = "Severed / Inundated";
          newColor = "#ef4444";
          newDamage = "Severe";
        } else if (simulatedStage >= 14.0) {
          newStatus = "Partially Compromised";
          newColor = "#f59e0b";
        } else {
          newStatus = "Passable / Operational";
          newColor = "#22c55e";
        }
      }

      return {
        ...feat,
        properties: {
          ...feat.properties,
          status: newStatus,
          color: newColor,
          damage_level: newDamage,
          clearance_time_est_days: newClearance
        }
      };
    });

    return {
      ...roads,
      features: updatedFeatures
    };
  }, [roads, simulatedStage, activeScenario.stage, hypotheticalSurgeOffset]);

  // 2. DYNAMIC VILLAGE FLOOD EXPOSURE & ISOLATION (Immutably derived via useMemo)
  const simulatedVillages = useMemo<Village[]>(() => {
    const isBaseline = activeScenario.stage === 'Baseline' && hypotheticalSurgeOffset === 0;

    return villages.map((v) => {
      if (isBaseline) {
        return {
          ...v,
          flood_exposure: 'Low' as FloodExposure,
          is_isolated: false,
          road_connectivity: 'Normal Access',
          priority_score: Math.max(10, Math.round((v.priority_score ?? 50) * 0.25)),
          has_accessible_route: true,
          accessibility_status: "Direct Road Ingress Operational"
        };
      }

      const elev = v.elevation_m;
      let dynamicExposure: FloodExposure = v.flood_exposure;
      let dynamicIsolated = v.is_isolated;

      // Deterministic exposure escalation based on water stage & village elevation
      if (elev < 150) {
        // Lowland plains (Sevoke, Gazaldoba, Domohani, Jalpaiguri, Kranti)
        if (simulatedStage >= 14.0) dynamicExposure = 'Critical';
        else if (simulatedStage >= 10.0) dynamicExposure = 'High';
        else if (simulatedStage >= 6.0) dynamicExposure = 'Moderate';
        else dynamicExposure = 'Low';
      } else if (elev < 400) {
        // Gorge riverbed floor (Kalijhora, Rambi, Teesta Bazaar, Melli, Rangpo, Singtam)
        if (simulatedStage >= 15.0) dynamicExposure = 'Critical';
        else if (simulatedStage >= 11.0) dynamicExposure = 'High';
        else if (simulatedStage >= 7.0) dynamicExposure = 'Moderate';
        else dynamicExposure = 'Low';
      } else if (elev < 800) {
        // Mid river terrace (Dikchu, Makha)
        if (simulatedStage >= 16.5) dynamicExposure = 'Critical';
        else if (simulatedStage >= 12.0) dynamicExposure = 'High';
        else if (simulatedStage >= 8.0) dynamicExposure = 'Moderate';
        else dynamicExposure = 'Low';
      } else if (v.id === 'VIL-001' || v.id === 'VIL-002' || v.id === 'VIL-005' || v.id === 'VIL-007') {
        // Dam surge immediate impact zone
        if (simulatedStage >= 12.0) dynamicExposure = 'Critical';
        else if (simulatedStage >= 8.0) dynamicExposure = 'High';
        else dynamicExposure = 'Moderate';
      } else {
        // High mountain ridges (Tarku, Phodong, Pedong, Mangan, Lachen, Lachung)
        if (simulatedStage >= 18.0) dynamicExposure = 'Moderate';
        else dynamicExposure = 'Low';
      }

      // Dynamic isolation calculation based on road closure thresholds
      if (simulatedStage >= 12.0) {
        // Standard surge isolates gorge villages
        if (['VIL-001', 'VIL-002', 'VIL-003', 'VIL-004', 'VIL-005', 'VIL-006', 'VIL-007', 'VIL-010', 'VIL-011', 'VIL-012', 'VIL-014', 'VIL-015', 'VIL-016', 'VIL-018', 'VIL-022', 'VIL-024'].includes(v.id)) {
          dynamicIsolated = true;
        }
      }
      
      // Extreme surge (+surge offset >= 3m) cuts off Kalijhora when RD-013 is submerged
      if (simulatedStage >= 12.0 && v.id === 'VIL-019') {
        dynamicIsolated = true;
      }

      // At low surge, villages become re-accessible
      if (simulatedStage < 9.0) {
        if (['VIL-012', 'VIL-014', 'VIL-022', 'VIL-018'].includes(v.id)) {
          dynamicIsolated = false;
        }
      }

      // Priority score dynamically reflects dynamic exposure and isolation
      const exposureWeight = dynamicExposure === 'Critical' ? 35 : dynamicExposure === 'High' ? 25 : dynamicExposure === 'Moderate' ? 14 : 4;
      const isolationWeight = dynamicIsolated ? 30 : 2;
      const blackoutWeight = v.blackout_detected ? Math.round(((v.night_light_drop_pct ?? 70) / 100) * 20) : 2;
      const popWeight = Math.min(10, Math.round((v.population / 6000) * 10));
      const distWeight = Math.min(5, Math.round((v.distance_to_relief_km / 35) * 5));
      const dynamicPriority = Math.min(100, exposureWeight + isolationWeight + blackoutWeight + popWeight + distWeight);

      return {
        ...v,
        flood_exposure: dynamicExposure,
        is_isolated: dynamicIsolated,
        priority_score: dynamicPriority,
        has_accessible_route: !dynamicIsolated,
        route_geometry: dynamicIsolated ? undefined : v.route_geometry,
        accessibility_status: dynamicIsolated 
          ? "Zero Ground Access — Road Corridor Severed" 
          : "Direct Road Ingress Operational"
      };
    });
  }, [villages, simulatedStage, activeScenario.stage, hypotheticalSurgeOffset]);

  // Dynamic statistics
  const dynamicIsolatedCount = simulatedVillages.filter(v => v.is_isolated).length;
  const dynamicCriticalCount = simulatedVillages.filter(v => v.flood_exposure === 'Critical').length;
  const dynamicHighCount = simulatedVillages.filter(v => v.flood_exposure === 'High').length;
  const dynamicAffectedPop = simulatedVillages
    .filter(v => v.flood_exposure === 'Critical' || v.flood_exposure === 'High' || v.is_isolated)
    .reduce((acc, curr) => acc + curr.population, 0);

  const severedRoadCount = simulatedRoads?.features.filter(r => 
    r.properties.status.toLowerCase().includes('severed') || 
    r.properties.status.toLowerCase().includes('inundated')
  ).length || 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Waves className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-bold font-mono text-gray-100 uppercase tracking-wide">
              Hydrodynamic Flood Simulation Engine
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-0.5 font-mono">
            Deterministic Glacial Lake Outburst Surge Propagation across Teesta River Corridor
          </p>
        </div>

        {/* Current Scenario Selection Pills */}
        <div className="flex items-center flex-wrap gap-1.5 bg-gray-900 p-1 rounded-lg border border-gray-800">
          {scenarios.map((scn) => (
            <button
              key={scn.scenario_id}
              onClick={() => {
                setSelectedScenarioId(scn.scenario_id);
                setHypotheticalSurgeOffset(0);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-mono transition font-medium ${
                selectedScenarioId === scn.scenario_id
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
              }`}
            >
              {scn.stage}
            </button>
          ))}
        </div>
      </div>

      {/* Scenario Overview Card */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {activeScenario.scenario_id}
              </span>
              <h3 className="text-base font-bold text-white font-mono">
                {activeScenario.name}
              </h3>
              <span className="text-xs font-mono text-gray-400 ml-auto flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-gray-500" />
                {activeScenario.timestamp_ist}
              </span>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed font-sans">
              {activeScenario.description}
            </p>

            {/* Key Events List */}
            <div className="bg-gray-900/70 p-3 rounded-lg border border-gray-800/80 space-y-1.5">
              <div className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-wider">
                Key Physical Milestones
              </div>
              <ul className="space-y-1 text-xs text-gray-300">
                {activeScenario.key_events.map((evt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 mt-0.5 shrink-0" />
                    <span>{evt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Gauges & Telemetry Column */}
          <div className="lg:col-span-4 bg-gray-900/90 border border-gray-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-800 text-xs font-mono text-gray-400">
              <span className="flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-cyan-400" />
                RIVER GAUGING TELEMETRY
              </span>
              <span className="text-emerald-400">DYNAMIC ENGINE</span>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono">
              <div className="bg-gray-850 p-2.5 rounded-lg border border-gray-800">
                <div className="text-[10px] text-gray-400 uppercase">Simulated Stage</div>
                <div className="text-2xl font-bold text-cyan-300">
                  {simulatedStage.toFixed(1)} <span className="text-xs text-gray-400">m</span>
                </div>
                <div className={`text-[10px] ${simulatedStage > 10 ? 'text-red-400 font-bold' : 'text-emerald-400'}`}>
                  {simulatedStage > 10 ? `+${(simulatedStage - 6.5).toFixed(1)}m Above Danger` : 'Normal Channel'}
                </div>
              </div>

              <div className="bg-gray-850 p-2.5 rounded-lg border border-gray-800">
                <div className="text-[10px] text-gray-400 uppercase">Discharge Flow</div>
                <div className="text-2xl font-bold text-blue-300">
                  {simulatedFlow.toLocaleString()} <span className="text-xs text-gray-400">cusecs</span>
                </div>
                <div className="text-[10px] text-amber-400">High Velocity Crest</div>
              </div>

              <div className="bg-gray-850 p-2.5 rounded-lg border border-gray-800">
                <div className="text-[10px] text-gray-400 uppercase">Isolated Villages</div>
                <div className="text-xl font-bold text-red-400">
                  {dynamicIsolatedCount} / {villages.length}
                </div>
                <div className="text-[10px] text-gray-400">Severed Enclaves</div>
              </div>

              <div className="bg-gray-850 p-2.5 rounded-lg border border-gray-800">
                <div className="text-[10px] text-gray-400 uppercase">Submerged Roads</div>
                <div className="text-xl font-bold text-amber-400">
                  {severedRoadCount} / {roads?.features.length || 0}
                </div>
                <div className="text-[10px] text-gray-400">Closed Highway Links</div>
              </div>
            </div>

            {/* Hypothetical Surge Height Slider */}
            <div className="pt-2 border-t border-gray-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-gray-300 flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-amber-400" />
                  Hypothetical Surge Delta:
                </span>
                <span className="font-bold text-amber-400">
                  {hypotheticalSurgeOffset > 0 ? `+${hypotheticalSurgeOffset}m Surge` : '0m (Historical Scenario)'}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="8"
                step="1"
                value={hypotheticalSurgeOffset}
                onChange={(e) => setHypotheticalSurgeOffset(Number(e.target.value))}
                className="w-full accent-amber-500 bg-gray-800 h-1.5 rounded cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-gray-500">
                <span>0m Baseline</span>
                <span>+4m Extreme</span>
                <span>+8m Catastrophic</span>
              </div>
            </div>

            {/* Inundation summary badge */}
            <div className="text-[11px] font-mono p-2 rounded bg-gray-900 border border-gray-800 text-gray-300 flex items-center justify-between">
              <span>Critical Settlements: <strong className="text-red-400">{dynamicCriticalCount}</strong></span>
              <span>Affected Pop: <strong className="text-amber-400">{dynamicAffectedPop.toLocaleString()}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* River Hydrograph Profile */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <h3 className="font-mono text-sm font-bold text-gray-100 uppercase tracking-wide">
              Teesta River Stage & Hydrograph Profile (Oct 3 - Oct 5)
            </h3>
          </div>
          <span className="text-xs font-mono text-cyan-300 bg-cyan-950/40 px-2.5 py-0.5 rounded border border-cyan-800/40">
            Current Stage: {simulatedStage.toFixed(1)}m ASL
          </span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hydrographData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="stageGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="time" stroke="#6b7280" fontSize={11} />
              <YAxis stroke="#6b7280" fontSize={11} domain={[0, 24]} unit="m" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '8px', fontSize: '12px' }}
                formatter={(val: any) => [`${val} meters`, 'Simulated Water Stage']}
              />
              <Area type="monotone" dataKey="stage_m" stroke="#06b6d4" strokeWidth={2.5} fillOpacity={1} fill="url(#stageGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dynamic Map Visualization (Consuming dynamic simulatedVillages & simulatedRoads) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-mono text-sm font-bold uppercase tracking-wide text-gray-200 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-400" />
            Real-Time Simulated Map (Water Level: {simulatedStage.toFixed(1)}m)
          </h3>
          <div className="text-xs font-mono text-gray-400 flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> {dynamicCriticalCount} Critical
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span> {dynamicHighCount} High
            </span>
            <span className="flex items-center gap-1.5 text-red-400 font-bold">
              <Split className="w-3.5 h-3.5" /> {dynamicIsolatedCount} Cut-off
            </span>
          </div>
        </div>

        <InteractiveMap
          villages={simulatedVillages}
          roads={simulatedRoads}
          reliefCenters={reliefCenters}
          heightClass="h-[480px]"
        />
      </div>
    </div>
  );
};
