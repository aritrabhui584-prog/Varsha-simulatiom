import React from 'react';
import { 
  ScenarioId, 
  TimelineState, 
  SimulationStep, 
  SimulationScenarioMeta 
} from '../types';
import { 
  ShieldAlert, 
  Radio, 
  Clock, 
  Activity, 
  RotateCcw, 
  Layers,
  ChevronDown
} from 'lucide-react';

interface TopCommandBarProps {
  currentScenario: ScenarioId;
  onScenarioChange: (id: ScenarioId) => void;
  timelineState: TimelineState;
  onTimelineToggle: (state: TimelineState) => void;
  simulationStep: SimulationStep;
  onStepChange: (step: SimulationStep) => void;
  scenarioMeta?: SimulationScenarioMeta;
  onReset: () => void;
  isLoading: boolean;
}

const SCENARIOS: { id: ScenarioId; title: string; subtitle: string }[] = [
  {
    id: 'teesta',
    title: '1. Teesta Flash Flood (North Bengal / Sikkim)',
    subtitle: 'Steep valley + bridge washouts + sudden telecom blackout'
  },
  {
    id: 'brahmaputra',
    title: '2. Brahmaputra Plain Flood (Assam / Majuli)',
    subtitle: 'Braided river island encirclement + embankment breaches'
  },
  {
    id: 'kerala',
    title: '3. Kerala Dam-Release Flood (Ernakulam / Wayanad)',
    subtitle: 'Backwater surge + landslide roadblocks + hub rerouting'
  },
  {
    id: 'koshi',
    title: '4. Koshi Embankment Breach (North Bihar)',
    subtitle: 'Wide alluvial plain inundation + massive rural isolation'
  }
];

export const TopCommandBar: React.FC<TopCommandBarProps> = ({
  currentScenario,
  onScenarioChange,
  timelineState,
  onTimelineToggle,
  simulationStep,
  onStepChange,
  scenarioMeta,
  onReset,
  isLoading
}) => {
  const activeScenarioObj = SCENARIOS.find(s => s.id === currentScenario) || SCENARIOS[0];

  return (
    <header className="h-14 bg-[#0B1120] border-b border-gray-800 px-3 flex items-center justify-between select-none z-30 shrink-0">
      {/* Tactical Logo & Status */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-live-blink" />
          <span className="font-mono font-bold tracking-wider text-sm text-gray-100 flex items-center gap-1.5">
            <span className="text-amber-400">VARSHA</span>
            <span className="text-gray-500">//</span>
            <span className="text-white text-xs bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">COMMAND</span>
          </span>
        </div>
      </div>

      {/* Scenario Selector & Subtitle */}
      <div className="flex items-center gap-2 max-w-xl mx-2">
        <div className="relative">
          <select
            value={currentScenario}
            onChange={(e) => onScenarioChange(e.target.value as ScenarioId)}
            className="appearance-none bg-[#111827] border border-cyan-800/80 hover:border-cyan-500 text-cyan-300 font-mono text-xs font-semibold py-1.5 pl-3 pr-8 rounded cursor-pointer transition focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            {SCENARIOS.map((sc) => (
              <option key={sc.id} value={sc.id} className="bg-[#111827] text-gray-100 py-1">
                {sc.title}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-cyan-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="hidden xl:flex items-center text-[11px] font-mono text-gray-400 truncate border-l border-gray-800 pl-2">
          <span className="truncate">{activeScenarioObj.subtitle}</span>
        </div>
      </div>

      {/* Timeline State & Live Scrubber Controls */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Timeline State Toggle */}
        <div className="flex items-center bg-[#111827] p-0.5 rounded border border-gray-800">
          <button
            onClick={() => onTimelineToggle('BEFORE')}
            className={`px-2.5 py-1 text-xs font-mono font-bold rounded transition flex items-center gap-1.5 ${
              timelineState === 'BEFORE'
                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/60 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <span>BEFORE FLOOD</span>
          </button>
          <button
            onClick={() => onTimelineToggle('AFTER')}
            className={`px-2.5 py-1 text-xs font-mono font-bold rounded transition flex items-center gap-1.5 ${
              timelineState === 'AFTER'
                ? 'bg-red-950/80 text-red-300 border border-red-500/80 shadow-[0_0_12px_rgba(239,68,68,0.4)] animate-pulse'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
            <span>AFTER FLOOD — EMERGENCY</span>
          </button>
        </div>

        {/* Live Simulation Step Scrubber */}
        <div className="flex items-center bg-[#111827] p-0.5 rounded border border-gray-800">
          <span className="text-[10px] font-mono text-gray-500 px-2 flex items-center gap-1">
            <Clock className="w-3 h-3 text-cyan-400" />
            <span>SCRUB:</span>
          </span>
          {(['t0', 't6', 't18'] as SimulationStep[]).map((step) => {
            const labels: Record<SimulationStep, string> = {
              t0: 'T+0h Baseline',
              t6: 'T+6h Surge',
              t18: 'T+18h Peak Isolation'
            };
            const isActive = simulationStep === step && timelineState === 'AFTER';
            return (
              <button
                key={step}
                onClick={() => {
                  if (timelineState !== 'AFTER') onTimelineToggle('AFTER');
                  onStepChange(step);
                }}
                className={`px-2 py-1 text-[11px] font-mono rounded transition ${
                  isActive
                    ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-500/70'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {labels[step]}
              </button>
            );
          })}
        </div>

        {/* Reset / Reload */}
        <button
          onClick={onReset}
          title="Reload simulation telemetry"
          className="p-1.5 bg-[#111827] hover:bg-gray-800 text-gray-400 hover:text-white rounded border border-gray-800 transition"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
        </button>
      </div>
    </header>
  );
};
