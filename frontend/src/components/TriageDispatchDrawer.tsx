import React, { useState, useMemo, useEffect } from 'react';
import { Village, SimulationKPIs, TimelineState, RescueMode } from '../types';
import { IndianScenarioDataset } from '../services/indianFloodScenarios';
import { SimulationMathState } from '../services/simulationMath';
import { 
  Search, 
  FileText, 
  Navigation, 
  Radio, 
  MapPin, 
  Truck, 
  Train, 
  Waves, 
  Plane, 
  Compass, 
  ArrowRight, 
  ShieldAlert, 
  ExternalLink,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';

interface TriageDispatchDrawerProps {
  kpis: SimulationKPIs;
  villages: Village[];
  selectedVillage: Village | null;
  onSelectVillage: (village: Village) => void;
  hoveredVillage?: Village | null;
  onHoverVillage?: (village: Village | null) => void;
  onOpenSitrepModal?: () => void;

  // Multi-Modal Rescue Navigation Additions
  scenario: IndianScenarioDataset;
  timelineState: TimelineState;
  isSimulating?: boolean;
  simTimeSec?: number;
  mathState?: SimulationMathState;
  selectedRescueMode?: RescueMode | null;
  onSelectRescueMode?: (mode: RescueMode) => void;
}

export const TriageDispatchDrawer: React.FC<TriageDispatchDrawerProps> = ({
  kpis,
  villages,
  selectedVillage,
  onSelectVillage,
  hoveredVillage,
  onHoverVillage,
  onOpenSitrepModal,
  scenario,
  timelineState,
  isSimulating = false,
  simTimeSec = 0,
  mathState,
  selectedRescueMode,
  onSelectRescueMode
}) => {
  const [activeTab, setActiveTab] = useState<'SECTORS' | 'NAVIGATION'>('SECTORS');
  const [filterMode, setFilterMode] = useState<'ALL' | 'ISOLATED' | 'NO_SIGNAL' | 'CLEAR'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Switch to navigation tab when a village is selected
  useEffect(() => {
    if (selectedVillage) {
      setActiveTab('NAVIGATION');
    }
  }, [selectedVillage?.id]);

  const filteredVillages = useMemo(() => {
    return villages.filter(v => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = v.name.toLowerCase().includes(q);
        const matchDistrict = v.district.toLowerCase().includes(q);
        if (!matchName && !matchDistrict) return false;
      }

      if (filterMode === 'ISOLATED') return v.is_isolated;
      if (filterMode === 'NO_SIGNAL') return v.blackout_detected || v.silent_distress;
      if (filterMode === 'CLEAR') return !v.is_isolated;
      return true;
    });
  }, [villages, filterMode, searchQuery]);

  const padZero = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  // Dynamic Multi-Modal Corridor Status Calculation
  const corridors = scenario.multi_modal_corridors;

  // 1. Roadway Corridor Status
  const isRoadClosing = isSimulating && simTimeSec >= 65.0 && simTimeSec < 70.0;
  const roadCountdown = Math.max(0, Math.ceil(70.0 - simTimeSec));
  const isRoadBlocked = isSimulating ? simTimeSec >= 70.0 : timelineState === 'AFTER';

  const roadStatusBadge = isRoadBlocked 
    ? 'BLOCKED — SUBMERGED' 
    : isRoadClosing 
      ? `CLOSING IN 0${roadCountdown}s` 
      : 'OPEN (PASSABLE)';

  const roadBadgeColor = isRoadBlocked 
    ? 'text-[#EF4444] border-[#EF4444]/60 bg-red-950/80' 
    : isRoadClosing 
      ? 'text-[#F59E0B] border-[#F59E0B]/60 bg-amber-950/80 animate-pulse' 
      : 'text-[#22C55E] border-[#22C55E]/60 bg-emerald-950/80';

  // 2. Railway Corridor Status
  const isRailClosing = isSimulating && simTimeSec >= 70.0 && simTimeSec < 75.0;
  const railCountdown = Math.max(0, Math.ceil(75.0 - simTimeSec));
  const isRailBlocked = isSimulating ? simTimeSec >= 75.0 : timelineState === 'AFTER';

  const railStatusBadge = isRailBlocked 
    ? 'BLOCKED — WASHOUT' 
    : isRailClosing 
      ? `CLOSING IN 0${railCountdown}s` 
      : 'OPEN (PASSABLE)';

  const railBadgeColor = isRailBlocked 
    ? 'text-[#EF4444] border-[#EF4444]/60 bg-red-950/80' 
    : isRailClosing 
      ? 'text-[#F59E0B] border-[#F59E0B]/60 bg-amber-950/80 animate-pulse' 
      : 'text-[#22C55E] border-[#22C55E]/60 bg-emerald-950/80';

  // 3. Waterway / Boat Corridor Status
  const boatStatusBadge = 'ACTIVE BYPASS';
  const boatBadgeColor = 'text-[#2DD4BF] border-[#2DD4BF]/60 bg-teal-950/80';

  // 4. Airway / HLZ Corridor Status
  const isValleyHlzClosing = isSimulating && simTimeSec >= 75.0 && simTimeSec < 80.0;
  const valleyHlzCountdown = Math.max(0, Math.ceil(80.0 - simTimeSec));
  const isValleyHlzBreached = isSimulating && simTimeSec >= 80.0;
  const isSafeModeLocked = isSimulating ? simTimeSec >= 80.0 : timelineState === 'AFTER';

  const airStatusBadge = isSafeModeLocked 
    ? 'SAFE ROUTE VERIFIED' 
    : isValleyHlzBreached 
      ? 'RIDGE HLZ LOCKED' 
      : isValleyHlzClosing 
        ? `VALLEY HLZ CLOSING 0${valleyHlzCountdown}s` 
        : 'ACTIVE (ALL PADS OPEN)';

  const airBadgeColor = isSafeModeLocked 
    ? 'text-[#22C55E] border-[#22C55E]/60 bg-emerald-950/80' 
    : isValleyHlzClosing 
      ? 'text-[#F59E0B] border-[#F59E0B]/60 bg-amber-950/80 animate-pulse' 
      : 'text-[#22C55E] border-[#22C55E]/60 bg-emerald-950/80';

  // Target Village Coordinates & Distance (dynamic to selected village)
  const targetLat = selectedVillage?.latitude ?? scenario.top_target_village.coords[0];
  const targetLon = selectedVillage?.longitude ?? scenario.top_target_village.coords[1];
  const targetName = selectedVillage?.name ?? scenario.top_target_village.name;
  const roadDistKm = selectedVillage?.distance_to_relief_km ?? corridors.road.distance_km;
  const boatDistKm = selectedVillage ? Number((selectedVillage.distance_to_relief_km * 0.72).toFixed(1)) : corridors.boat.distance_km;

  return (
    <aside className="w-full max-w-[370px] shrink-0 h-full bg-[#121215] flex flex-col p-3 gap-2.5 select-none overflow-hidden text-[#F4F4F0] font-sans">
      
      {/* 1. Header Strip: Callsign & Tab Switcher */}
      <div className="flex flex-col gap-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-[1px] bg-[#F4F4F0]" />
            <span className="font-display text-[13px] font-bold tracking-widest text-[#F4F4F0] uppercase">
              RESCUE & DISPATCH MATRIX
            </span>
          </div>
          <span className="font-mono text-[10px] text-[#F4F4F0] bg-[#18181D] px-2 py-0.5 border border-white/[0.16] rounded-[2px] font-bold tracking-wider">
            {scenario.code} // {scenario.id.toUpperCase()}
          </span>
        </div>

        {/* Tab Buttons: SECTORS vs MULTI-MODAL NAVIGATION */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0A0A0C] border border-white/[0.1] rounded-[2px] font-mono text-[11px] tracking-wider font-bold">
          <button
            onClick={() => setActiveTab('SECTORS')}
            className={`py-1.5 px-2 rounded-[2px] transition text-center flex items-center justify-center gap-1.5 ${
              activeTab === 'SECTORS'
                ? 'bg-[#18181D] text-[#F4F4F0] border border-white/[0.25] shadow-sm'
                : 'text-[#9E9E98] hover:text-[#F4F4F0]'
            }`}
          >
            <span>📋 SECTORS</span>
            <span className="text-[10px] px-1 py-0.2 rounded bg-white/[0.08] text-[#9E9E98]">
              {villages.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('NAVIGATION')}
            className={`py-1.5 px-2 rounded-[2px] transition text-center flex items-center justify-center gap-1.5 ${
              activeTab === 'NAVIGATION'
                ? 'bg-[#18181D] text-[#F4F4F0] border border-white/[0.25] shadow-sm'
                : 'text-[#9E9E98] hover:text-[#F4F4F0]'
            }`}
          >
            <span>🧭 4 RESCUE MODES</span>
            {selectedRescueMode && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] calm-pulse shrink-0" />
            )}
          </button>
        </div>
      </div>

      {/* 2. Top 3 KPI Metric Boxes: Equal-width 3-column grid */}
      <div className="grid grid-cols-3 gap-2 shrink-0">
        <div className="bg-[#0A0A0C] border border-white/[0.1] rounded-[2px] p-2 flex flex-col justify-between">
          <span className="font-mono text-[10px] text-[#9E9E98] tracking-wider uppercase font-bold">ISOLATED</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className={`text-[20px] font-bold tabular-nums font-mono ${kpis.isolated_villages > 0 ? 'text-[#EF4444]' : 'text-[#22C55E]'}`}>
              {padZero(kpis.isolated_villages)}
            </span>
            <span className="text-[11px] text-[#9E9E98] font-mono">/ {padZero(kpis.total_villages)}</span>
          </div>
        </div>

        <div className="bg-[#0A0A0C] border border-white/[0.1] rounded-[2px] p-2 flex flex-col justify-between">
          <span className="font-mono text-[10px] text-[#9E9E98] tracking-wider uppercase font-bold">AT RISK POP</span>
          <div className="mt-0.5">
            <span className={`text-[20px] font-bold tabular-nums font-mono ${kpis.silent_blackout_pop > 0 ? 'text-[#EF4444]' : 'text-[#22C55E]'}`}>
              {kpis.silent_blackout_pop.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="bg-[#0A0A0C] border border-white/[0.1] rounded-[2px] p-2 flex flex-col justify-between">
          <span className="font-mono text-[10px] text-[#9E9E98] tracking-wider uppercase font-bold">ROADS CUT</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className={`text-[20px] font-bold tabular-nums font-mono ${kpis.severed_roads > 0 ? 'text-[#F59E0B]' : 'text-[#22C55E]'}`}>
              {padZero(kpis.severed_roads)}
            </span>
            <span className="text-[11px] text-[#9E9E98] font-mono">/ {padZero(kpis.total_roads)}</span>
          </div>
        </div>
      </div>

      {/* 3. TAB CONTENT AREA */}
      {activeTab === 'SECTORS' ? (
        /* ========================================================================= */
        /* TAB 1: SECTORS & TRIAGE LIST                                              */
        /* ========================================================================= */
        <div className="flex-1 flex flex-col gap-2 min-h-0 overflow-hidden">
          
          {/* Search & Filter Bar */}
          <div className="flex flex-col gap-2 shrink-0">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="QUERY SETTLEMENT / SECTOR..."
                className="w-full h-8 bg-[#0A0A0C] border border-white/[0.12] text-[#F4F4F0] placeholder-[#73736E] font-mono text-[11px] pl-7 pr-2 rounded-[2px] focus:outline-none focus:border-white/[0.4] tracking-wider"
              />
              <Search className="w-3.5 h-3.5 text-[#9E9E98] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="grid grid-cols-4 gap-1.5 font-mono text-[10.5px] tracking-wider">
              {(['ALL', 'ISOLATED', 'NO_SIGNAL', 'CLEAR'] as const).map((mode) => {
                const isActive = filterMode === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => setFilterMode(mode)}
                    className={`py-1 rounded-[2px] transition text-center font-bold ${
                      isActive
                        ? 'bg-[#F4F4F0] text-[#0A0A0C] shadow-sm'
                        : 'bg-[#0A0A0C] text-[#9E9E98] hover:text-[#F4F4F0] border border-white/[0.08]'
                    }`}
                  >
                    {mode === 'NO_SIGNAL' ? 'NO SIG' : mode}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Village Cards List */}
          <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-0.5">
            {filteredVillages.length === 0 ? (
              <div className="p-8 text-center font-mono text-[11px] text-[#73736E]">
                NO CORRESPONDING SECTORS LOCATED.
              </div>
            ) : (
              filteredVillages.map((village, idx) => {
                const isSelected = selectedVillage?.id === village.id;
                const isHovered = hoveredVillage?.id === village.id;
                const score = village.priority_score ?? 0;
                const rankStr = `#${padZero(village.priority_rank ?? idx + 1)}`;
                const isCrit = score >= 90;

                return (
                  <div
                    key={village.id}
                    onClick={() => {
                      onSelectVillage(village);
                      setActiveTab('NAVIGATION');
                    }}
                    onMouseEnter={() => onHoverVillage?.(village)}
                    onMouseLeave={() => onHoverVillage?.(null)}
                    className={`p-2.5 px-3 rounded-[2px] transition cursor-pointer border flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-[#18181D] border-white/[0.45] shadow-md'
                        : isHovered
                          ? 'bg-white/[0.04] border-white/[0.25]'
                          : 'bg-[#0A0A0C] border-white/[0.08] hover:border-white/[0.2] hover:bg-white/[0.02]'
                    }`}
                  >
                    {/* Top Row: Rank & Priority Score */}
                    <div className="flex items-center justify-between text-[11.5px] leading-tight">
                      <span className={`px-2 py-0.5 rounded-[2px] font-mono font-bold tracking-wider ${
                        isCrit 
                          ? 'bg-red-950/80 border border-[#EF4444]/60 text-[#EF4444]' 
                          : 'bg-[#18181D] border border-white/[0.2] text-[#F4F4F0]'
                      }`}>
                        {rankStr} // SCORE {Math.round(score)}
                      </span>
                      <span className="text-[11.5px] text-[#9E9E98] font-mono">
                        POP {village.population.toLocaleString()} • ELEV {village.elevation_m}M
                      </span>
                    </div>

                    {/* Middle Row: Village Name */}
                    <div className="flex items-center justify-between">
                      <span className="font-display text-[14px] font-bold text-[#F4F4F0] tracking-wide uppercase">
                        {village.name}
                      </span>
                      <span className="font-mono text-[10px] text-[#9E9E98] flex items-center gap-1 hover:text-[#F4F4F0]">
                        <span>4 MODES</span>
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>

                    {/* Bottom Row: Status pill + clean dispatch line */}
                    <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-white/[0.08] text-[#9E9E98]">
                      <div className="flex items-center gap-1 font-mono">
                        {village.silent_distress ? (
                          <span className="bg-red-950 text-[#EF4444] border border-[#EF4444] px-2 py-0.5 rounded-[2px] text-[9.5px] font-bold tracking-wider animate-pulse">
                            NO SIGNAL // SILENT
                          </span>
                        ) : village.is_isolated ? (
                          <span className="bg-red-950/80 text-[#EF4444] border border-red-700/60 px-2 py-0.5 rounded-[2px] text-[9.5px] font-bold tracking-wider">
                            ISOLATED
                          </span>
                        ) : (
                          <span className="bg-emerald-950/80 text-[#22C55E] border border-emerald-700/60 px-2 py-0.5 rounded-[2px] text-[9.5px] font-bold tracking-wider">
                            CLEAR
                          </span>
                        )}
                      </div>

                      <span className="truncate text-right text-[11px] font-mono text-[#9E9E98]">
                        HUB: {village.nearest_relief_center_name.split(' ')[0]} → {village.optimal_dispatch_mode?.toUpperCase()} ({village.distance_to_relief_km} KM)
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* TAB 2: MULTI-MODAL RESCUE NAVIGATION MATRIX (4 MODES)                     */
        /* ========================================================================= */
        <div className="flex-1 flex flex-col gap-2 min-h-0 overflow-y-auto pr-0.5">
          
          {/* Target Settlement Header Card */}
          <div className="bg-[#18181D] border border-white/[0.18] rounded-[2px] p-2.5 flex flex-col gap-1.5 shrink-0">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-[#9E9E98] tracking-widest font-bold">
                TARGET RESCUE SECTOR
              </span>
              <button
                onClick={() => setActiveTab('SECTORS')}
                className="text-[10px] font-mono text-[#9E9E98] hover:text-[#F4F4F0] flex items-center gap-1 font-bold underline"
              >
                <ChevronLeft className="w-3 h-3" />
                <span>ALL SECTORS</span>
              </button>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="font-display text-[15px] font-bold text-[#F4F4F0] tracking-wide uppercase">
                {targetName}
              </span>
              <span className="font-mono text-[11px] text-[#F59E0B] font-bold">
                SCORE {selectedVillage?.priority_score ?? scenario.top_target_village.priority_score}
              </span>
            </div>

            <div className="flex items-center justify-between font-mono text-[11px] text-[#9E9E98] pt-1 border-t border-white/[0.08]">
              <span className="text-[#F4F4F0]">
                GPS: {targetLat.toFixed(4)}°N, {targetLon.toFixed(4)}°E
              </span>
              <span>
                POP: {(selectedVillage?.population ?? scenario.top_target_village.pop).toLocaleString()} • ELEV {selectedVillage?.elevation_m ?? 140}M
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between px-0.5 pt-0.5">
            <span className="font-mono text-[10px] text-[#9E9E98] tracking-widest font-bold uppercase">
              MULTI-MODAL RESCUE CORRIDORS
            </span>
            <span className="font-mono text-[9.5px] text-[#22C55E] font-bold">
              4 PATHWAYS MONITORED
            </span>
          </div>

          {/* ----------------------------------------------------------------------- */}
          {/* MODE 01: ROADWAY CORRIDOR ([ROAD])                                      */}
          {/* ----------------------------------------------------------------------- */}
          <div
            onClick={() => onSelectRescueMode?.('ROAD')}
            className={`p-3 rounded-[2px] transition cursor-pointer border flex flex-col gap-2 ${
              selectedRescueMode === 'ROAD'
                ? 'bg-[#18181D] border-[#F4F4F0] shadow-[0_0_12px_rgba(244,244,240,0.15)] ring-1 ring-white/30'
                : 'bg-[#0A0A0C] border-white/[0.1] hover:border-white/[0.25] hover:bg-[#121215]'
            }`}
          >
            {/* Header: Icon, Mode Title, Status Badge */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-[2px] bg-[#18181D] border border-white/[0.2] flex items-center justify-center text-[#F4F4F0]">
                  <Truck className="w-3 h-3 text-[#F4F4F0]" />
                </div>
                <span className="font-mono text-[11px] font-bold text-[#F4F4F0] tracking-wider">
                  MODE 01 // ROADWAY CORRIDOR
                </span>
              </div>
              <span className={`px-2 py-0.5 rounded-[2px] font-mono text-[9.5px] font-bold tracking-wider border ${roadBadgeColor}`}>
                {roadStatusBadge}
              </span>
            </div>

            {/* Highway Name & Segment */}
            <div className="font-display text-[12.5px] font-bold text-[#F4F4F0] tracking-wide">
              {corridors.road.name}
            </div>

            {/* Exact GPS Coordinates */}
            <div className="bg-[#121215] border border-white/[0.08] p-2 rounded-[2px] flex flex-col gap-1 font-mono text-[10.5px]">
              <div className="text-[#9E9E98] flex items-center justify-between">
                <span>START: {corridors.road.start_hub}</span>
                <span className="text-[#F4F4F0] font-bold">
                  {corridors.road.start_coords[0].toFixed(4)}°N, {corridors.road.start_coords[1].toFixed(4)}°E
                </span>
              </div>
              <div className="text-[#9E9E98] flex items-center justify-between pt-0.5 border-t border-white/[0.06]">
                <span>DEST: {targetName}</span>
                <span className="text-[#F4F4F0] font-bold">
                  {targetLat.toFixed(4)}°N, {targetLon.toFixed(4)}°E
                </span>
              </div>
            </div>

            {/* Telemetry Metrics */}
            <div className="flex items-center justify-between font-mono text-[10px] text-[#9E9E98]">
              <span>DISTANCE: <strong className="text-[#F4F4F0]">{roadDistKm} KM</strong></span>
              <span>SUBMERSION: <strong className={isRoadBlocked ? 'text-[#EF4444]' : 'text-[#F59E0B]'}>+{corridors.road.submersion_depth_m}M</strong></span>
              <span className="text-[#9E9E98] flex items-center gap-0.5 font-bold">
                <span>[ LOCATE ON MAP ]</span>
                <Compass className="w-2.5 h-2.5" />
              </span>
            </div>
          </div>

          {/* ----------------------------------------------------------------------- */}
          {/* MODE 02: RAILWAY CORRIDOR ([RAIL])                                      */}
          {/* ----------------------------------------------------------------------- */}
          <div
            onClick={() => onSelectRescueMode?.('RAIL')}
            className={`p-3 rounded-[2px] transition cursor-pointer border flex flex-col gap-2 ${
              selectedRescueMode === 'RAIL'
                ? 'bg-[#18181D] border-[#F4F4F0] shadow-[0_0_12px_rgba(244,244,240,0.15)] ring-1 ring-white/30'
                : 'bg-[#0A0A0C] border-white/[0.1] hover:border-white/[0.25] hover:bg-[#121215]'
            }`}
          >
            {/* Header: Icon, Mode Title, Status Badge */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-[2px] bg-[#18181D] border border-white/[0.2] flex items-center justify-center text-[#F4F4F0]">
                  <Train className="w-3 h-3 text-[#F4F4F0]" />
                </div>
                <span className="font-mono text-[11px] font-bold text-[#F4F4F0] tracking-wider">
                  MODE 02 // RAILWAY CORRIDOR
                </span>
              </div>
              <span className={`px-2 py-0.5 rounded-[2px] font-mono text-[9.5px] font-bold tracking-wider border ${railBadgeColor}`}>
                {railStatusBadge}
              </span>
            </div>

            {/* Rail Line Name */}
            <div className="font-display text-[12.5px] font-bold text-[#F4F4F0] tracking-wide">
              {corridors.rail.name}
            </div>

            {/* Exact GPS Coordinates */}
            <div className="bg-[#121215] border border-white/[0.08] p-2 rounded-[2px] flex flex-col gap-1 font-mono text-[10.5px]">
              <div className="text-[#9E9E98] flex items-center justify-between">
                <span>STATION: {corridors.rail.station_name}</span>
                <span className="text-[#F4F4F0] font-bold">
                  {corridors.rail.start_coords[0].toFixed(4)}°N, {corridors.rail.start_coords[1].toFixed(4)}°E
                </span>
              </div>
              <div className="text-[#9E9E98] flex items-center justify-between pt-0.5 border-t border-white/[0.06]">
                <span>BRIDGE: {corridors.rail.bridge_name}</span>
                <span className="text-[#F59E0B] font-bold">
                  {corridors.rail.bridge_coords[0].toFixed(4)}°N, {corridors.rail.bridge_coords[1].toFixed(4)}°E
                </span>
              </div>
            </div>

            {/* Telemetry Metrics */}
            <div className="flex items-center justify-between font-mono text-[10px] text-[#9E9E98]">
              <span>DISTANCE: <strong className="text-[#F4F4F0]">{corridors.rail.distance_km} KM</strong></span>
              <span>DAMAGE: <strong className={isRailBlocked ? 'text-[#EF4444]' : 'text-[#F59E0B]'}>{corridors.rail.track_damage_m}M WASHOUT</strong></span>
              <span className="text-[#9E9E98] flex items-center gap-0.5 font-bold">
                <span>[ LOCATE ON MAP ]</span>
                <Compass className="w-2.5 h-2.5" />
              </span>
            </div>
          </div>

          {/* ----------------------------------------------------------------------- */}
          {/* MODE 03: WATERWAY / NDRF BOAT CORRIDOR ([BOAT])                         */}
          {/* ----------------------------------------------------------------------- */}
          <div
            onClick={() => onSelectRescueMode?.('BOAT')}
            className={`p-3 rounded-[2px] transition cursor-pointer border flex flex-col gap-2 ${
              selectedRescueMode === 'BOAT'
                ? 'bg-[#18181D] border-[#2DD4BF] shadow-[0_0_12px_rgba(45,212,191,0.25)] ring-1 ring-[#2DD4BF]/40'
                : 'bg-[#0A0A0C] border-white/[0.1] hover:border-white/[0.25] hover:bg-[#121215]'
            }`}
          >
            {/* Header: Icon, Mode Title, Status Badge */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-[2px] bg-[#18181D] border border-[#2DD4BF]/40 flex items-center justify-center text-[#2DD4BF]">
                  <Waves className="w-3 h-3 text-[#2DD4BF]" />
                </div>
                <span className="font-mono text-[11px] font-bold text-[#F4F4F0] tracking-wider">
                  MODE 03 // WATERWAY / BOAT
                </span>
              </div>
              <span className={`px-2 py-0.5 rounded-[2px] font-mono text-[9.5px] font-bold tracking-wider border ${boatBadgeColor}`}>
                {boatStatusBadge}
              </span>
            </div>

            {/* Flotilla Unit Name */}
            <div className="font-display text-[12.5px] font-bold text-[#F4F4F0] tracking-wide">
              {corridors.boat.name}
            </div>

            {/* Exact GPS Coordinates */}
            <div className="bg-[#121215] border border-white/[0.08] p-2 rounded-[2px] flex flex-col gap-1 font-mono text-[10.5px]">
              <div className="text-[#9E9E98] flex items-center justify-between">
                <span>DOCK: {corridors.boat.dock_name}</span>
                <span className="text-[#2DD4BF] font-bold">
                  {corridors.boat.dock_coords[0].toFixed(4)}°N, {corridors.boat.dock_coords[1].toFixed(4)}°E
                </span>
              </div>
              <div className="text-[#9E9E98] flex items-center justify-between pt-0.5 border-t border-white/[0.06]">
                <span>DROP: {corridors.boat.dropoff_name}</span>
                <span className="text-[#F4F4F0] font-bold">
                  {corridors.boat.dropoff_coords[0].toFixed(4)}°N, {corridors.boat.dropoff_coords[1].toFixed(4)}°E
                </span>
              </div>
            </div>

            {/* Telemetry Metrics */}
            <div className="flex items-center justify-between font-mono text-[10px] text-[#9E9E98]">
              <span>WATER DIST: <strong className="text-[#F4F4F0]">{boatDistKm} KM</strong></span>
              <span>DRAFT DEPTH: <strong className="text-[#2DD4BF]">{corridors.boat.draft_depth_m}M</strong></span>
              <span className="text-[#2DD4BF] flex items-center gap-0.5 font-bold">
                <span>[ LOCATE ON MAP ]</span>
                <Compass className="w-2.5 h-2.5" />
              </span>
            </div>
          </div>

          {/* ----------------------------------------------------------------------- */}
          {/* MODE 04: AIRWAY / HELIPAD LANDING ZONE ([AIR / HLZ])                    */}
          {/* ----------------------------------------------------------------------- */}
          <div
            onClick={() => onSelectRescueMode?.('AIR')}
            className={`p-3 rounded-[2px] transition cursor-pointer border flex flex-col gap-2 ${
              selectedRescueMode === 'AIR'
                ? 'bg-[#18181D] border-[#22C55E] shadow-[0_0_12px_rgba(34,197,94,0.25)] ring-1 ring-[#22C55E]/40'
                : 'bg-[#0A0A0C] border-white/[0.1] hover:border-white/[0.25] hover:bg-[#121215]'
            }`}
          >
            {/* Header: Icon, Mode Title, Status Badge */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-[2px] bg-[#18181D] border border-[#22C55E]/40 flex items-center justify-center text-[#22C55E]">
                  <Plane className="w-3 h-3 text-[#22C55E]" />
                </div>
                <span className="font-mono text-[11px] font-bold text-[#F4F4F0] tracking-wider">
                  MODE 04 // AIRWAY / HLZ
                </span>
              </div>
              <span className={`px-2 py-0.5 rounded-[2px] font-mono text-[9.5px] font-bold tracking-wider border ${airBadgeColor}`}>
                {airStatusBadge}
              </span>
            </div>

            {/* Aviation Unit Name */}
            <div className="font-display text-[12.5px] font-bold text-[#F4F4F0] tracking-wide">
              {corridors.air.name}
            </div>

            {/* Exact GPS Coordinates */}
            <div className="bg-[#121215] border border-white/[0.08] p-2 rounded-[2px] flex flex-col gap-1 font-mono text-[10.5px]">
              <div className="text-[#9E9E98] flex items-center justify-between">
                <span>ORIGIN: {corridors.air.airbase_name}</span>
                <span className="text-[#F4F4F0] font-bold">
                  {corridors.air.airbase_coords[0].toFixed(4)}°N, {corridors.air.airbase_coords[1].toFixed(4)}°E
                </span>
              </div>
              <div className="text-[#9E9E98] flex items-center justify-between pt-0.5 border-t border-white/[0.06]">
                <span>DRY HLZ: {corridors.air.ridge_hlz_name}</span>
                <span className="text-[#22C55E] font-bold">
                  {corridors.air.ridge_hlz_coords[0].toFixed(4)}°N, {corridors.air.ridge_hlz_coords[1].toFixed(4)}°E
                </span>
              </div>
            </div>

            {/* Telemetry Metrics */}
            <div className="flex items-center justify-between font-mono text-[10px] text-[#9E9E98]">
              <span>AIR DIST: <strong className="text-[#F4F4F0]">{corridors.air.distance_km} KM</strong></span>
              <span>CLEARANCE: <strong className="text-[#22C55E]">+{corridors.air.elevation_clearance_m}M CLEAR</strong></span>
              <span className="text-[#22C55E] flex items-center gap-0.5 font-bold">
                <span>[ LOCATE ON MAP ]</span>
                <Compass className="w-2.5 h-2.5" />
              </span>
            </div>
          </div>

        </div>
      )}

      {/* 4. Bottom SITREP Export Button */}
      {onOpenSitrepModal && (
        <button
          onClick={onOpenSitrepModal}
          className="w-full py-2 bg-[#18181D] hover:bg-[#22222A] border border-white/[0.14] hover:border-white/[0.3] text-[#F4F4F0] rounded-[2px] font-mono text-[11.5px] font-bold tracking-wider transition flex items-center justify-center gap-2 shrink-0 shadow-sm mt-auto"
        >
          <FileText className="w-3.5 h-3.5 text-[#F4F4F0]" />
          <span>[ EXPORT NDRF SITREP BRIEF ]</span>
        </button>
      )}

    </aside>
  );
};
