import React from 'react';
import { unlockSpeechAudio } from '../services/speechEngine';
import { 
  ScenarioId, 
  TimelineState, 
  SimulationStep, 
  SimulationScenarioMeta 
} from '../types';
import { 
  ShieldAlert, 
  RotateCcw, 
  Satellite,
  Play,
  Pause,
  X,
  Clock,
  Radio,
  Volume2,
  VolumeX
} from 'lucide-react';
import { getScenarioChapters, CHAPTERS_DATA } from '../services/useSpeechDrivenSimulation';

interface TopMissionHeaderProps {
  currentScenario: ScenarioId;
  onScenarioChange: (id: ScenarioId) => void;
  timelineState: TimelineState;
  onTimelineToggle: (state: TimelineState) => void;
  simulationStep: SimulationStep;
  onStepChange: (step: SimulationStep) => void;
  scenarioMeta?: SimulationScenarioMeta;
  onReset: () => void;
  isLoading: boolean;

  // Simulation Engine Controls
  isSimulating: boolean;
  isPaused: boolean;
  simTimeSec: number;
  currentAct?: 1 | 2 | 3 | 4;
  currentChapterIndex?: number;
  onStartSimulation: () => void;
  onPauseToggle: () => void;
  onExitSimulation: () => void;

  // Caption Voiceover Talkback Controls
  isVoiceEnabled?: boolean;
  onToggleVoice?: () => void;
}

const SCENARIO_TABS: { id: ScenarioId; title: string; subtitle: string }[] = [
  {
    id: 'teesta',
    title: '01 TEESTA',
    subtitle: 'Teesta GLOF Flash Flood (North Bengal / Sikkim — Oct 2023)'
  },
  {
    id: 'brahmaputra',
    title: '02 BRAHMAPUTRA',
    subtitle: 'Brahmaputra Valley Floods (Assam / Majuli — July 2024)'
  },
  {
    id: 'kerala',
    title: '03 PERIYAR',
    subtitle: 'Kerala Monsoon & Dam Floods (Ernakulam / Periyar — Aug 2018)'
  },
  {
    id: 'koshi',
    title: '04 KOSHI',
    subtitle: 'Koshi Embankment Breach (North Bihar — Aug 2008)'
  }
];

