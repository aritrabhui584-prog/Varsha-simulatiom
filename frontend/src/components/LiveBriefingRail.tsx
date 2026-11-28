import React, { useMemo } from 'react';
import { SimulationMathState } from '../services/simulationMath';
import { IndianScenarioDataset } from '../services/indianFloodScenarios';
import { RescueMode } from '../types';
import { getScenarioChapters, CHAPTERS_DATA, SimulationChapter, Chapter4Phase } from '../services/useSpeechDrivenSimulation';
import { 
  Radio, 
  Activity, 
  Clock, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Pause, 
  Layers, 
  Navigation,
  FileText,
  Truck,
  Train,
  Waves,
  Plane,
  Compass
} from 'lucide-react';
import { getPriorityRescueQueue } from '../services/priorityRescueData';

interface LiveBriefingRailProps {
  simTimeSec: number;
  isPaused: boolean;
  isSpeaking?: boolean;
  mathState: SimulationMathState;
  scenario: IndianScenarioDataset;
  currentChapterIndex?: number;
  chapterProgress?: number;
  chapter4Phase?: Chapter4Phase;
  roadCountdownSec?: number;
  roadDepthM?: number;
  activeChapter?: SimulationChapter;
  activeChapterBeat?: number;
  activeChapterPhrases?: string[];
  onOpenSitrepModal?: () => void;
  selectedRescueMode?: RescueMode | null;
  onSelectRescueMode?: (mode: RescueMode) => void;
  selectedPriorityRank?: number | null;
  onSelectPriorityRank?: (rank: number) => void;
}

interface AuditEvent {
  chapterIndex: number;
  timestamp: string;
  type: 'INFO' | 'WARN' | 'DANGER' | 'SUCCESS';
  label: string;
  detail: string;
}

