import React, { useMemo } from 'react';
import { SimulationMathState } from '../services/simulationMath';
import { unlockSpeechAudio } from '../services/speechEngine';
import { IndianScenarioDataset } from '../services/indianFloodScenarios';
import { getScenarioChapters, CHAPTERS_DATA, SimulationChapter, Chapter4Phase } from '../services/useSpeechDrivenSimulation';
import {
  Activity,
  AlertTriangle,
  Clock,
  Navigation,
  Radio,
  ShieldAlert,
  Truck,
  Train,
  Plane,
  Waves
} from 'lucide-react';

interface BottomSimulationDockProps {
  mathState: SimulationMathState;
  scenario: IndianScenarioDataset;
  simTimeSec: number;
  currentChapterIndex?: number;
  chapterProgress?: number;
  chapter4Phase?: Chapter4Phase;
  roadCountdownSec?: number;
  roadDepthM?: number;
  isPaused?: boolean;
  onSeekChapter?: (chapterIndex: number) => void;
  onSeek?: (seconds: number) => void;
}

export const BottomSimulationDock: React.FC<BottomSimulationDockProps> = ({
  mathState,
  scenario,
  simTimeSec,
  currentChapterIndex = 0,
  chapterProgress = 0,
  chapter4Phase = 'SPEAKING_WARNING',
  roadCountdownSec = 5,
  roadDepthM = 0.4,
  isPaused = false,
  onSeekChapter,
  onSeek
}) => {
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const currentSec = Math.floor(simTimeSec);
  const currentMs = Math.floor((simTimeSec % 1) * 10);

  const scenarioChapters = useMemo(() => getScenarioChapters(scenario.id), [scenario.id]);
  const totalSec = useMemo(() => scenarioChapters.reduce((sum, ch) => sum + ch.estimatedSec, 0), [scenarioChapters]);
  const totalM = Math.floor(totalSec / 60);
  const totalS = Math.floor(totalSec % 60);

  const roadCorridor = mathState.corridors.road;
  const railCorridor = mathState.corridors.rail;
  const airCorridor = mathState.corridors.air;

  // Chapter 04 Synchronized Road Blockage Logic
  const isRoadBlocked = currentChapterIndex > 3 || (currentChapterIndex === 3 && chapter4Phase === 'ROAD_SEVERED');
  const isRoadCounting = currentChapterIndex === 3 && chapter4Phase === 'COUNTDOWN_ACTIVE';
  const isRoadStandby = currentChapterIndex === 3 && chapter4Phase === 'SPEAKING_WARNING';

  // D_rescue color interpolation
  const dScore = mathState.d_rescue_score;
  const dColor = dScore < 40 ? 'text-[#22C55E]' : dScore < 75 ? 'text-[#F59E0B]' : 'text-[#EF4444]';
  const dBarColor = dScore < 40 ? 'bg-[#22C55E]' : dScore < 75 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]';

  const handleChapterClick = (idx: number) => {
    unlockSpeechAudio();
    if (onSeekChapter) {
      onSeekChapter(idx);
    } else if (onSeek) {
      let accum = 0;
      for (let i = 0; i < idx; i++) {
        accum += (scenarioChapters[i]?.estimatedSec || 16.5);
      }
      onSeek(accum);
    }
  };

  return (
    <footer
      id="bottom-telemetry-dock"
      style={{
        height: '84px',
        flexShrink: 0,
        position: 'relative',
        zIndex: 60,
        background: 'rgba(11, 13, 18, 0.92)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderTop: '1px solid rgba(245, 245, 242, 0.18)',
        padding: '6px 14px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box'
      }}
      className="font-mono select-none"
    >

      {/* Master Timeline Hairline Scrubber Track (00:00 -> 02:36 / 156.0s) */}
      <div 
        className="absolute top-0 left-0 right-0 h-[2.5px] bg-white/[0.08] cursor-pointer group"
        onClick={(e) => {
          if (onSeek) {
            const rect = e.currentTarget.getBoundingClientRect();
            const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            onSeek(frac * totalSec);
          }
        }}
        title="Click to seek anywhere across 00:00 / 02:36 Master Timeline"
      >
        <div 
          className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 transition-all duration-75 group-hover:h-[4px]"
          style={{ width: `${Math.min(100, (simTimeSec / Math.max(1, totalSec)) * 100)}%` }}
        />
      </div>

      {/* Row 1 (26px height): Master Judge Timeline clock (00:00 / 02:36), active scenario title, and 6 clickable chapter jump pills */}
      <div 
        style={{ height: '26px' }} 
        className="flex items-center justify-between gap-3 text-[11px] font-mono whitespace-nowrap overflow-hidden"
      >
        {/* Left: Master Judge Timeline Clock & Active Scenario Title */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 text-[#F5F5F2] font-bold">
            <Clock className="w-3.5 h-3.5 text-[#22C55E]" />
            <span className="text-[#9E9E98] tracking-wider text-[10.5px]">JUDGE TIMELINE:</span>
            <span className="text-[#F5F5F2] tracking-widest text-[11px] tabular-nums font-black">
              {pad(Math.floor(currentSec / 60))}:{pad(currentSec % 60)} / {pad(totalM)}:{pad(totalS)}
            </span>
            {isPaused && (
              <span className="px-1.5 py-0.2 bg-amber-500/20 border border-amber-500/40 text-[#F59E0B] text-[9px] font-bold rounded-[2px] ml-1">
                PAUSED
              </span>
            )}
          </div>
          <span className="text-white/20">|</span>
          <span className="text-[#9E9E98] tracking-wide text-[10.5px] font-bold uppercase truncate max-w-[220px] 2xl:max-w-none">
            {scenario.title.toUpperCase()}
          </span>
        </div>

        {/* Right: 6 Clickable Chapter Jump Pills (CH 01 -> CH 06) on the single crisp 11px line */}
        <div className="flex items-center gap-1.5 shrink-0">
          {scenarioChapters.map((ch, idx) => {
            const isCurrent = currentChapterIndex === idx;
            const isCompleted = currentChapterIndex > idx;
            const fillWidth = isCurrent ? chapterProgress * 100 : isCompleted ? 100 : 0;

            return (
              <button
                key={ch.number}
                onClick={() => handleChapterClick(idx)}
                className={`relative h-[22px] px-2 rounded-[3px] overflow-hidden border transition-all text-left flex items-center justify-center cursor-pointer ${
                  isCurrent
                    ? 'border-emerald-400/80 bg-emerald-950/40 shadow-[0_0_8px_rgba(34,197,94,0.3)]'
                    : isCompleted
                      ? 'border-white/20 bg-white/[0.04] hover:border-white/40'
                      : 'border-white/10 bg-[#090A0D]/80 hover:border-white/30'
                }`}
                title={`Jump to Chapter 0${ch.number}: ${ch.tag} (${ch.title})`}
              >
                {/* Progress Fill bar */}
                <div
                  className={`absolute left-0 top-0 bottom-0 transition-all ${
                    isCurrent
                      ? 'bg-emerald-500/25'
                      : isCompleted
                        ? 'bg-white/[0.08]'
                        : 'bg-transparent'
                  }`}
                  style={{ width: `${fillWidth}%` }}
                />

                {/* Text Label */}
                <span className={`relative z-10 text-[10.5px] tracking-wider font-mono font-bold whitespace-nowrap ${
                  isCurrent ? 'text-[#22C55E]' : isCompleted ? 'text-[#F5F5F2]' : 'text-[#9E9E98]'
                }`}>
                  CH 0{ch.number}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2 (42px height): Clean horizontal flex bar with align-items: center; justify-content: space-between; gap: 12px; */}
      <div 
        style={{
          height: '42px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          overflow: 'hidden'
        }}
        className="font-mono"
      >

        {/* 1. Hydrological Surge H(t): Crisp 13px bold monospace readout (+6.10M) */}
        <div className="flex items-center gap-2 bg-[#090A0D]/90 border border-white/[0.12] rounded-[4px] px-2.5 h-[34px] shrink-0">
          <div className="flex items-center gap-1.5">
            <Waves className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
            <span className="text-[10px] text-[#9E9E98] tracking-wider uppercase font-bold whitespace-nowrap">
              H(t) SURGE:
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 pl-1.5 border-l border-white/10 shrink-0">
            <span className="text-[13px] font-bold text-[#2DD4BF] tabular-nums whitespace-nowrap font-mono leading-none">
              +{mathState.h_current_m.toFixed(2)}M
            </span>
            <span className={`text-[9.5px] font-bold tracking-wider leading-none whitespace-nowrap ${
              mathState.h_current_m >= scenario.hydrology.h_danger_m ? 'text-[#EF4444]' : 'text-[#22C55E]'
            }`}>
              {mathState.h_current_m >= scenario.hydrology.h_danger_m ? 'DANGER PEAK' : `${mathState.surge_percentage}% SURGE`}
            </span>
          </div>
        </div>

        {/* 2. Triage Difficulty (D_res / P_score): Crisp 12px formula + 94/100 score badge with line-height: 1.2 (zero vertical clipping) */}
        <div className="flex items-center gap-2.5 bg-[#090A0D]/90 border border-white/[0.12] rounded-[4px] px-2.5 h-[34px] shrink-0">
          <div className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
            <div className="flex flex-col text-[12px] font-mono font-bold leading-[1.2] whitespace-nowrap">
              <span className="text-[#9E9E98] text-[9.5px]">TRIAGE DIFFICULTY:</span>
              <span className="text-[#F5F5F2] text-[11px]">D_res = 25·N + 15·(H/H_d) + 20·B</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 pl-2 border-l border-white/10 shrink-0">
            <span className={`text-[12px] font-bold tabular-nums leading-[1.2] px-2 py-0.5 rounded-[3px] border ${
              dScore < 40
                ? 'text-[#22C55E] bg-emerald-950/50 border-[#22C55E]/40'
                : dScore < 75
                  ? 'text-[#F59E0B] bg-amber-950/50 border-[#F59E0B]/40'
                  : 'text-[#EF4444] bg-red-950/50 border-[#EF4444]/40'
            }`}>
              {mathState.d_rescue_score}/100
            </span>
            <span className="text-[10px] text-[#9E9E98] font-bold whitespace-nowrap hidden lg:inline">
              P#1: 98/100
            </span>
          </div>
        </div>

        {/* 3. 4 Multi-Modal Status Pills: Compact single-line pills (ROAD: BLOCKED, RAIL: WASHOUT, BOAT: ACTIVE, AIRWAY: LOCKED) rendered in crisp 11px IBM Plex Mono (white-space: nowrap) so every single letter is 100% visible above the bottom edge */}
        <div className="flex items-center gap-1.5 shrink-0 overflow-x-auto">
          {/* ROAD Pill */}
          {(() => {
            const roadStatus = isRoadBlocked 
              ? 'ROAD: BLOCKED' 
              : isRoadCounting 
                ? `ROAD: 0${roadCountdownSec}s` 
                : 'ROAD: STANDBY';
            const roadClass = isRoadBlocked
              ? 'text-[#EF4444] bg-red-950/40 border-[#EF4444]/60'
              : isRoadCounting
                ? 'text-[#F59E0B] bg-amber-950/40 border-[#F59E0B]/60'
                : 'text-[#22C55E] bg-emerald-950/40 border-[#22C55E]/60';
            return (
              <div className={`h-[30px] px-2 rounded-[4px] border flex items-center gap-1.5 text-[11px] font-bold font-mono whitespace-nowrap ${roadClass}`}>
                <Truck className="w-3.5 h-3.5 shrink-0" />
                <span>{roadStatus}</span>
              </div>
            );
          })()}

          {/* RAIL Pill */}
          {(() => {
            const isRailBlockedInDock = (currentChapterIndex === 5 && chapterProgress >= 0.38) || currentChapterIndex > 5;
            const railStatus = isRailBlockedInDock 
              ? 'RAIL: WASHOUT' 
              : currentChapterIndex >= 4 
                ? 'RAIL: ACTIVE' 
                : 'RAIL: STANDBY';
            const railClass = isRailBlockedInDock
              ? 'text-[#EF4444] bg-red-950/40 border-[#EF4444]/60'
              : currentChapterIndex >= 4
                ? 'text-[#F59E0B] bg-amber-950/40 border-[#F59E0B]/60'
                : 'text-[#9E9E98] bg-white/[0.03] border-white/10';
            return (
              <div className={`h-[30px] px-2 rounded-[4px] border flex items-center gap-1.5 text-[11px] font-bold font-mono whitespace-nowrap ${railClass}`}>
                <Train className="w-3.5 h-3.5 shrink-0" />
                <span>{railStatus}</span>
              </div>
            );
          })()}

          {/* BOAT Pill */}
          {(() => {
            const isBoatDockedInDock = currentChapterIndex === 5 && chapterProgress >= 0.70;
            const boatStatus = isBoatDockedInDock 
              ? 'BOAT: DOCKED' 
              : currentChapterIndex === 5 
                ? 'BOAT: ACTIVE' 
                : currentChapterIndex >= 4 
                  ? 'BOAT: BYPASS' 
                  : 'BOAT: DOCK';
            const boatClass = currentChapterIndex === 5
              ? 'text-[#22C55E] bg-emerald-950/40 border-[#22C55E]/60'
              : currentChapterIndex >= 4
                ? 'text-[#10B981] bg-teal-950/40 border-[#10B981]/50'
                : 'text-[#2DD4BF] bg-cyan-950/30 border-[#2DD4BF]/40';
            return (
              <div className={`h-[30px] px-2 rounded-[4px] border flex items-center gap-1.5 text-[11px] font-bold font-mono whitespace-nowrap ${boatClass}`}>
                <Waves className="w-3.5 h-3.5 shrink-0" />
                <span>{boatStatus}</span>
              </div>
            );
          })()}

          {/* AIRWAY Pill */}
          {(() => {
            const isAirLandedInDock = currentChapterIndex === 5 && chapterProgress >= 0.70;
            const airStatus = isAirLandedInDock 
              ? 'AIRWAY: TOUCHDOWN' 
              : currentChapterIndex === 5 
                ? 'AIRWAY: LOCKED' 
                : airCorridor.is_active 
                  ? 'AIRWAY: ACTIVE' 
                  : 'AIRWAY: HLZ';
            const airClass = airCorridor.is_active || currentChapterIndex === 5
              ? 'text-[#22C55E] bg-emerald-950/40 border-[#22C55E]/60'
              : 'text-[#9E9E98] bg-white/[0.03] border-white/10';
            return (
              <div className={`h-[30px] px-2 rounded-[4px] border flex items-center gap-1.5 text-[11px] font-bold font-mono whitespace-nowrap ${airClass}`}>
                <Plane className="w-3.5 h-3.5 shrink-0" />
                <span>{airStatus}</span>
              </div>
            );
          })()}
        </div>

      </div>

    </footer>
  );
};

export const JudgeTimelineDock = BottomSimulationDock;