export const TopMissionHeader: React.FC<TopMissionHeaderProps> = ({
  currentScenario,
  onScenarioChange,
  timelineState,
  onTimelineToggle,
  simulationStep,
  onStepChange,
  scenarioMeta,
  onReset,
  isLoading,
  isSimulating,
  isPaused,
  simTimeSec,
  currentAct = 1,
  currentChapterIndex = 0,
  onStartSimulation,
  onPauseToggle,
  onExitSimulation,
  isVoiceEnabled = true,
  onToggleVoice
}) => {
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const sec = Math.floor(simTimeSec);
  const scenarioChapters = getScenarioChapters(currentScenario);
  const totalSec = scenarioChapters.reduce((sum, ch) => sum + ch.estimatedSec, 0);
  const totalM = Math.floor(totalSec / 60);
  const totalS = Math.floor(totalSec % 60);
  const clockString = `${pad(Math.floor(sec / 60))}:${pad(sec % 60)} / ${pad(totalM)}:${pad(totalS)}`;
  const activeChapter = scenarioChapters[currentChapterIndex] || scenarioChapters[0];

  return (
    <header
      id="top-header"
      style={{ height: '48px', flexShrink: 0 }}
      className="h-[48px] bg-[#090A0D] border-b border-white/[0.12] px-2.5 flex items-center justify-between select-none z-30 shrink-0 font-mono whitespace-nowrap gap-2 w-full max-w-full box-border overflow-hidden"
    >
      
      {/* 1. Left: Official crisp geometric emblem + VARSHA // NDMA · NDRF TACTICAL GRID */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-5 h-5 rounded-[2px] bg-[#111318] border border-white/[0.25] flex items-center justify-center shadow-sm">
          <div className="w-2 h-2 rounded-[1px] bg-[#F5F5F2]" />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-display text-[13px] font-bold tracking-wide text-[#F5F5F2]">
            VARSHA <span className="text-[#9E9E98] font-normal">//</span> NDMA · NDRF GRID
          </span>
          <div className="bg-[#111318] border border-emerald-500/40 px-1.5 py-0.5 rounded-[2px] hidden xl:flex items-center gap-1 text-[9.5px] text-[#22C55E] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] calm-pulse" />
            <span>SAT-LINK</span>
          </div>
        </div>
      </div>

      {/* 2. Center: Clean 4-Operation Selector Pills */}
      {isSimulating ? (
        <div className="flex items-center gap-2 shrink-0">
          {/* Active Chapter Pill */}
          <div className="bg-[#111318] border border-white/[0.2] px-2.5 py-1 rounded-[2px] flex items-center gap-1.5 text-[#F5F5F2] font-mono font-bold text-[11px] tracking-wider shadow-sm shrink-0 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] calm-pulse" />
            <span>CH 0{activeChapter.number} // {activeChapter.tag}</span>
          </div>

          {/* Pause Status Indicator */}
          {isPaused && (
            <div className="bg-[#1A160F] border border-[#F59E0B] text-[#F59E0B] px-2.5 py-1 rounded-[2px] font-mono text-[11px] font-bold tracking-wider animate-pulse flex items-center gap-1.5 shadow-[0_0_12px_rgba(245,158,11,0.25)] shrink-0 whitespace-nowrap">
              <Pause className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>SIMULATION PAUSED</span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center bg-[#111318] p-0.5 rounded-[3px] border border-white/[0.12] gap-1 shrink-0">
          {SCENARIO_TABS.map((tab) => {
            const isActive = currentScenario === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  unlockSpeechAudio();
                  onScenarioChange(tab.id);
                }}
                title={tab.subtitle}
                className={`px-2 py-1 font-mono text-[11px] uppercase tracking-wider rounded-[2px] transition shrink-0 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F5F5F2] text-[#090A0D] font-bold shadow-sm'
                    : 'text-[#9E9E98] hover:text-[#F5F5F2] hover:bg-white/[0.04]'
                }`}
              >
                {tab.title}
              </button>
            );
          })}
        </div>
      )}

      {/* 3. Right: Command Mode vs Simulation Mode Controls */}
      <div className="flex items-center gap-1.5 shrink-0 pr-1">
        {isSimulating ? (
          /* Simulation Mode Controls */
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Live Clock Display */}
            <div className="bg-[#111318] border border-white/[0.16] px-2 py-1 rounded-[2px] flex items-center gap-1.5 text-[#F5F5F2] font-mono text-[11px] font-bold tracking-widest tabular-nums shrink-0 whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 text-[#9E9E98]" />
              <span>{clockString}</span>
            </div>

            {/* Voice Talkback Toggle Button */}
            {onToggleVoice && (
              <button
                onClick={onToggleVoice}
                title={isVoiceEnabled ? "Mute synchronized Hindi neural voiceover" : "Enable synchronized Hindi neural voiceover"}
                className={`px-2 py-1 rounded-[2px] border font-mono text-[11px] font-bold tracking-wider transition flex items-center gap-1 shrink-0 whitespace-nowrap ${
                  isVoiceEnabled
                    ? 'bg-[#18181D] border-emerald-500/50 text-[#22C55E]'
                    : 'bg-[#111318] border-white/[0.1] text-[#73736E] hover:text-[#9E9E98]'
                }`}
              >
                {isVoiceEnabled ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#22C55E]" />
                    <span>SWARA</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-[#73736E]" />
                    <span>MUTED</span>
                  </>
                )}
              </button>
            )}

            {/* Pause / Resume Button */}
            <button
              onClick={() => {
                if (isPaused) unlockSpeechAudio();
                onPauseToggle();
              }}
              className={`px-2 py-1 rounded-[2px] border font-mono text-[11px] font-bold tracking-wider transition flex items-center gap-1 shrink-0 whitespace-nowrap ${
                isPaused
                  ? 'bg-[#121A15] border-[#22C55E] text-[#22C55E] shadow-[0_0_10px_rgba(34,197,94,0.25)]'
                  : 'bg-[#1A160F] border-[#F59E0B] text-[#F59E0B]'
              }`}
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-[#22C55E] text-[#22C55E]" />
                  <span>RESUME</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  <span>PAUSE</span>
                </>
              )}
            </button>

            {/* Exit Simulation Button */}
            <button
              onClick={onExitSimulation}
              className="px-2 py-1 bg-[#111318] hover:bg-red-950/80 border border-white/[0.12] hover:border-red-500/70 text-[#9E9E98] hover:text-[#EF4444] rounded-[2px] font-mono text-[11px] font-bold tracking-wider transition flex items-center gap-1 shrink-0 whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5 text-[#EF4444]" />
              <span>EXIT</span>
            </button>
          </div>
        ) : (
          /* Command Mode Controls */
          <div className="flex items-center gap-1.5 shrink-0">
            {/* PRE-CRISIS vs POST-CRISIS toggle */}
            <div className="flex items-center bg-[#111318] p-0.5 rounded-[3px] border border-white/[0.12] shrink-0">
              <button
                onClick={() => onTimelineToggle('BEFORE')}
                className={`px-2 py-1 font-mono text-[11px] tracking-wider rounded-[2px] transition shrink-0 whitespace-nowrap ${
                  timelineState === 'BEFORE'
                    ? 'bg-[#18181D] text-[#F5F5F2] border border-white/[0.35] font-bold'
                    : 'text-[#9E9E98] hover:text-[#F5F5F2]'
                }`}
              >
                PRE-CRISIS
              </button>
              <button
                onClick={() => onTimelineToggle('AFTER')}
                className={`px-2 py-1 font-mono text-[11px] tracking-wider rounded-[2px] transition flex items-center gap-1 shrink-0 whitespace-nowrap ${
                  timelineState === 'AFTER'
                    ? 'bg-red-950/90 text-[#EF4444] border border-[#EF4444] font-bold shadow-[0_0_10px_rgba(239,68,68,0.3)]'
                    : 'text-[#9E9E98] hover:text-[#F5F5F2]'
                }`}
              >
                <ShieldAlert className="w-3 h-3 text-[#EF4444]" />
                <span>POST-CRISIS</span>
              </button>
            </div>

            {/* Voice Talkback Toggle Button */}
            {onToggleVoice && (
              <button
                onClick={onToggleVoice}
                title={isVoiceEnabled ? "Mute synchronized Hindi neural voiceover" : "Enable synchronized Hindi neural voiceover"}
                className={`px-2 py-1 rounded-[2px] border font-mono text-[11px] font-bold tracking-wider transition flex items-center gap-1 shrink-0 whitespace-nowrap ${
                  isVoiceEnabled
                    ? 'bg-[#18181D] border-emerald-500/50 text-[#22C55E]'
                    : 'bg-[#111318] border-white/[0.1] text-[#73736E] hover:text-[#9E9E98]'
                }`}
              >
                {isVoiceEnabled ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-[#22C55E]" />
                    <span>SWARA</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-[#73736E]" />
                    <span>MUTED</span>
                  </>
                )}
              </button>
            )}

            {/* Primary Action Button: ▶ RUN SIMULATION (Emerald) */}
            <button
              onClick={() => {
                unlockSpeechAudio();
                onStartSimulation();
              }}
              className="px-2.5 py-1 bg-[#22C55E] hover:bg-[#16A34A] text-[#090A0D] font-mono font-bold rounded-[2px] text-[11px] tracking-wider transition flex items-center gap-1.5 shadow-[0_0_14px_rgba(34,197,94,0.35)] border border-[#22C55E] shrink-0 whitespace-nowrap hover:scale-[1.02]"
            >
              <Play className="w-3.5 h-3.5 fill-[#090A0D] text-[#090A0D]" />
              <span>RUN SIMULATION</span>
            </button>

            {/* Telemetry Refresh */}
            <button
              onClick={onReset}
              title="Resync Telemetry"
              className="p-1 bg-[#111318] hover:bg-white/[0.05] text-[#9E9E98] hover:text-[#F5F5F2] rounded-[2px] border border-white/[0.12] transition shrink-0"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#F5F5F2]' : ''}`} />
            </button>
          </div>
        )}
      </div>

    </header>
  );
};
