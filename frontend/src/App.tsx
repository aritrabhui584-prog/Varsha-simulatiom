import React, { useState, useEffect, useCallback } from 'react';
import { 
  ScenarioId, 
  TimelineState, 
  SimulationStep, 
  SimulationState, 
  Village,
  RescueMode
} from './types';
import { apiService } from './services/api';
import { TopMissionHeader } from './components/TopMissionHeader';
import { TacticalMapGrid } from './components/TacticalMapGrid';
import { TriageDispatchDrawer } from './components/TriageDispatchDrawer';
import { BottomSimulationDock } from './components/BottomSimulationDock';
import { LiveBriefingRail } from './components/LiveBriefingRail';
import { NdrfSitrepModal } from './components/NdrfSitrepModal';
import { SimulationMath, SimulationMathState } from './services/simulationMath';
import { INDIAN_FLOOD_SCENARIOS, IndianScenarioDataset, preloadScenarioTiles } from './services/indianFloodScenarios';
import { useSpeechDrivenSimulation } from './services/useSpeechDrivenSimulation';
import { unlockSpeechAudio } from './services/speechEngine';
import { AlertCircle, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  // Scenario & Simulation Controls
  const [currentScenario, setCurrentScenario] = useState<ScenarioId>('teesta');
  const [timelineState, setTimelineState] = useState<TimelineState>('AFTER');
  const [simulationStep, setSimulationStep] = useState<SimulationStep>('t18');

  // Simulation State Payload from Backend
  const [simState, setSimState] = useState<SimulationState | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Selected & Hovered Village for Map Inspection & Route Highlighting
  const [selectedVillage, setSelectedVillage] = useState<Village | null>(null);
  const [hoveredVillage, setHoveredVillage] = useState<Village | null>(null);
  const [selectedRescueMode, setSelectedRescueMode] = useState<RescueMode | null>(null);
  const [selectedPriorityRank, setSelectedPriorityRank] = useState<number | null>(null);
  const [isSitrepOpen, setIsSitrepOpen] = useState<boolean>(false);

  // Speech-Gated Timeline Simulation Engine (Zero Audio Cuts, Speech-Gated Progression)
  const director = useSpeechDrivenSimulation({
    scenarioId: currentScenario
  });

  // Active Indian Scenario Dataset
  const indianScenario: IndianScenarioDataset = INDIAN_FLOOD_SCENARIOS[currentScenario] || INDIAN_FLOOD_SCENARIOS.teesta;

  // Pre-warm Tile Cache on Scenario Select (Zoom 10, 14, 15, 16)
  useEffect(() => {
    if (indianScenario?.epicenter_coords) {
      preloadScenarioTiles(indianScenario.epicenter_coords, [10, 14, 15, 16]);
    }
  }, [currentScenario, indianScenario]);

  // Evaluate Mathematical Formulas for the current chapter and second
  const mathState: SimulationMathState = SimulationMath.evaluateAtTime(
    director.simTimeSec, 
    {
      h_base_m: indianScenario.hydrology.h_base_m,
      delta_h_max_m: indianScenario.hydrology.delta_h_max_m,
      h_danger_m: indianScenario.hydrology.h_danger_m,
      k_rate: 0.045,
      road_name: indianScenario.multi_modal_corridors.road.name,
      rail_name: indianScenario.multi_modal_corridors.rail.name,
      air_name: indianScenario.multi_modal_corridors.air.name,
      hlz_name: indianScenario.multi_modal_corridors.air.hlz_name
    },
    director.currentChapterIndex
  );

  // Load Simulation State from Backend
  const loadSimulation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data: SimulationState = await apiService.getSimulationState(
        currentScenario,
        timelineState,
        simulationStep
      );
      setSimState(data);

      if (selectedVillage) {
        const updated = data.villages.find(v => v.id === selectedVillage.id);
        setSelectedVillage(updated || data.villages[0] || null);
      } else if (data.villages && data.villages.length > 0) {
        setSelectedVillage(data.villages[0]);
      }
    } catch (err: any) {
      console.error('Failed to load simulation state:', err);
      setError(err?.message || 'Failed to fetch flood intelligence telemetry from backend.');
    } finally {
      setLoading(false);
    }
  }, [currentScenario, timelineState, simulationStep]);

  useEffect(() => {
    loadSimulation();
  }, [loadSimulation]);

  // Handle Timeline State toggle
  const handleTimelineToggle = (newState: TimelineState) => {
    setTimelineState(newState);
    if (newState === 'BEFORE') {
      setSimulationStep('t0');
    } else {
      setSimulationStep('t18');
    }
  };

  // Handle Scenario change: cancel speech, reset simulation state to Ch 01, and let director restart cleanly
  const handleScenarioChange = (newScenario: ScenarioId) => {
    unlockSpeechAudio();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setCurrentScenario(newScenario);
    setSelectedVillage(null);
    setSelectedRescueMode(null);
    setSelectedPriorityRank(null);
    if (director.isSimulating) {
      setTimelineState('AFTER');
      setSimulationStep('t0');
    }
  };

  // Adjust backend step depending on simulation chapter
  useEffect(() => {
    if (director.isSimulating) {
      if (director.currentChapterIndex === 0) {
        if (simulationStep !== 't0') setSimulationStep('t0');
      } else if (director.currentChapterIndex === 1 || director.currentChapterIndex === 2) {
        if (simulationStep !== 't6') setSimulationStep('t6');
      } else {
        if (simulationStep !== 't18') setSimulationStep('t18');
      }
      if (timelineState !== 'AFTER') {
        setTimelineState('AFTER');
      }
    }
  }, [director.isSimulating, director.currentChapterIndex, simulationStep, timelineState]);

  return (
    <div 
      className="w-screen bg-[#090A0D] text-[#F5F5F2] font-sans select-none lunar-grid-bg"
      style={{
        height: '100dvh',
        maxHeight: '100dvh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* 1. Top Mission Control Header Bar (48px fixed height) */}
      <TopMissionHeader
        currentScenario={currentScenario}
        onScenarioChange={handleScenarioChange}
        timelineState={timelineState}
        onTimelineToggle={handleTimelineToggle}
        simulationStep={simulationStep}
        onStepChange={setSimulationStep}
        scenarioMeta={simState?.scenario}
        onReset={loadSimulation}
        isLoading={loading}
        isSimulating={director.isSimulating}
        isPaused={director.isPaused}
        simTimeSec={director.simTimeSec}
        currentAct={mathState.current_act}
        currentChapterIndex={director.currentChapterIndex}
        onStartSimulation={() => {
          director.startSimulation(0);
          setTimelineState('AFTER');
        }}
        onPauseToggle={director.togglePause}
        onExitSimulation={director.stopSimulation}
        isVoiceEnabled={director.isVoiceEnabled}
        onToggleVoice={director.toggleVoice}
      />

      {/* Error HUD Banner */}
      {error && (
        <div className="bg-red-950/90 border-b border-red-500/70 px-4 py-1.5 text-[11.5px] font-mono text-red-200 flex items-center justify-between shrink-0 z-40">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span>COMMUNICATION FAULT: {error}</span>
          </div>
          <button
            onClick={loadSimulation}
            className="px-2 py-0.5 bg-red-900 hover:bg-red-800 text-white rounded-[2px] font-bold text-[10px] transition flex items-center gap-1 font-mono"
          >
            <RefreshCw className="w-2.5 h-2.5" />
            <span>RESYNC</span>
          </button>
        </div>
      )}

      {/* 2. Middle Workspace (Map Stage + Right Briefing Rail / Triage Drawer) */}
      <div 
        className="w-full relative"
        style={{
          flex: '1 1 0%',
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: '1fr 370px',
          overflow: 'hidden'
        }}
      >
        {simState ? (
          director.isSimulating ? (
            /* Simulation Mode Viewport Grid: Left Stage (Maps) & Right Live Briefing Rail (370px) */
            <>
              {/* Left Stage (1fr width): Map Stage */}
              <main className="w-full h-full relative min-h-0 min-w-0 overflow-hidden">
                <TacticalMapGrid
                  key={currentScenario}
                  scenarioMeta={simState.scenario}
                  timelineState={timelineState}
                  simulationStep={simulationStep}
                  villages={simState.villages}
                  roads={simState.roads}
                  reliefCenters={simState.relief_centers}
                  sarPolygons={simState.sar_polygons}
                  cellTowers={simState.cell_towers}
                  brokenBridges={simState.broken_bridges}
                  selectedVillage={selectedVillage}
                  onSelectVillage={(v) => {
                    setSelectedVillage(v);
                  }}
                  hoveredVillage={hoveredVillage}
                  isSimulating={director.isSimulating}
                  isPaused={director.isPaused}
                  simTimeSec={director.simTimeSec}
                  mathState={mathState}
                  indianScenario={indianScenario}
                  currentChapterIndex={director.currentChapterIndex}
                  chapterProgress={director.chapterProgress}
                  chapter1Stop={director.chapter1Stop}
                  activeChapterBeat={director.activeChapterBeat}
                  activeBeatIndex={director.activeBeatIndex}
                  activeChapterPhrases={director.activeChapterPhrases}
                  activeCorridorHighlight={director.activeCorridorHighlight}
                  chapter4Phase={director.chapter4Phase}
                  roadCountdownSec={director.roadCountdownSec}
                  roadDepthM={director.roadDepthM}
                  revealedCorridors={director.revealedCorridors}
                  corridorDrawProgress={director.corridorDrawProgress}
                  selectedRescueMode={selectedRescueMode}
                  onSelectRescueMode={setSelectedRescueMode}
                  selectedPriorityRank={selectedPriorityRank}
                  onSelectPriorityRank={setSelectedPriorityRank}
                />
              </main>

              {/* Right Live Briefing & Synchronized Caption Panel (370px fixed width, non-overlapping) */}
              <aside className="w-[370px] h-full border-l border-white/[0.12] bg-[#111318] z-20 overflow-hidden">
                <LiveBriefingRail
                  simTimeSec={director.simTimeSec}
                  isPaused={director.isPaused}
                  isSpeaking={director.isSpeaking}
                  mathState={mathState}
                  scenario={indianScenario}
                  currentChapterIndex={director.currentChapterIndex}
                  chapterProgress={director.chapterProgress}
                  activeChapterBeat={director.activeChapterBeat}
                  activeChapterPhrases={director.activeChapterPhrases}
                  chapter4Phase={director.chapter4Phase}
                  roadCountdownSec={director.roadCountdownSec}
                  roadDepthM={director.roadDepthM}
                  activeChapter={director.currentChapter}
                  onOpenSitrepModal={() => setIsSitrepOpen(true)}
                  selectedRescueMode={selectedRescueMode}
                  onSelectRescueMode={setSelectedRescueMode}
                  selectedPriorityRank={selectedPriorityRank}
                  onSelectPriorityRank={setSelectedPriorityRank}
                />
              </aside>
            </>
          ) : (
            /* Normal Mode: Left Stage (Full-Height Maps) + Right Triage Dispatch Drawer (370px) */
            <>
              <main className="w-full h-full relative min-h-0 min-w-0 overflow-hidden">
                <TacticalMapGrid
                  key={currentScenario}
                  scenarioMeta={simState.scenario}
                  timelineState={timelineState}
                  simulationStep={simulationStep}
                  villages={simState.villages}
                  roads={simState.roads}
                  reliefCenters={simState.relief_centers}
                  sarPolygons={simState.sar_polygons}
                  cellTowers={simState.cell_towers}
                  brokenBridges={simState.broken_bridges}
                  selectedVillage={selectedVillage}
                  onSelectVillage={(v) => {
                    setSelectedVillage(v);
                  }}
                  hoveredVillage={hoveredVillage}
                  isSimulating={director.isSimulating}
                  isPaused={director.isPaused}
                  simTimeSec={director.simTimeSec}
                  mathState={mathState}
                  indianScenario={indianScenario}
                  currentChapterIndex={director.currentChapterIndex}
                  chapterProgress={director.chapterProgress}
                  chapter1Stop={director.chapter1Stop}
                  activeBeatIndex={director.activeBeatIndex}
                  activeCorridorHighlight={director.activeCorridorHighlight}
                  selectedRescueMode={selectedRescueMode}
                  onSelectRescueMode={setSelectedRescueMode}
                  selectedPriorityRank={selectedPriorityRank}
                  onSelectPriorityRank={setSelectedPriorityRank}
                />
              </main>

              {/* Right Telemetry Drawer: 370px fixed width */}
              <section className="w-[370px] h-full relative overflow-hidden border-l border-white/[0.12]">
                <TriageDispatchDrawer
                  kpis={simState.kpis}
                  villages={simState.villages}
                  selectedVillage={selectedVillage}
                  onSelectVillage={(v) => {
                    setSelectedVillage(v);
                  }}
                  hoveredVillage={hoveredVillage}
                  onHoverVillage={setHoveredVillage}
                  onOpenSitrepModal={() => setIsSitrepOpen(true)}
                  scenario={indianScenario}
                  timelineState={timelineState}
                  isSimulating={director.isSimulating}
                  simTimeSec={director.simTimeSec}
                  mathState={mathState}
                  selectedRescueMode={selectedRescueMode}
                  onSelectRescueMode={setSelectedRescueMode}
                />
              </section>
            </>
          )
        ) : (
          <div className="col-span-2 flex items-center justify-center flex-col gap-3 font-mono text-[#F5F5F2]">
            <RefreshCw className="w-5 h-5 animate-spin text-[#F5F5F2]" />
            <span className="text-[12px] tracking-widest font-bold">ESTABLISHING ORBITAL TELEMETRY LINK...</span>
          </div>
        )}
      </div>

      {/* 3. Bottom Telemetry & Timeline Dock (84px fixed height, 100% visible above viewport bottom) */}
      {simState && (
        <BottomSimulationDock
          mathState={mathState}
          scenario={indianScenario}
          simTimeSec={director.simTimeSec}
          currentChapterIndex={director.currentChapterIndex}
          chapterProgress={director.chapterProgress}
          chapter4Phase={director.chapter4Phase}
          roadCountdownSec={director.roadCountdownSec}
          roadDepthM={director.roadDepthM}
          isPaused={director.isPaused}
          onSeekChapter={(idx) => {
            if (!director.isSimulating) {
              director.startSimulation(idx);
            } else {
              director.seekToChapter(idx);
            }
          }}
          onSeek={director.seekTo}
        />
      )}

      {/* 4. National Disaster Response Force (NDRF) Tactical SITREP Modal */}
      <NdrfSitrepModal
        isOpen={isSitrepOpen}
        onClose={() => setIsSitrepOpen(false)}
        village={selectedVillage}
        scenarioMeta={simState?.scenario}
        indianScenario={indianScenario}
        mathState={mathState}
      />
    </div>
  );
};

export default App;