export const LiveBriefingRail: React.FC<LiveBriefingRailProps> = ({
  simTimeSec,
  isPaused,
  isSpeaking = false,
  mathState,
  scenario,
  currentChapterIndex = 0,
  chapterProgress = 0,
  chapter4Phase = 'SPEAKING_WARNING',
  roadCountdownSec = 5,
  roadDepthM = 0.4,
  activeChapter: activeChapterProp,
  activeChapterBeat = 1,
  activeChapterPhrases,
  onOpenSitrepModal,
  selectedRescueMode,
  onSelectRescueMode,
  selectedPriorityRank,
  onSelectPriorityRank
}) => {
  const currentSec = Math.floor(simTimeSec);
  const currentMs = Math.floor((simTimeSec % 1) * 10);
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  // Scenario-specific Ranked Priority Rescue Queue
  const priorityQueue = useMemo(() => {
    return getPriorityRescueQueue(scenario.id);
  }, [scenario.id]);

  const autoPriorityRank = useMemo(() => {
    if (currentChapterIndex === 2) {
      if (activeChapterBeat === 1) return 1;
      if (activeChapterBeat === 2) return 2;
      if (activeChapterBeat === 3) return 3;
      if (activeChapterBeat === 4) {
        if (chapterProgress < 0.66) return 1;
        if (chapterProgress < 0.77) return 2;
        if (chapterProgress < 0.88) return 3;
        return 4;
      }
    }
    return Math.min(4, Math.max(1, activeChapterBeat || 1));
  }, [currentChapterIndex, activeChapterBeat, chapterProgress]);

  const effectivePriorityRank = selectedPriorityRank ?? autoPriorityRank;

  // Find active chapter based on scenario, preferring activeChapterProp with live dynamic text
  const scenarioChapters = useMemo(() => getScenarioChapters(scenario.id), [scenario.id]);
  const activeChapter = activeChapterProp || scenarioChapters[currentChapterIndex] || scenarioChapters[0];

  // Exact 0% -> 100% completion progress of active chapter
  const progressPct = Math.round(chapterProgress * 100);

  // Segmented phrases for phrase-level voiceover synchronization
  const phrasesToRender = useMemo(() => {
    if (activeChapterPhrases && activeChapterPhrases.length > 0) {
      return activeChapterPhrases;
    }
    if (activeChapter.enPhrases && activeChapter.enPhrases.length > 0) {
      return activeChapter.enPhrases;
    }
    return [activeChapter.enText];
  }, [activeChapterPhrases, activeChapter]);

  // Master Audit Log events aligned with 6-chapter choreography and scenario data
  const auditLog: AuditEvent[] = useMemo(() => {
    return [
      {
        chapterIndex: 0,
        timestamp: 'CH 01',
        type: 'INFO',
        label: 'PRE-FLOOD BASELINE (SENTINEL-2)',
        detail: `Sentinel-2 confirms normal ${scenario.hydrology.river} width, open ${scenario.multi_modal_corridors.road.code}, active rail, and 100% power.`
      },
      {
        chapterIndex: 1,
        timestamp: 'CH 02',
        type: 'DANGER',
        label: 'AFTER FLOOD IMPACT // SCANNER WIPE',
        detail: `${scenario.hazard_type} causes +${scenario.hydrology.delta_h_max_m}m surge, submerging bridges and cutting off ${scenario.epicenter_name}.`
      },
      {
        chapterIndex: 2,
        timestamp: 'CH 03',
        type: 'WARN',
        label: 'NIGHT BLACKOUT & SILENT DISTRESS',
        detail: `NASA VIIRS & Telecom blackout verify zero signal. VARSHA overrides 112 queue to rank ${scenario.top_target_village.name} Priority #1.`
      },
      {
        chapterIndex: 3,
        timestamp: 'CH 04',
        type: 'DANGER',
        label: '5-SECOND ROADWAY CLOSURE (0.8M EXCEEDED)',
        detail: `${scenario.multi_modal_corridors.road.name} water depth rises past 0.8m truck clearance limit—ground convoy access severed.`
      },
      {
        chapterIndex: 4,
        timestamp: 'CH 05',
        type: 'WARN',
        label: 'MULTI-MODAL ALTERNATE CORRIDORS',
        detail: `VARSHA maps surviving ${scenario.multi_modal_corridors.rail.name}, ${scenario.multi_modal_corridors.boat.name}, and ${scenario.multi_modal_corridors.air.name}.`
      },
      {
        chapterIndex: 5,
        timestamp: 'CH 06',
        type: 'SUCCESS',
        label: 'MISSION COMPLETE — SHELTER CORRIDOR LOCKED',
        detail: `Road & Rail severed. Evacuation completed via Waterway & Airway into ${scenario.multi_modal_corridors.air.ridge_hlz_name} (+340m Safe Zone).`
      }
    ];
  }, [scenario]);

  // Filter audit log events up to current chapter
  const visibleEvents = useMemo(() => {
    return auditLog.filter(e => currentChapterIndex >= e.chapterIndex);
  }, [auditLog, currentChapterIndex]);

  return (
    <div className="w-full max-w-[370px] h-full bg-[#111318] flex flex-col justify-between p-3 gap-2 select-none text-[#F5F5F2] font-sans overflow-hidden">
      
      {/* 1. Header: Operational Phase Badge & Live State */}
      <div className="flex flex-col gap-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-[1px] bg-[#22C55E] calm-pulse" />
            <span className="font-mono text-[11px] font-bold tracking-widest text-[#9E9E98] uppercase">
              LIVE MISSION BRIEFING
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-[12px] font-bold text-[#F5F5F2]">
            <Clock className="w-3.5 h-3.5 text-[#9E9E98]" />
            <span className="tabular-nums">
              {pad(Math.floor(currentSec / 60))}:{pad(currentSec % 60)}.{currentMs}
            </span>
          </div>
        </div>

        {/* Phase Header Badge with Top Progress Bar */}
        <div className="bg-[#18181D] border border-white/[0.14] rounded-[2px] p-2.5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex flex-col flex-1 pr-2">
              <span className="font-mono text-[9.5px] text-[#9E9E98] tracking-widest font-bold">OPERATIONAL CHAPTER</span>
              <span className="font-display text-[12px] font-bold text-[#F5F5F2] tracking-wide mt-0.5 leading-[1.25] whitespace-normal">
                {activeChapter.title}
              </span>
            </div>
            <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded-[2px] bg-white/[0.08] text-[#F5F5F2] border border-white/[0.12] shrink-0 self-start">
              {activeChapter.tag}
            </span>
          </div>

          {/* Progress Bar Tracking Current Chapter Completion */}
          <div className="beat-progress-track w-full">
            <div 
              className="beat-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Chapter 04 Roadway Countdown Alert Banner */}
      {currentChapterIndex === 3 && (
        <div className={`shrink-0 p-2.5 rounded-[2px] border font-mono text-[10.5px] flex flex-col gap-1 transition shadow-md ${
          chapter4Phase === 'ROAD_SEVERED'
            ? 'bg-[#1F1212] border-[#EF4444] text-[#EF4444]'
            : chapter4Phase === 'COUNTDOWN_ACTIVE'
              ? 'bg-[#1E1912] border-[#F59E0B] text-[#F59E0B]'
              : 'bg-[#121A15] border-[#22C55E] text-[#22C55E]'
        }`}>
          <div className="flex items-center justify-between font-bold">
            <span className="flex items-center gap-1.5 tracking-wide">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>
                {chapter4Phase === 'ROAD_SEVERED'
                  ? '✕ ROADWAY SEVERED — CANNOT RESCUE'
                  : chapter4Phase === 'COUNTDOWN_ACTIVE'
                    ? '⏱ 5-SECOND SUBMERSION COUNTDOWN'
                    : '⚠ SAFE PASSAGE WINDOW OPEN'}
              </span>
            </span>
            <span className="text-[12px] tabular-nums font-bold">
              {chapter4Phase === 'ROAD_SEVERED'
                ? 'BLOCKED'
                : chapter4Phase === 'COUNTDOWN_ACTIVE'
                  ? `0${roadCountdownSec}s`
                  : 'STANDBY'}
            </span>
          </div>
          <div className="text-[10px] font-sans text-[#F5F5F2] leading-tight">
            {chapter4Phase === 'ROAD_SEVERED'
              ? `Roadway submerged (${roadDepthM.toFixed(1)}m depth). Ground clearance limit exceeded. Diverting to alternate multi-modal grid.`
              : chapter4Phase === 'COUNTDOWN_ACTIVE'
                ? `Teesta surge rising past 0.8m vehicle clearance limit (Depth: ${roadDepthM.toFixed(1)}m). Ground convoy window closing.`
                : `Highway corridor open. Teesta surge rising. Standby for critical 5-second countdown clock.`}
          </div>
        </div>
      )}

      {/* 2B. Chapter 05 & 06 Multi-Modal Coordinate Inspector Stack */}
      {currentChapterIndex >= 4 && (
        <div className="shrink-0 flex flex-col gap-1.5 bg-[#090A0D] border border-white/[0.1] rounded-[2px] p-2 font-mono text-[10px]">
          <div className="flex items-center justify-between text-[#9E9E98] text-[9.5px] font-bold tracking-wider">
            <span>MULTI-MODAL RESCUE VECTORS (GPS LOCKED)</span>
            <span className="text-[#22C55E]">VERIFIED</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {/* Mode 1: Road */}
            <button
              onClick={() => onSelectRescueMode?.('ROAD')}
              className={`p-1.5 rounded-[2px] border text-left flex flex-col gap-0.5 transition ${
                selectedRescueMode === 'ROAD'
                  ? 'bg-[#18181D] border-[#F5F5F2]'
                  : 'bg-[#111318] border-white/[0.08] hover:border-white/[0.25]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[#F5F5F2] font-bold flex items-center gap-1">
                  <Truck className="w-2.5 h-2.5 shrink-0" />
                  <span className="truncate">[ROAD] {scenario.multi_modal_corridors.road.code}</span>
                </span>
                <span className="text-[#EF4444] font-bold text-[9px] shrink-0">SUBMERGED</span>
              </div>
              <span className="text-[#9E9E98] truncate text-[9px]">
                {scenario.multi_modal_corridors.road.code} // SUBMERGED
              </span>
            </button>

            {/* Mode 2: Rail */}
            {(() => {
              const isRailBlocked = currentChapterIndex === 5 && chapterProgress >= 0.38;
              return (
                <button
                  onClick={() => onSelectRescueMode?.('RAIL')}
                  className={`p-1.5 rounded-[2px] border text-left flex flex-col gap-0.5 transition ${
                    selectedRescueMode === 'RAIL'
                      ? 'bg-[#18181D] border-[#F59E0B]'
                      : 'bg-[#111318] border-white/[0.08] hover:border-white/[0.25]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[#F59E0B] font-bold flex items-center gap-1">
                      <Train className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">[RAIL] {scenario.multi_modal_corridors.rail.code}</span>
                    </span>
                    <span className={`text-[9px] font-bold shrink-0 ${isRailBlocked ? 'text-[#EF4444]' : 'text-[#F59E0B]'}`}>
                      {isRailBlocked ? 'WASHOUT' : 'ACTIVE'}
                    </span>
                  </div>
                  <span className="text-[#9E9E98] truncate text-[9px]">
                    {isRailBlocked
                      ? 'NFR RAIL // WASHOUT'
                      : `VIADUCT: ${scenario.multi_modal_corridors.rail.bridge_coords[0].toFixed(2)}°N`}
                  </span>
                </button>
              );
            })()}

            {/* Mode 3: Boat */}
            {(() => {
              const isBoatDocked = currentChapterIndex === 5 && chapterProgress >= 0.70;
              return (
                <button
                  onClick={() => onSelectRescueMode?.('BOAT')}
                  className={`p-1.5 rounded-[2px] border text-left flex flex-col gap-0.5 transition ${
                    selectedRescueMode === 'BOAT'
                      ? 'bg-[#18181D] border-[#10B981]'
                      : 'bg-[#111318] border-white/[0.08] hover:border-white/[0.25]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[#10B981] font-bold flex items-center gap-1">
                      <Waves className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">[BOAT] NDRF</span>
                    </span>
                    <span className={`text-[9px] font-bold shrink-0 ${isBoatDocked ? 'text-[#22C55E]' : 'text-[#10B981]'}`}>
                      {isBoatDocked ? 'DOCKED' : 'BYPASS'}
                    </span>
                  </div>
                  <span className="text-[#9E9E98] truncate text-[9px]">
                    {isBoatDocked
                      ? 'NDRF BOAT // DOCKED'
                      : `DRAFT ${scenario.multi_modal_corridors.boat.draft_depth_m}M // DOCK`}
                  </span>
                </button>
              );
            })()}

            {/* Mode 4: Air */}
            {(() => {
              const isAirLanded = currentChapterIndex === 5 && chapterProgress >= 0.70;
              return (
                <button
                  onClick={() => onSelectRescueMode?.('AIR')}
                  className={`p-1.5 rounded-[2px] border text-left flex flex-col gap-0.5 transition ${
                    selectedRescueMode === 'AIR'
                      ? 'bg-[#18181D] border-[#22C55E]'
                      : 'bg-[#111318] border-white/[0.08] hover:border-white/[0.25]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[#22C55E] font-bold flex items-center gap-1">
                      <Plane className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">[AIR / HLZ]</span>
                    </span>
                    <span className="text-[#22C55E] font-bold text-[9px] shrink-0">
                      {isAirLanded ? 'TOUCHDOWN' : 'LOCKED'}
                    </span>
                  </div>
                  <span className="text-[#9E9E98] truncate text-[9px]">
                    {isAirLanded
                      ? 'MI-17V5 // HLZ LOCKED'
                      : `RIDGE HLZ: +${scenario.multi_modal_corridors.air.elevation_clearance_m}M`}
                  </span>
                </button>
              );
            })()}
          </div>
        </div>
      )}

      {/* Chapter 06 Stamped Mission Accomplished Audit Card in Briefing Rail */}
      {currentChapterIndex === 5 && (activeChapterBeat >= 4 || chapterProgress >= 0.70) && (
        <div className="shrink-0 bg-[#121A15] border border-[#22C55E]/60 rounded-[2px] p-2.5 flex flex-col gap-1.5 shadow-[0_0_15px_rgba(34,197,94,0.15)] animate-fade-in font-mono text-[10px]">
          <div className="flex items-center justify-between border-b border-[#22C55E]/30 pb-1.5">
            <span className="font-bold text-[#22C55E] flex items-center gap-1.5 tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] calm-pulse" />
              NDMA · NDRF MISSION COMPLETE
            </span>
            <span className="bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/40 px-1.5 py-0.5 rounded-[2px] font-bold text-[9px]">
              VERIFIED
            </span>
          </div>
          <div className="flex flex-col gap-1 text-[9.5px]">
            <div className="flex items-center justify-between">
              <span className="text-[#9E9E98]">AIRWAYS (MI-17V5):</span>
              <span className="text-[#22C55E] font-bold">TOUCHDOWN // HLZ LOCKED</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#9E9E98]">WATERWAYS (BOAT):</span>
              <span className="text-[#22C55E] font-bold">DOCKED // EVAC COMPLETE</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#9E9E98]">ROAD & RAIL:</span>
              <span className="text-[#EF4444] font-bold">BLOCKED // DIVERTED</span>
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.08] pt-1">
              <span className="text-[#9E9E98]">TARGET SHELTER:</span>
              <span className="text-[#F5F5F2] font-bold truncate max-w-[170px]">{scenario.multi_modal_corridors.air.ridge_hlz_name}</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Synchronized Live Caption Box with Sequential Phrase-Level Highlighting */}
      <div className="shrink-0 bg-[#18181D] border-l-2 border-l-[#22C55E] border-y border-r border-white/[0.12] rounded-r-[2px] p-3 flex flex-col gap-1.5 relative shadow-sm">
        <div className="flex items-center justify-between font-mono text-[9.5px] text-[#9E9E98] tracking-wider font-bold">
          <span className="flex items-center gap-1.5">
            <Radio className="w-3 h-3 text-[#22C55E]" />
            <span>SYNCHRONIZED BRIEFING CAPTION:</span>
            {isSpeaking && (
              <span className="inline-flex items-center gap-1 ml-1 px-1.5 py-0.5 bg-[#22C55E]/15 border border-[#22C55E]/30 rounded-[2px] text-[#22C55E] text-[8.5px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] calm-pulse" />
                <span>SWARA (HI)</span>
              </span>
            )}
          </span>
          {isPaused && (
            <span className="text-[#F59E0B] font-bold flex items-center gap-1">
              <Pause className="w-2.5 h-2.5" />
              <span>PAUSED</span>
            </span>
          )}
        </div>

        <div 
          key={activeChapter.number}
          className="animate-caption-slide-fade font-sans text-[13px] leading-[1.6] text-[#F5F5F2] font-medium tracking-normal select-text flex flex-col gap-1.5 mt-1"
        >
          {phrasesToRender.map((phrase, idx) => {
            const isCurrent = (activeChapterBeat || 1) === (idx + 1);
            return (
              <p 
                key={idx}
                className={`transition-all duration-300 rounded px-1.5 py-1 ${
                  isCurrent
                    ? 'text-[#22C55E] bg-[#22C55E]/10 border-l-2 border-[#22C55E] font-bold shadow-[0_0_10px_rgba(34,197,94,0.18)]'
                    : 'text-[#D4D4D0] opacity-75'
                }`}
              >
                {phrase}
              </p>
            );
          })}
        </div>
      </div>

      {/* 3B. Ranked Priority Rescue List (PRIORITY RESCUE QUEUE - TOP 4) */}
      <div className="shrink-0 bg-[#090A0D] border border-white/[0.12] rounded-[2px] p-2 flex flex-col gap-1.5 shadow-sm">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-1">
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#F5F5F2] tracking-wider uppercase">
            <ShieldAlert className="w-3 h-3 text-[#EF4444]" />
            <span>PRIORITY RESCUE QUEUE (TOP 4)</span>
          </div>
          <span className="font-mono text-[8.5px] text-[#9E9E98] tracking-widest uppercase">
            TRIAGE: 0.40·D + 0.35·ISO + 0.25·SIL
          </span>
        </div>

        <div className="max-h-[155px] overflow-y-auto pr-1 flex flex-col gap-1 font-mono text-[9.5px]">
          {priorityQueue.map((item) => {
            const isActive = (currentChapterIndex === 2 || selectedPriorityRank !== null) && effectivePriorityRank === item.rank;
            const rankColor = item.rank <= 2 ? '#EF4444' : item.rank === 3 ? '#F59E0B' : '#22C55E';
            return (
              <div
                key={item.rank}
                onClick={() => onSelectPriorityRank?.(item.rank)}
                className={`p-1.5 rounded-[2px] border transition cursor-pointer flex flex-col gap-0.5 ${
                  isActive
                    ? 'bg-[#18181D] border-white/[0.3] shadow-[0_0_12px_rgba(239,68,68,0.25)]'
                    : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05]'
                }`}
                style={{
                  borderLeftWidth: '3px',
                  borderLeftColor: rankColor
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold">
                    <span
                      className="px-1 py-0.2 rounded-[1px] text-[8.5px] font-black"
                      style={{
                        backgroundColor: `${rankColor}20`,
                        color: rankColor,
                        border: `1px solid ${rankColor}50`
                      }}
                    >
                      #{item.rank}
                    </span>
                    <span className="text-[#F5F5F2] font-black tracking-wide truncate max-w-[170px]">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="font-black tabular-nums text-[10px]"
                      style={{ color: rankColor }}
                    >
                      {item.score}/100
                    </span>
                    {isActive && (
                      <span
                        className="w-1.5 h-1.5 rounded-full calm-pulse shrink-0"
                        style={{ backgroundColor: rankColor }}
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[8.5px] text-[#9E9E98] leading-tight">
                  <span className="truncate max-w-[190px]" style={{ color: item.isSilentDistress ? '#EF4444' : '#9E9E98' }}>
                    {item.statusTag}
                  </span>
                  <span className="truncate text-[#D4D4D0]">
                    {item.impactDetail}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[8px] text-[#9E9E98] border-t border-white/[0.05] pt-0.5 mt-0.5">
                  <span className="truncate max-w-[160px] text-[#71717A]">
                    {item.assignedMode}
                  </span>
                  <span
                    className="font-bold uppercase tracking-wider"
                    style={{
                      color: item.modeCategory === 'AIRWAYS' ? '#4ADE80' : item.modeCategory === 'WATERWAYS' ? '#06B6D4' : '#22C55E'
                    }}
                  >
                    {item.modeCategory}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Live Event Log Feed: Scrollable audit trail that populates as chapters advance */}
      <div className="flex-1 flex flex-col min-h-0 bg-[#090A0D] border border-white/[0.1] rounded-[2px] p-2.5 overflow-hidden">
        <div className="flex items-center justify-between pb-1.5 border-b border-white/[0.08] shrink-0 mb-1">
          <span className="font-mono text-[10px] font-bold text-[#9E9E98] tracking-widest uppercase flex items-center gap-1.5">
            <Activity className="w-3 h-3 text-[#9E9E98]" />
            <span>TELEMETRY EVENT AUDIT LOG</span>
          </span>
          <span className="font-mono text-[9.5px] text-[#9E9E98] font-bold">
            {visibleEvents.length} / {auditLog.length} CHAPTERS
          </span>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-1.5 font-mono text-[10.5px]">
          {visibleEvents.map((evt, idx) => {
            const isLatest = idx === visibleEvents.length - 1;
            return (
              <div 
                key={idx}
                className={`p-1.5 rounded-[2px] border transition flex flex-col gap-0.5 ${
                  isLatest 
                    ? 'bg-[#18181D] border-white/[0.22] shadow-sm' 
                    : 'bg-white/[0.02] border-white/[0.06] text-[#9E9E98]'
                }`}
              >
                <div className="flex items-center justify-between text-[9.5px]">
                  <div className="flex items-center gap-1.5 font-bold">
                    <span className="text-[#9E9E98]">[{evt.timestamp}]</span>
                    <span className={
                      evt.type === 'DANGER' ? 'text-[#EF4444]' :
                      evt.type === 'WARN' ? 'text-[#F59E0B]' :
                      evt.type === 'SUCCESS' ? 'text-[#22C55E]' :
                      'text-[#F5F5F2]'
                    }>
                      {evt.label}
                    </span>
                  </div>
                  {isLatest && <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] calm-pulse shrink-0" />}
                </div>
                <span className="text-[10px] font-sans leading-tight text-[#9E9E98]">
                  {evt.detail}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Bottom Action: NDRF SITREP Generation Shortcut */}
      {onOpenSitrepModal && (
        <button
          onClick={onOpenSitrepModal}
          className="w-full py-1.5 bg-[#18181D] hover:bg-[#202028] border border-white/[0.14] hover:border-white/[0.3] text-[#F5F5F2] rounded-[2px] font-mono text-[11px] font-bold tracking-wider transition flex items-center justify-center gap-2 shrink-0 shadow-sm"
        >
          <FileText className="w-3.5 h-3.5 text-[#22C55E]" />
          <span>EXPORT NDRF SITREP BRIEF</span>
        </button>
      )}

    </div>
  );
};
