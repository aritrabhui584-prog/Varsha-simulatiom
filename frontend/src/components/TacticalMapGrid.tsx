import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import mapboxgl from 'mapbox-gl';
import {
  ScenarioId,
  Village,
  RoadFeatureCollection,
  ReliefCenter,
  CellTower,
  BrokenBridge,
  SARPolygon,
  TimelineState,
  SimulationStep,
  SimulationScenarioMeta,
  RescueMode
} from '../types';
import { SimulationMathState } from '../services/simulationMath';
import { IndianScenarioDataset, INDIAN_FLOOD_SCENARIOS } from '../services/indianFloodScenarios';
import {
  SCENARIO_SATELLITE_METADATA,
  fetchLiveRiverDischarge,
  ScenarioSatelliteMetadata
} from '../services/telemetryService';
import { CUBIC_BEZIER_EASING, interpolatePartialLine } from '../services/useSimulationDirector';
import {
  ROAD_SVG,
  TRUCK_SVG,
  RAIL_SVG,
  HELI_SVG,
  HLZ_SVG,
  BOAT_SVG,
  TOWER_SVG,
  SHELTER_SVG,
  renderTacticalBadgeHTML
} from './TacticalIcons';
import { MapEffectsEngine, SCENARIO_BREACH_METADATA, SCENARIO_POST_FLOOD_DATES } from '../services/MapEffectsEngine';
import { MobileNetworkLayer, SCENARIO_TELECOM_DATA } from './MobileNetworkLayer';
import { VehicleMarkerLayer } from './VehicleMarkerLayer';
import {
  interpolateAlongPath
} from '../services/VehicleAnimator';
import {
  getPriorityRescueQueue,
  renderPriorityRankMarkerHTML,
  PriorityRescueItem
} from '../services/priorityRescueData';
import { Chapter4Phase, RevealedCorridorsState, CorridorDrawProgressState } from '../services/useCueLockedSimulation';
import {
  Radio,
  ZapOff,
  Maximize2,
  Minimize2,
  AlertTriangle,
  Plane,
  Waves,
  Activity,
  Layers,
  Compass,
  Truck,
  Train,
  CheckCircle2,
  XCircle,
  Clock,
  Wifi,
  WifiOff,
  Moon
} from 'lucide-react';

interface TacticalMapGridProps {
  scenarioMeta: SimulationScenarioMeta;
  timelineState: TimelineState;
  simulationStep: SimulationStep;
  villages: Village[];
  roads: RoadFeatureCollection;
  reliefCenters: ReliefCenter[];
  sarPolygons: SARPolygon[];
  cellTowers: CellTower[];
  brokenBridges: BrokenBridge[];
  selectedVillage: Village | null;
  onSelectVillage: (village: Village) => void;
  hoveredVillage?: Village | null;

  // Simulation Engine State
  isSimulating: boolean;
  isPaused: boolean;
  simTimeSec: number;
  mathState?: SimulationMathState;
  indianScenario?: IndianScenarioDataset;
  currentChapterIndex?: number;
  chapterProgress?: number;
  chapter1Stop?: 1 | 2 | 3 | 4 | 5;
  activeChapterBeat?: 1 | 2 | 3 | 4 | 5;
  activeBeatIndex?: number;
  activeChapterPhrases?: string[];
  activeCorridorHighlight?: 'railway' | 'boat' | 'airway' | null;

  // Chapter 04 & 05 Synchronized State Props
  chapter4Phase?: Chapter4Phase;
  roadCountdownSec?: number;
  roadDepthM?: number;
  revealedCorridors?: RevealedCorridorsState;
  corridorDrawProgress?: CorridorDrawProgressState;

  // Multi-Modal Rescue Navigation Additions
  selectedRescueMode?: RescueMode | null;
  onSelectRescueMode?: (mode: RescueMode) => void;

  // Ranked Priority Rescue Queue
  selectedPriorityRank?: number | null;
  onSelectPriorityRank?: (rank: number) => void;
}

// Dense 14-Waypoint River Centerline Coordinates for Calm Pre-Flood Baseline (Chapter 01)
// Accurately traces real satellite river meanders across all 4 Indian flood scenarios
const SCENARIO_RIVERS: Record<string, [number, number][]> = {
  teesta: [
    [27.1850, 88.4520], [27.1400, 88.4350], [27.1020, 88.4310], [27.0850, 88.4290],
    [27.0675, 88.4272], [27.0420, 88.4260], [27.0180, 88.4280], [26.9850, 88.4300],
    [26.9630, 88.4320], [26.9240, 88.4510], [26.9030, 88.4720], [26.8832, 88.4735],
    [26.7860, 88.5420], [26.7210, 88.6340]
  ],
  brahmaputra: [
    [27.1200, 94.4100], [27.0800, 94.3400], [27.0450, 94.3020], [27.0185, 94.2650],
    [26.9950, 94.2520], [26.9780, 94.2440], [26.9620, 94.2380], [26.9412, 94.2215],
    [26.9180, 94.2280], [26.8920, 94.2390], [26.8588, 94.2485], [26.8150, 94.2320],
    [26.7820, 94.2180], [26.7509, 94.2037]
  ],
  kerala: [
    [10.2200, 76.4400], [10.1900, 76.3800], [10.1650, 76.3680], [10.1456, 76.3580],
    [10.1280, 76.3530], [10.1115, 76.3540], [10.1076, 76.3516], [10.0920, 76.3420],
    [10.0750, 76.3310], [10.0520, 76.3210], [10.0240, 76.3050], [9.9980, 76.2880],
    [9.9720, 76.2750], [9.9485, 76.2665]
  ],
  koshi: [
    [26.5800, 86.9200], [26.5600, 86.9300], [26.5220, 86.9310], [26.4780, 86.9350],
    [26.4350, 86.9380], [26.3980, 86.9400], [26.3550, 86.9420], [26.3120, 86.9450],
    [26.2700, 86.9150], [26.2150, 86.8720], [26.1150, 86.8400], [26.0100, 86.8150],
    [25.9250, 86.7920], [25.7595, 87.4125]
  ]
};

// Mapbox Access Token with graceful fallback
const MAPBOX_TOKEN: string = (import.meta as any).env?.VITE_MAPBOX_TOKEN || '';
const isPlaceholderToken = !MAPBOX_TOKEN || MAPBOX_TOKEN.includes('your_mapbox_public_token_here') || MAPBOX_TOKEN.length < 25;
const hasValidToken = Boolean(MAPBOX_TOKEN && MAPBOX_TOKEN.trim().startsWith('pk.') && !isPlaceholderToken);

if (hasValidToken) {
  mapboxgl.accessToken = MAPBOX_TOKEN;
}

// Coordinate helper to convert [lat, lon] or [lon, lat] reliably to Mapbox [lon, lat]
const toLngLat = (coords: [number, number]): [number, number] => {
  if (!coords || coords.length < 2) return [88.4720, 26.8850];
  // If coords[0] > 50 and coords[1] < 40, it's already [lon, lat] (e.g. Kerala [76.35, 10.10] or Teesta [88.47, 26.88])
  if (coords[0] > 50 && coords[1] < 40) {
    return [coords[0], coords[1]];
  }
  // Otherwise coords is [lat, lon] -> return [lon, lat]
  return [coords[1], coords[0]];
};

// Active Disaster Valley Bounds to squarely center Chapter 03 across all 4 scenarios (padding: 40, maxZoom: 11.8, zero drift to Pedong)
const SCENARIO_VALLEY_BOUNDS: Record<string, [[number, number], [number, number]]> = {
  teesta: [[88.41, 26.87], [88.52, 27.09]],
  sikkim: [[88.41, 26.87], [88.52, 27.09]],
  brahmaputra: [[94.12, 26.74], [94.32, 27.04]],
  assam: [[94.12, 26.74], [94.32, 27.04]],
  kerala: [[76.16, 10.02], [76.38, 10.18]],
  periyar: [[76.16, 10.02], [76.38, 10.18]],
  koshi: [[86.75, 26.15], [87.05, 26.54]],
  bihar: [[86.75, 26.15], [87.05, 26.54]]
};

// Bullet-Proof Google Maps Hybrid Satellite Raster Stack (Google Maps Hybrid lyrs=y & Satellite lyrs=s + NASA VIIRS Night)
function getQuadrantStyle(quadrantId: 1 | 2 | 3 | 4, hasToken: boolean): mapboxgl.Style {
  const isNightQuad = quadrantId === 2;

  const googleHybridTiles = [
    'https://mt0.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}',
    'https://mt1.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}',
    'https://mt2.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}',
    'https://mt3.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}'
  ];
  const googleSatTiles = [
    'https://mt0.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}',
    'https://mt1.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}',
    'https://mt2.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}',
    'https://mt3.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}'
  ];
  const nasaViirsUrl = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2023-09-15/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png';

  if (isNightQuad) {
    // 2-Layer Night Composite Stack for QUAD 02 Night Satellite: Google Pure Satellite lyrs=s + NASA VIIRS Black Marble
    const sources: Record<string, any> = {
      'google-satellite-night': {
        type: 'raster',
        tiles: googleSatTiles,
        tileSize: 256,
        maxzoom: 19,
        attribution: 'Google Maps'
      },
      'nasa-viirs-night': {
        type: 'raster',
        tiles: [nasaViirsUrl],
        tileSize: 256,
        maxzoom: 8, // CRITICAL: forces Mapbox GL to smoothly overzoom Level 8 NASA night tiles at z9-z16
        attribution: 'NASA GIBS VIIRS Black Marble'
      }
    };

    const layers: any[] = [
      // 1. Base Night-Tinted Google Satellite Terrain
      {
        id: 'base-satellite-layer',
        type: 'raster',
        source: 'google-satellite-night',
        paint: {
          'raster-opacity': 1,
          'raster-brightness-max': 0.24,
          'raster-brightness-min': 0.04,
          'raster-saturation': -0.65,
          'raster-contrast': 0.28
        }
      },
      // 2. Real NASA GIBS VIIRS Black Marble Orbital Radiance Layer
      {
        id: 'nasa-viirs-layer',
        type: 'raster',
        source: 'nasa-viirs-night',
        paint: {
          'raster-opacity': 0.85,
          'raster-contrast': 0.25,
          'raster-brightness-min': 0.05
        }
      }
    ];

    return {
      version: 8,
      name: `VARSHA-Google-NASA-VIIRS-Night-Quad-2`,
      sources,
      layers
    };
  }

  // Quads 1, 3, 4: Daylight / Multi-Modal Satellites (Google Maps Hybrid Satellite: Satellite + Roads + Shields)
  const sources: Record<string, any> = {
    'google-hybrid-satellite': {
      type: 'raster',
      tiles: googleHybridTiles,
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Google Maps'
    }
  };

  const layers: any[] = [
    {
      id: 'base-satellite-layer',
      type: 'raster',
      source: 'google-hybrid-satellite',
      paint: {
        'raster-opacity': 1.0,
        'raster-brightness-max': 1.0,
        'raster-saturation': 0.12,
        'raster-contrast': 0.14,
        'raster-resampling': 'linear'
      }
    }
  ];

  return {
    version: 8,
    name: `VARSHA-Google-Hybrid-Quad-${quadrantId}`,
    sources,
    layers
  };
}

export const TacticalMapGrid: React.FC<TacticalMapGridProps> = ({
  scenarioMeta,
  timelineState,
  simulationStep,
  villages,
  roads,
  reliefCenters,
  sarPolygons,
  cellTowers,
  brokenBridges,
  selectedVillage,
  onSelectVillage,
  hoveredVillage,
  isSimulating,
  isPaused,
  simTimeSec,
  mathState,
  indianScenario,
  currentChapterIndex = 0,
  chapterProgress = 0,
  chapter1Stop = 1,
  activeChapterBeat,
  activeBeatIndex,
  activeChapterPhrases,
  activeCorridorHighlight = null,
  chapter4Phase = 'SPEAKING_WARNING',
  roadCountdownSec = 5,
  roadDepthM = 0.4,
  revealedCorridors = { railway: false, boat: false, airway: false },
  corridorDrawProgress = { railway: 1.0, boat: 1.0, airway: 1.0 },
  selectedRescueMode,
  onSelectRescueMode,
  selectedPriorityRank,
  onSelectPriorityRank
}) => {
  // Quadrant DOM Containers
  const containerRef1 = useRef<HTMLDivElement | null>(null);
  const containerRef2 = useRef<HTMLDivElement | null>(null);
  const containerRef3 = useRef<HTMLDivElement | null>(null);
  const containerRef4 = useRef<HTMLDivElement | null>(null);

  // Mapbox GL Map Instances
  const mapRef1 = useRef<mapboxgl.Map | null>(null);
  const mapRef2 = useRef<mapboxgl.Map | null>(null);
  const mapRef3 = useRef<mapboxgl.Map | null>(null);
  const mapRef4 = useRef<mapboxgl.Map | null>(null);

  // Marker Storage Refs to prevent leaks
  const markersRef1 = useRef<mapboxgl.Marker[]>([]);
  const markersRef2 = useRef<mapboxgl.Marker[]>([]);
  const markersRef3 = useRef<mapboxgl.Marker[]>([]);
  const markersRef4 = useRef<mapboxgl.Marker[]>([]);

  // Expand / Focus State (Null ensures all 4 quadrants visible simultaneously in 2x2 grid)
  const [expandedQuadrant, setExpandedQuadrant] = useState<number | null>(null);
  const [, setMapInstancesVersion] = useState<number>(0);

  // Live River Discharge Telemetry (Open-Meteo Flood API)
  const [liveDischarge, setLiveDischarge] = useState<number>(4280);

  // Active Scenario Dataset (Guaranteed complete IndianScenarioDataset)
  const defaultScenarioId = (scenarioMeta?.id as ScenarioId) || 'teesta';
  const scenarioData: IndianScenarioDataset = indianScenario || INDIAN_FLOOD_SCENARIOS[defaultScenarioId] || INDIAN_FLOOD_SCENARIOS.teesta;

  const currentScenarioId = scenarioData.id || 'teesta';
  const satMeta: ScenarioSatelliteMetadata =
    SCENARIO_SATELLITE_METADATA[currentScenarioId] || SCENARIO_SATELLITE_METADATA.teesta;
  const breachMeta = SCENARIO_BREACH_METADATA[currentScenarioId] || SCENARIO_BREACH_METADATA.teesta;

  // Unmistakable Corridor Identifiers for Trans-Regional Indian Scenarios
  const hwLabel = breachMeta.primaryBridgeName.includes('NH-10') ? 'NH-10' :
                  breachMeta.primaryBridgeName.includes('NH-544') ? 'NH-544' :
                  breachMeta.primaryBridgeName.includes('NH-57') ? 'NH-57' :
                  currentScenarioId === 'brahmaputra' ? 'KAMALABARI ROAD' :
                  (scenarioData.multi_modal_corridors.road.code || 'HIGHWAY');

  const railLabel = currentScenarioId === 'teesta' ? 'NJP–SEVOKE RAILWAY' :
                    currentScenarioId === 'brahmaputra' ? 'JORHAT RAILWAY' :
                    (currentScenarioId === 'kerala' || (currentScenarioId as string) === 'periyar') ? 'ERNAKULAM RAILWAY' :
                    currentScenarioId === 'koshi' ? 'SAHARSA RAILWAY' :
                    (scenarioData.multi_modal_corridors.rail.code || scenarioData.multi_modal_corridors.rail.name || 'RAILWAY');

  const airbaseName = scenarioData.multi_modal_corridors?.air?.airbase_name || 'HASIMARA AFS';
  const hlzName = scenarioData.multi_modal_corridors?.air?.ridge_hlz_name || 'PESHOK HLZ';
  const hlzShort = hlzName.toUpperCase().replace(' RIDGE', '').replace(' HLZ', '').trim() || 'PESHOK';

  // Ranked Priority Rescue Queue Data for active scenario
  const priorityQueue = useMemo(() => {
    return getPriorityRescueQueue(currentScenarioId as string);
  }, [currentScenarioId]);

  const autoPriorityRank = useMemo(() => {
    if (isSimulating && currentChapterIndex === 2) {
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
    return (activeChapterBeat && activeChapterBeat >= 1 && activeChapterBeat <= 4) ? activeChapterBeat : 1;
  }, [isSimulating, currentChapterIndex, activeChapterBeat, chapterProgress]);
  const effectivePriorityRank = selectedPriorityRank ?? (isSimulating && currentChapterIndex === 2 ? autoPriorityRank : null);
  const activePriorityItem = effectivePriorityRank ? priorityQueue.find(p => p.rank === effectivePriorityRank) : null;

  // Regional Basin Overview Bounding Box & Geographic Center (exact river basin bounds per scenario)
  const scenarioBasinBounds = useMemo(() => {
    if (currentScenarioId === 'brahmaputra') {
      return new mapboxgl.LngLatBounds([94.080, 26.840], [94.300, 27.040]);
    }
    if (currentScenarioId === 'kerala' || (currentScenarioId as string) === 'periyar') {
      return new mapboxgl.LngLatBounds([76.200, 10.040], [76.390, 10.180]);
    }
    if (currentScenarioId === 'koshi') {
      return new mapboxgl.LngLatBounds([86.830, 26.390], [87.060, 26.590]);
    }

    const bounds = new mapboxgl.LngLatBounds();
    const addCoord = (coord?: [number, number] | null) => {
      if (coord && Array.isArray(coord) && coord.length >= 2) {
        bounds.extend(toLngLat(coord));
      }
    };
    addCoord(scenarioData.epicenter_coords);
    addCoord(scenarioData.center);
    addCoord(breachMeta.breachOriginCoords);
    addCoord(breachMeta.primaryBridgeCoords);
    addCoord(breachMeta.unfloodedHubCoords);
    addCoord(scenarioData.multi_modal_corridors.road.start_coords);
    addCoord(scenarioData.multi_modal_corridors.road.end_coords);
    addCoord(scenarioData.multi_modal_corridors.rail.bridge_coords);
    addCoord(scenarioData.multi_modal_corridors.boat.dock_coords);
    addCoord(scenarioData.multi_modal_corridors.air.airbase_coords);
    addCoord(scenarioData.multi_modal_corridors.air.ridge_hlz_coords);
    (scenarioData.multi_modal_corridors.road.coordinates || []).forEach(c => addCoord(c));
    (scenarioData.multi_modal_corridors.rail.coordinates || []).forEach(c => addCoord(c));
    (scenarioData.multi_modal_corridors.boat.coordinates || []).forEach(c => addCoord(c));
    (cellTowers || []).forEach(t => addCoord(t.coords));
    (villages || []).forEach(v => addCoord([v.latitude, v.longitude]));
    return bounds;
  }, [currentScenarioId, scenarioData, breachMeta, cellTowers, villages]);

  const basinCenter: [number, number] = useMemo(() => {
    if (!scenarioBasinBounds.isEmpty()) {
      const c = scenarioBasinBounds.getCenter();
      return [c.lng, c.lat];
    }
    return toLngLat(scenarioData.epicenter_coords);
  }, [scenarioBasinBounds, scenarioData.epicenter_coords]);

  // Fetch live discharge on scenario change
  useEffect(() => {
    let isMounted = true;
    fetchLiveRiverDischarge(scenarioData.center[0], scenarioData.center[1], currentScenarioId)
      .then(val => {
        if (isMounted) setLiveDischarge(val);
      })
      .catch(() => { });
    return () => { isMounted = false; };
  }, [currentScenarioId, scenarioData.center]);

  // Choreography Phase States driven by Speech-Gated 6 Chapters
  const chapterIdx = currentChapterIndex ?? (
    simTimeSec < 16.0 ? 0 :
      simTimeSec < 32.0 ? 1 :
        simTimeSec < 51.0 ? 2 :
          simTimeSec < 67.0 ? 3 :
            simTimeSec < 86.0 ? 4 : 5
  );

  // Active Sequential Narrative Beat (0 to 3) driving real-time "Hidden Until Explained" choreography
  // 1:1 single source of truth mapped directly to the highlighted caption line in LiveBriefingRail
  const beatIdx = activeBeatIndex !== undefined
    ? activeBeatIndex
    : Math.max(0, (activeChapterBeat || chapter1Stop || 1) - 1);
  const activeBeat: 1 | 2 | 3 | 4 | 5 = ((activeChapterBeat || chapter1Stop || (beatIdx + 1)) as 1 | 2 | 3 | 4 | 5);
  const activeCh1Stop: 1 | 2 | 3 | 4 | 5 = activeBeat;

  // 1. Chapter 01: Before Flood Baseline
  const isBeforeFloodPhase = isSimulating ? chapterIdx === 0 : timelineState === 'BEFORE';

  // 2. Chapter 01, 02 & 03: Before Blackout / Pre-Disaster Night State
  const isBeforeBlackoutPhase = isSimulating
    ? (chapterIdx < 2 || (chapterIdx === 2 && beatIdx < 2))
    : timelineState === 'BEFORE';

  // Manual Live Before/After Night Blackout Override State in QUAD 02
  const [quad2NightToggle, setQuad2NightToggle] = useState<'AUTO' | 'BEFORE' | 'AFTER'>('AUTO');

  // Reset override state on chapter change so simulation stays in sync
  useEffect(() => {
    setQuad2NightToggle('AUTO');
  }, [currentChapterIndex, isSimulating]);

  const isQuad2Blackout = quad2NightToggle === 'BEFORE'
    ? false
    : quad2NightToggle === 'AFTER'
      ? true
      : (isSimulating ? (chapterIdx > 2 || (chapterIdx === 2 && beatIdx >= 1)) : timelineState === 'AFTER');

  // Silent Distress Target Active
  const isSilentDistressActive = isSimulating
    ? (chapterIdx > 2 || (chapterIdx === 2 && beatIdx >= 3))
    : timelineState === 'AFTER';

  // 3. Optical shutter flash on key transitions
  const isShutterBlink = isSimulating && (
    (chapterIdx === 1 && chapterProgress < 0.05) ||
    (chapterIdx === 2 && chapterProgress < 0.05) ||
    (chapterIdx === 3 && chapterProgress < 0.05) ||
    (chapterIdx === 4 && chapterProgress < 0.05) ||
    (chapterIdx === 5 && chapterProgress < 0.05)
  );

  // Chapter 02: Rising Water Level Gauge (0.00m -> Peak Surge m)
  const ch2WaterMeterFraction = useMemo(() => {
    if (chapterIdx !== 1) return 0;
    if (beatIdx === 0) return Math.min(0.12, Math.max(0.04, chapterProgress * 0.4));
    if (beatIdx === 1) return Math.min(0.94, Math.max(0.15, 0.15 + (chapterProgress - 0.25) * 2.8));
    return 1.0;
  }, [chapterIdx, beatIdx, chapterProgress]);

  const ch2WaterMeterM = ch2WaterMeterFraction * breachMeta.surgeHeightM;

  // 4. Chapter 04: Roadway Closure (Two-Stage Event-Driven State Machine)
  const isChapter4RoadPhase = isSimulating && chapterIdx === 3;
  const isRoadStandbyPhase = isChapter4RoadPhase && (chapter4Phase === 'SPEAKING_WARNING' || beatIdx === 0);
  const isGreenCountdownPhase = isChapter4RoadPhase && (chapter4Phase === 'COUNTDOWN_ACTIVE' || (beatIdx === 1 && chapter4Phase !== 'ROAD_SEVERED'));
  const greenCountdownSec = isGreenCountdownPhase ? roadCountdownSec : isRoadStandbyPhase ? 5 : 0;
  const isRedBlockedPhase = isChapter4RoadPhase && (chapter4Phase === 'ROAD_SEVERED' || beatIdx >= 2);
  const isRoadPermanentlyBlocked = isSimulating ? (chapterIdx >= 4 || isRedBlockedPhase) : timelineState === 'AFTER';

  // 5. Chapter 05: Multi-Modal Alternate Corridors (Railway, Boat, Airway)
  const isOrangeAlternatePhase = isSimulating && chapterIdx === 4;

  // 6. Chapter 06: 4-Quadrant Convergent Rescue & Progressive Route Blockage
  const is4QuadGridPhase = isSimulating && chapterIdx === 5;
  const isRoadwayConvergentBlocked = isSimulating && (
    chapterIdx > 5 ||
    (chapterIdx === 5 && beatIdx >= 1) ||
    (chapterIdx === 3 && chapter4Phase === 'ROAD_SEVERED') ||
    chapterIdx === 4
  );
  const isRailwayConvergentBlocked = false; // Safe rail spur bypasses washout
  const isRailwayArrived = isSimulating && chapterIdx === 5 && beatIdx >= 2;
  const isRescueConvergedAtShelter = isSimulating && chapterIdx === 5 && beatIdx >= 3;

  // View Expansion Choreography:
  // - Chapter 01 & 02 (0 & 1): Zoomed Area focus on Quad 01 (Pre vs Post Satellite)
  // - Chapter 03 (2): 4-Quadrant comparison (expandedQuadrant = null)
  // - Chapter 04 & 05 (3 & 4): Zoomed Area focus on Quad 04 (Multi-Modal Corridors)
  // - Chapter 06 (5): Return to 4-Screen Multi-Modal Rescue Grid (expandedQuadrant = null)
  useEffect(() => {
    if (!isSimulating) {
      setExpandedQuadrant(null);
      return;
    }

    if (chapterIdx <= 1) {
      setExpandedQuadrant(1);
    } else if (chapterIdx === 2) {
      setExpandedQuadrant(null);
    } else if (chapterIdx <= 4) {
      setExpandedQuadrant(4);
    } else {
      setExpandedQuadrant(null);
    }
  }, [isSimulating, chapterIdx]);

  // Progressive Draw Animation Timers
  const ch1RoadDrawStartRef = useRef<number | null>(null);
  const ch1RailDrawStartRef = useRef<number | null>(null);
  const ch2Stage1StartRef = useRef<number | null>(null);
  const ch2Stage2StartRef = useRef<number | null>(null);
  const ch5RailDrawStartRef = useRef<number | null>(null);
  const ch5BoatDrawStartRef = useRef<number | null>(null);
  const ch5AirDrawStartRef = useRef<number | null>(null);
  const lastVehicleAnimMs = useRef<number>(0);

  useEffect(() => {
    if (!isSimulating || chapterIdx !== 0) {
      ch1RoadDrawStartRef.current = null;
      ch1RailDrawStartRef.current = null;
    }
    if (!isSimulating || chapterIdx !== 1) {
      ch2Stage1StartRef.current = null;
      ch2Stage2StartRef.current = null;
    }
    if (!isSimulating || chapterIdx !== 4) {
      ch5RailDrawStartRef.current = null;
      ch5BoatDrawStartRef.current = null;
      ch5AirDrawStartRef.current = null;
    }
  }, [isSimulating, chapterIdx]);

  // Sync Guard to prevent circular move event loops
  const isSyncingRef = useRef(false);

  // Synchronize Camera across all 4 maps
  const syncCameras = useCallback((sourceMap: mapboxgl.Map, targetMaps: (mapboxgl.Map | null)[]) => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;

    const center = sourceMap.getCenter();
    const zoom = sourceMap.getZoom();

    targetMaps.forEach((map) => {
      if (map && map !== sourceMap) {
        map.jumpTo({ center, zoom, pitch: 0, bearing: 0 });
      }
    });

    isSyncingRef.current = false;
  }, []);

  // Initialize Mapbox 2D Instance (Zero muddy 3D tilt, pure overhead satellite)
  const initMap = useCallback((
    container: HTMLDivElement,
    quadrantId: 1 | 2 | 3 | 4,
    centerLngLat: [number, number],
    initialZoom: number
  ): mapboxgl.Map => {
    const style = getQuadrantStyle(quadrantId, hasValidToken);

    const mapOptions: any = {
      container,
      style,
      center: centerLngLat,
      zoom: initialZoom,
      pitch: 0,
      bearing: 0,
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: false,
      preserveDrawingBuffer: true,
      antialias: true,
      renderWorldCopies: false,
      trackResize: true,
      maxTileCacheSize: 200,
      fadeDuration: 0,
      minZoom: 9.5,
      maxZoom: 12.2,
      pixelRatio: typeof window !== 'undefined' ? (window.devicePixelRatio || 2) : 2
    };

    const map = new mapboxgl.Map(mapOptions);

    // Disable all rotation interactions
    map.dragRotate.disable();
    map.touchZoomRotate.disableRotation();

    // Verify tiles loaded on idle, trigger repaint if needed to prevent black tiles
    map.on('idle', () => {
      if (map.isStyleLoaded() && !map.areTilesLoaded()) {
        map.triggerRepaint();
      }
    });

    // Fallback on auth/token failure
    map.on('error', (e) => {
      const status = (e as any)?.error?.status;
      const msg = (e as any)?.error?.message || '';
      if (status === 401 || status === 403 || msg.includes('Forbidden') || msg.includes('Unauthorized')) {
        console.warn(`[Mapbox] Auth error on Quad ${quadrantId}, falling back to keyless 2D satellite.`);
        map.setStyle(getQuadrantStyle(quadrantId, false));
      }
    });

    // Style load tweaks: Zero 3D DEM terrain, true-overhead 2D satellite
    map.on('style.load', () => {
      map.setTerrain(null);
    });

    return map;
  }, []);

  // Setup Maps
  useEffect(() => {
    const centerLngLat = toLngLat(scenarioData.center);
    const zoom = scenarioData.zoom || 11;

    if (containerRef1.current && !mapRef1.current) {
      mapRef1.current = initMap(containerRef1.current, 1, centerLngLat, zoom);
    }
    if (containerRef2.current && !mapRef2.current) {
      mapRef2.current = initMap(containerRef2.current, 2, centerLngLat, zoom);
    }
    if (containerRef3.current && !mapRef3.current) {
      mapRef3.current = initMap(containerRef3.current, 3, centerLngLat, zoom);
    }
    if (containerRef4.current && !mapRef4.current) {
      mapRef4.current = initMap(containerRef4.current, 4, centerLngLat, zoom);
    }

    const allMaps = [mapRef1.current, mapRef2.current, mapRef3.current, mapRef4.current];

    // Camera sync listener for user interactions in Normal Mode
    allMaps.forEach((map) => {
      if (!map) return;
      const handleMove = (e: any) => {
        if (!isSimulating && e.originalEvent) {
          syncCameras(map, allMaps);
        }
      };
      map.on('move', handleMove);
    });

    // Attach ResizeObserver to every quadrant container
    const containers = [
      containerRef1.current,
      containerRef2.current,
      containerRef3.current,
      containerRef4.current
    ];

    const observers: ResizeObserver[] = [];
    containers.forEach((el, idx) => {
      if (!el) return;
      const ro = new ResizeObserver(() => {
        const m = allMaps[idx];
        if (m) {
          m.resize();
          m.triggerRepaint();
        }
      });
      ro.observe(el);
      observers.push(ro);
    });

    // Initial resize & fitBounds to exact regional river basin
    requestAnimationFrame(() => {
      allMaps.forEach(m => {
        if (m) {
          m.resize();
          if (!scenarioBasinBounds.isEmpty()) {
            m.fitBounds(scenarioBasinBounds, { padding: 48, maxZoom: 11.8, duration: 1200 });
          }
          m.triggerRepaint();
        }
      });
    });
    const t1 = setTimeout(() => {
      allMaps.forEach(m => {
        if (m) {
          m.resize();
          m.triggerRepaint();
        }
      });
    }, 100);
    const t2 = setTimeout(() => {
      allMaps.forEach(m => {
        if (m) {
          m.resize();
          m.triggerRepaint();
        }
      });
    }, 300);

    setMapInstancesVersion(v => v + 1);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      observers.forEach(ro => ro.disconnect());
      allMaps.forEach(m => m?.remove());
      mapRef1.current = null;
      mapRef2.current = null;
      mapRef3.current = null;
      mapRef4.current = null;
    };
  }, [scenarioData.id, initMap, syncCameras]);

  // Re-size canvases whenever layout, expansion, chapter, or night toggle changes
  useEffect(() => {
    const triggerAll = () => {
      [mapRef1.current, mapRef2.current, mapRef3.current, mapRef4.current].forEach(m => {
        if (m) {
          m.resize();
          m.triggerRepaint();
        }
      });
    };
    const t0 = setTimeout(triggerAll, 0);
    const t1 = setTimeout(triggerAll, 50);
    const t2 = setTimeout(triggerAll, 150);
    const t3 = setTimeout(triggerAll, 300);
    const t4 = setTimeout(triggerAll, 500);
    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [expandedQuadrant, isSimulating, chapterIdx, quad2NightToggle]);

  // 90-Second Broadcast Simulation Camera Choreographer (2D Top-Down, pitch: 0, bearing: 0)
  const lastPhaseRef = useRef<string>('');
  const activeCameraTargetRef = useRef<{
    center: [number, number];
    zoom: number;
    endSec: number;
  } | null>(null);

  useEffect(() => {
    if (!isSimulating) {
      lastPhaseRef.current = '';
      activeCameraTargetRef.current = null;
      return;
    }

    const allMaps = [mapRef1.current, mapRef2.current, mapRef3.current, mapRef4.current];

    if (isPaused) {
      allMaps.forEach(map => map?.stop());
      return;
    }

    const targetValleyCoords: [number, number] = toLngLat(scenarioData.top_target_village?.coords || scenarioData.epicenter_coords);
    const basinOverviewCoords: [number, number] = toLngLat(scenarioData.epicenter_coords);
    const roadCoords = scenarioData.multi_modal_corridors.road.coordinates;
    const roadMidCoords: [number, number] = roadCoords.length > 0
      ? toLngLat(roadCoords[Math.floor(roadCoords.length / 2)])
      : targetValleyCoords;
    const railCoordsList = scenarioData.multi_modal_corridors.rail.coordinates;
    const railMidCoords: [number, number] = railCoordsList.length > 0
      ? toLngLat(railCoordsList[Math.floor(railCoordsList.length / 2)])
      : roadMidCoords;

    let targetLngLat: [number, number];
    let targetZ: number;
    let duration: number;
    let endSec: number;
    let phase = '';

    // Chapter 01 5-Stop Sequential Waypoint Targets
    const riverCoordsList = SCENARIO_RIVERS[currentScenarioId] || SCENARIO_RIVERS.teesta;
    const riverBendCoord: [number, number] = riverCoordsList.length > 2
      ? toLngLat(riverCoordsList[2])
      : basinOverviewCoords;
    const bridgeCoord: [number, number] = breachMeta.primaryBridgeCoords
      ? toLngLat(breachMeta.primaryBridgeCoords)
      : targetValleyCoords;
    const ridgeTowerCoord: [number, number] = cellTowers.length > 0
      ? toLngLat(cellTowers[0].coords)
      : toLngLat(breachMeta.unfloodedHubCoords);

    if (chapterIdx === 0) {
      // CHAPTER 01: Pre-Flood Baseline (5 Sequential Spoken Reveals across 00:00 -> 00:26 | 26s)
      if (beatIdx === 0) {
        // Line 1: Upstream valley gorge / river current (00:00 – 00:06)
        phase = 'CH_01_BEAT_0_RIVER';
        targetLngLat = riverBendCoord || basinCenter;
        targetZ = 11.4;
        duration = 3800;
        endSec = 6.0;
        if (chapterProgress < 0.03 && mapRef1.current) {
          mapRef1.current.jumpTo({ center: targetLngLat, zoom: 11.4, pitch: 0, bearing: 0 });
        }
      } else if (beatIdx === 1) {
        // Line 2: Highway corridor alignment (00:06 – 00:12)
        phase = 'CH_01_BEAT_1_HIGHWAY';
        targetLngLat = roadMidCoords;
        targetZ = 11.8;
        duration = 3800;
        endSec = 12.0;
      } else if (beatIdx === 2) {
        // Line 3: Parallel railway track alignment (00:12 – 00:18)
        phase = 'CH_01_BEAT_2_RAILWAY';
        targetLngLat = railMidCoords;
        targetZ = 11.9;
        duration = 3800;
        endSec = 18.0;
      } else if (beatIdx === 3) {
        // Line 4: River crossing bridge & bazaar (00:18 – 00:22)
        phase = 'CH_01_BEAT_3_BRIDGE_BAZAAR';
        targetLngLat = bridgeCoord;
        targetZ = 12.2;
        duration = 3800;
        endSec = 22.0;
      } else {
        // Line 5: Ridge telecom towers & 4G/5G Online badges (00:22 – 00:26)
        phase = 'CH_01_BEAT_4_TELECOM';
        const scTelecom = SCENARIO_TELECOM_DATA[currentScenarioId] || SCENARIO_TELECOM_DATA.teesta;
        const towerPts = scTelecom.towers.map(t => toLngLat(t.coords));
        const midLng = towerPts.reduce((acc, p) => acc + p[0], 0) / towerPts.length;
        const midLat = towerPts.reduce((acc, p) => acc + p[1], 0) / towerPts.length;
        targetLngLat = [midLng, midLat];
        targetZ = 11.4;
        duration = 3800;
        endSec = 26.0;
      }
    } else if (chapterIdx === 1) {
      // CHAPTER 02: Actual Flood Cause & Two-Stage Inundation (00:26 -> 00:52 | 26s)
      if (beatIdx === 0) {
        // Line 1: Upstream Breach Origin (00:26 – 00:32)
        phase = 'CH_02_BEAT_0_BREACH';
        targetLngLat = toLngLat(breachMeta.breachOriginCoords);
        targetZ = 12.1;
        duration = 3800;
        endSec = 32.0;
      } else if (beatIdx === 1) {
        // Line 2: Full Basin Surge Overview & Scanner Wipe (00:32 – 00:42)
        phase = 'CH_02_BEAT_1_SURGE';
        targetLngLat = basinCenter;
        targetZ = 11.6;
        duration = 3800;
        endSec = 42.0;
      } else if (beatIdx === 2) {
        // Line 3: Submerged Town Bazaar & Riverbed Bridges (00:42 – 00:47)
        phase = 'CH_02_BEAT_2_SUBMERGED';
        targetLngLat = toLngLat(breachMeta.bazaarCoords || bridgeCoord);
        targetZ = 12.2;
        duration = 2200;
        endSec = 47.0;
      } else {
        // Line 4: Cliff cut-offs and village isolation (00:47 – 00:52)
        phase = 'CH_02_BEAT_3_ISOLATION';
        targetLngLat = targetValleyCoords;
        targetZ = 11.6;
        duration = 3800;
        endSec = 52.0;
      }
    } else if (chapterIdx === 2) {
      // CHAPTER 03: 4-Quadrant Night Blackout & Priority Rescue Queue (00:52 -> 01:28 | 36s)
      const vBounds = SCENARIO_VALLEY_BOUNDS[currentScenarioId] || SCENARIO_VALLEY_BOUNDS.teesta;
      const valleyCenter: [number, number] = [
        (vBounds[0][0] + vBounds[1][0]) / 2,
        (vBounds[0][1] + vBounds[1][1]) / 2
      ];
      targetLngLat = valleyCenter;
      targetZ = 11.4;
      duration = 2200;
      if (beatIdx === 0) {
        // Beat 1: QUAD 01 Optical Flood Extent (00:52 – 00:58)
        phase = 'CH_03_BEAT_0_OPTICAL';
        endSec = 58.0;
      } else if (beatIdx === 1) {
        // Beat 2: QUAD 02 NASA VIIRS Blackout (00:58 – 01:05)
        phase = 'CH_03_BEAT_1_VIIRS_BLACKOUT';
        endSec = 65.0;
      } else if (beatIdx === 2) {
        // Beat 3: QUAD 03 Telecom Blackout (01:05 – 01:12)
        phase = 'CH_03_BEAT_2_TELECOM_BLACKOUT';
        endSec = 72.0;
      } else {
        // Beat 4: Priority Rescue Triage Queue #1 -> #4 (01:12 – 01:28)
        phase = 'CH_03_BEAT_3_SILENT_DISTRESS';
        endSec = 88.0;
      }
    } else if (chapterIdx === 3) {
      // CHAPTER 04: 5s Roadway Depth Clock & Closure (01:28 -> 01:46 | 18s)
      targetLngLat = roadMidCoords;
      targetZ = 12.2;
      duration = 3200;
      if (beatIdx === 0) {
        // Beat 1: Standby Highway Window (01:28 – 01:35)
        phase = 'CH_04_BEAT_0_STANDBY';
        endSec = 95.0;
      } else if (beatIdx === 1) {
        // Beat 2: 5s Countdown Clock & Depth Surge (01:35 – 01:41)
        phase = 'CH_04_BEAT_1_COUNTDOWN';
        endSec = 101.0;
      } else {
        // Beat 3: Roadway Blocked & Convoy Halted (01:41 – 01:46)
        phase = 'CH_04_BEAT_2_ROAD_BLOCKED';
        endSec = 106.0;
      }
    } else if (chapterIdx === 4) {
      // CHAPTER 05: Multi-Modal Alternate Corridors (01:46 -> 02:12 | 26s)
      const railCoords = scenarioData.multi_modal_corridors.rail.coordinates.map(c => toLngLat(c));
      const boatCoords = scenarioData.multi_modal_corridors.boat?.coordinates?.map(c => toLngLat(c)) || [];
      const airHlzCoord = scenarioData.multi_modal_corridors.air.ridge_hlz_coords
        ? toLngLat(scenarioData.multi_modal_corridors.air.ridge_hlz_coords)
        : toLngLat(scenarioData.epicenter_coords);

      const railMidPt: [number, number] = railCoords.length > 0 ? railCoords[Math.floor(railCoords.length / 2)] : roadMidCoords;
      const boatMidPt: [number, number] = boatCoords.length > 0 ? boatCoords[Math.floor(boatCoords.length / 2)] : roadMidCoords;

      duration = 1800;
      if (beatIdx === 0) {
        // Beat 1: Cross-Tie Railway & Moving Relief Train (01:46 – 01:55)
        phase = 'CH_05_BEAT_0_RAILWAY';
        targetLngLat = railMidPt;
        targetZ = 11.8;
        endSec = 115.0;
      } else if (beatIdx === 1) {
        // Beat 2: Cyan Waterway & Moving NDRF Boat (01:55 – 02:04)
        phase = 'CH_05_BEAT_1_BOAT';
        targetLngLat = boatMidPt;
        targetZ = 11.8;
        endSec = 124.0;
      } else {
        // Beat 3: Emerald Airway & Moving IAF Helicopter to HLZ (02:04 – 02:12)
        phase = 'CH_05_BEAT_2_AIRWAY';
        targetLngLat = airHlzCoord;
        targetZ = 11.6;
        endSec = 132.0;
      }
    } else {
      // CHAPTER 06: Convergent Shelter Rescue (02:12 -> 02:36 | 24s)
      targetLngLat = basinCenter;
      targetZ = 10.8;
      duration = 3800;
      if (beatIdx === 0) {
        // Beat 1: All 4 Units Ingress (02:12 – 02:17)
        phase = 'CH_06_BEAT_0_UNITS_MOVE';
        endSec = 137.0;
      } else if (beatIdx === 1) {
        // Beat 2: QUAD 01 Road Blocked (02:17 – 02:22)
        phase = 'CH_06_BEAT_1_TRUCK_HALT';
        endSec = 142.0;
      } else if (beatIdx === 2) {
        // Beat 3: QUAD 02 Rail Blocked (02:22 – 02:27)
        phase = 'CH_06_BEAT_2_TRAIN_HALT';
        endSec = 147.0;
      } else {
        // Beat 4: QUAD 03 Boat & QUAD 04 Heli Touchdown (02:27 – 02:36)
        phase = 'CH_06_BEAT_3_SHELTER_COMPLETE';
        endSec = 156.0;
      }
    }

    // Calculate Railway, Waterway, and Airway Corridor Bounds for Chapter 05 Auto-Fit
    const railCorridorCoords = scenarioData.multi_modal_corridors.rail.coordinates.map(c => toLngLat(c));
    let railBounds: mapboxgl.LngLatBounds | null = null;
    if (railCorridorCoords.length >= 2) {
      railBounds = new mapboxgl.LngLatBounds(railCorridorCoords[0], railCorridorCoords[0]);
      railCorridorCoords.forEach(c => railBounds!.extend(c));
    }

    const boatCorridorCoords = scenarioData.multi_modal_corridors.boat?.coordinates?.map(c => toLngLat(c)) || [];
    let boatBounds: mapboxgl.LngLatBounds | null = null;
    if (boatCorridorCoords.length >= 2) {
      boatBounds = new mapboxgl.LngLatBounds(boatCorridorCoords[0], boatCorridorCoords[0]);
      boatCorridorCoords.forEach(c => boatBounds!.extend(c));
    }

    // Calculate Airway Bounds enclosing Airbase Origin, Ridge HLZ, and Flight Dispatch Path
    const airCorridor = scenarioData.multi_modal_corridors.air;
    const airPoints: [number, number][] = [];
    if (airCorridor.airbase_coords) airPoints.push(toLngLat(airCorridor.airbase_coords));
    if (airCorridor.ridge_hlz_coords) airPoints.push(toLngLat(airCorridor.ridge_hlz_coords));
    if (airCorridor.dispatch_path && airCorridor.dispatch_path.length > 0) {
      airCorridor.dispatch_path.forEach(pt => airPoints.push(toLngLat(pt)));
    }
    let airwayBounds: mapboxgl.LngLatBounds | null = null;
    if (airPoints.length >= 2) {
      airwayBounds = new mapboxgl.LngLatBounds(airPoints[0], airPoints[0]);
      airPoints.forEach(pt => airwayBounds!.extend(pt));
    }

    const phaseChanged = lastPhaseRef.current !== phase;

    if (phaseChanged) {
      lastPhaseRef.current = phase;
      activeCameraTargetRef.current = { center: targetLngLat, zoom: targetZ, endSec };

      if (chapterIdx === 2) {
        // CHAPTER 03: Smoothly ease camera across all quadrants to active Priority Rescue Rank (#1 -> #2 -> #3 -> #4)
        const rankIdx = Math.min(3, Math.max(0, autoPriorityRank - 1));
        const activeRankItem = priorityQueue[rankIdx];
        if (activeRankItem) {
          allMaps.forEach(map => {
            if (!map) return;
            map.easeTo({
              center: toLngLat(activeRankItem.coords),
              zoom: 11.8,
              pitch: 0,
              bearing: 0,
              duration: 1600,
              easing: CUBIC_BEZIER_EASING
            });
          });
        }
      } else if (chapterIdx === 4) {
        // CHAPTER 05: Multi-Modal Alternate Corridors (fitBounds with padding: 60, duration: 1800ms)
        if (beatIdx === 0 && railBounds) {
          allMaps.forEach(map => {
            if (!map) return;
            map.fitBounds(railBounds!, {
              padding: 60,
              maxZoom: 11.8,
              duration: 1800
            });
          });
        } else if (beatIdx === 1 && boatBounds) {
          allMaps.forEach(map => {
            if (!map) return;
            map.fitBounds(boatBounds!, {
              padding: 60,
              maxZoom: 11.8,
              duration: 1800
            });
          });
        } else if (beatIdx >= 2 && airwayBounds) {
          allMaps.forEach(map => {
            if (!map) return;
            map.fitBounds(airwayBounds!, {
              padding: 60,
              maxZoom: 11.6,
              duration: 1800
            });
          });
        } else {
          allMaps.forEach(map => {
            if (!map) return;
            map.easeTo({
              center: targetLngLat,
              zoom: targetZ,
              pitch: 0,
              bearing: 0,
              duration: 1800,
              easing: CUBIC_BEZIER_EASING
            });
          });
        }
      } else if (chapterIdx === 5) {
        // 4 Distinct Camera Vantage Points Converging on Shelter
        const railBridge = scenarioData.multi_modal_corridors.rail.bridge_coords;
        const boatDock = scenarioData.multi_modal_corridors.boat.dock_coords;
        const quadTargets = [
          { map: mapRef1.current, center: roadMidCoords, zoom: 10.8 },
          { map: mapRef2.current, center: railBridge ? toLngLat(railBridge) : targetValleyCoords, zoom: 10.8 },
          { map: mapRef3.current, center: boatDock ? toLngLat(boatDock) : targetValleyCoords, zoom: 10.8 },
          { map: mapRef4.current, center: basinCenter, zoom: 10.6 }
        ];

        quadTargets.forEach(({ map, center, zoom }) => {
          if (!map) return;
          map.easeTo({
            center,
            zoom,
            pitch: 0,
            bearing: 0,
            duration: 3800,
            easing: CUBIC_BEZIER_EASING
          });
        });

        // Fit airway bounds cleanly in Quad 04 during convergent phase
        if (mapRef4.current && airwayBounds) {
          mapRef4.current.fitBounds(airwayBounds, {
            padding: { top: 48, bottom: 44, left: 40, right: 40 },
            maxZoom: 11.8,
            duration: 3800
          });
        }
      } else {
        allMaps.forEach(map => {
          if (!map) return;
          map.easeTo({
            center: targetLngLat,
            zoom: targetZ,
            pitch: 0,
            bearing: 0,
            duration,
            easing: CUBIC_BEZIER_EASING
          });
        });
      }
    }
  }, [isSimulating, isPaused, simTimeSec, scenarioData, beatIdx, activeCh1Stop, chapterProgress, basinCenter]);

  // Handle Mid-Flight Camera Resume on Unpause
  useEffect(() => {
    if (!isSimulating || isPaused || !activeCameraTargetRef.current) return;
    const allMaps = [mapRef1.current, mapRef2.current, mapRef3.current, mapRef4.current];
    const remainingMs = Math.max(300, (activeCameraTargetRef.current.endSec - simTimeSec) * 1000);

    allMaps.forEach(map => {
      if (!map) return;
      map.easeTo({
        center: activeCameraTargetRef.current!.center,
        zoom: activeCameraTargetRef.current!.zoom,
        pitch: 0,
        bearing: 0,
        duration: remainingMs,
        easing: CUBIC_BEZIER_EASING
      });
    });
  }, [isPaused]);

  // Smoothly ease camera across all quadrants whenever active Priority Rescue Rank changes (#1 -> #2 -> #3 -> #4)
  useEffect(() => {
    if (!activePriorityItem) return;
    if ((isSimulating && currentChapterIndex === 2) || selectedPriorityRank !== null) {
      const allMaps = [mapRef1.current, mapRef2.current, mapRef3.current, mapRef4.current];
      allMaps.forEach(map => {
        if (!map) return;
        map.easeTo({
          center: toLngLat(activePriorityItem.coords),
          zoom: 11.8,
          pitch: 0,
          bearing: 0,
          duration: 1600,
          easing: CUBIC_BEZIER_EASING
        });
      });
    }
  }, [isSimulating, currentChapterIndex, effectivePriorityRank, selectedPriorityRank]);

  // Update Vector GeoJSON Layers (Satellite Dynamic Contrast, VIIRS Radiance, River Centerline, Flood Surge, Corridors)
  const updateVectorLayers = useCallback((map: mapboxgl.Map, qId: number) => {
    if (!map.isStyleLoaded()) return;

    // 0. Dynamic Satellite Contrast & Tint: Pre-Flood vs. Post-Flood Disaster Shift
    if (map.getLayer('base-satellite-layer')) {
      if (qId === 2) {
        // QUAD 02: NASA VIIRS Night Satellite (Composite with esri-night-base + nasa-viirs-night)
        map.setPaintProperty('base-satellite-layer', 'raster-brightness-max', isQuad2Blackout ? 0.20 : 0.36);
        map.setPaintProperty('base-satellite-layer', 'raster-brightness-min', 0.04);
        map.setPaintProperty('base-satellite-layer', 'raster-saturation', isQuad2Blackout ? -0.65 : -0.55);
        map.setPaintProperty('base-satellite-layer', 'raster-contrast', isQuad2Blackout ? 0.25 : 0.22);
        if (map.getLayer('nasa-viirs-layer')) {
          map.setPaintProperty('nasa-viirs-layer', 'raster-opacity', isQuad2Blackout ? 0.25 : 0.82);
          map.setPaintProperty('nasa-viirs-layer', 'raster-contrast', isQuad2Blackout ? 0.15 : 0.25);
          map.setPaintProperty('nasa-viirs-layer', 'raster-brightness-min', 0.05);
        }
      } else {
        // Daylight Optical Satellites: Maintain crystal-clear sub-meter imagery across all chapters (No cloudy MODIS haze)
        if (map.getLayer('base-satellite-layer')) {
          map.setPaintProperty('base-satellite-layer', 'raster-opacity', 1.0);
          map.setPaintProperty('base-satellite-layer', 'raster-brightness-max', 1.0);
          map.setPaintProperty('base-satellite-layer', 'raster-saturation', 0.12);
          map.setPaintProperty('base-satellite-layer', 'raster-contrast', 0.14);
        }
        if (map.getLayer('nasa-gibs-postflood-layer')) {
          map.removeLayer('nasa-gibs-postflood-layer');
        }
        if (map.getSource('nasa-gibs-postflood')) {
          map.removeSource('nasa-gibs-postflood');
        }
      }
    }

    // 0B. High-Resolution VIIRS DNB Settlement Radiance Halos (QUAD 02 Night Light Blooms)
    if (qId === 2) {
      const primaryHubCoords = scenarioData.multi_modal_corridors.road.start_coords;
      const features: any[] = [
        // 1. Primary Staging Command Hub (Always brightly lit: unflooded command base)
        {
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: toLngLat(primaryHubCoords)
          },
          properties: {
            is_staging_hub: true,
            is_blackout: false,
            name: scenarioData.multi_modal_corridors.road.start_hub || 'COMMAND BASE'
          }
        },
        // 2. Relief Centers / Staging Hubs
        ...reliefCenters.map(rc => ({
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: toLngLat([rc.latitude, rc.longitude])
          },
          properties: {
            is_staging_hub: true,
            is_blackout: false,
            name: rc.name
          }
        })),
        // 3. All Settlements / Villages
        ...villages.map(v => {
          const isSevered = v.is_isolated || v.blackout_detected || v.silent_distress || (v.priority_score || 0) >= 60;
          return {
            type: 'Feature',
            geometry: {
              type: 'Point',
              coordinates: toLngLat([v.latitude, v.longitude])
            },
            properties: {
              is_staging_hub: false,
              is_blackout: isQuad2Blackout && isSevered,
              name: v.name
            }
          };
        })
      ];

      const viirsGeoJSON = {
        type: 'FeatureCollection' as const,
        features
      };

      if (!map.getSource('viirs-radiance-source')) {
        map.addSource('viirs-radiance-source', {
          type: 'geojson',
          data: viirsGeoJSON
        });

        // Layer 1: Authentic micro-cluster city/village night-light outer ring (circle-radius: 3.5 to 6.5, blur: 0.45)
        map.addLayer({
          id: 'viirs-radiance-outer-layer',
          type: 'circle',
          source: 'viirs-radiance-source',
          paint: {
            'circle-radius': [
              'case',
              ['get', 'is_staging_hub'], 7.0,
              ['get', 'is_blackout'], 3.5,
              6.0
            ],
            'circle-color': [
              'case',
              ['get', 'is_staging_hub'], '#22C55E',
              ['get', 'is_blackout'], '#EF4444',
              '#F59E0B'
            ],
            'circle-opacity': [
              'case',
              ['get', 'is_staging_hub'], 0.90,
              ['get', 'is_blackout'], 0.05,
              0.88
            ],
            'circle-blur': 0.45
          }
        });

        // Layer 2: Core light bloom node (#FDE68A) (circle-radius: 1.5 to 3.5)
        map.addLayer({
          id: 'viirs-radiance-core-layer',
          type: 'circle',
          source: 'viirs-radiance-source',
          paint: {
            'circle-radius': [
              'case',
              ['get', 'is_staging_hub'], 3.5,
              ['get', 'is_blackout'], 1.5,
              3.0
            ],
            'circle-color': [
              'case',
              ['get', 'is_staging_hub'], '#86EFAC',
              ['get', 'is_blackout'], '#7F1D1D',
              '#FDE68A'
            ],
            'circle-opacity': [
              'case',
              ['get', 'is_staging_hub'], 0.95,
              ['get', 'is_blackout'], 0.05,
              0.92
            ],
            'circle-blur': 0.25
          }
        });
      } else {
        (map.getSource('viirs-radiance-source') as mapboxgl.GeoJSONSource).setData(viirsGeoJSON);
      }
    } else if (map.getSource('viirs-radiance-source')) {
      (map.getSource('viirs-radiance-source') as mapboxgl.GeoJSONSource).setData({
        type: 'FeatureCollection',
        features: []
      });
    }

    // 1. Narrow Dry-Season River Centerline (Visible in Chapter 01 Pre-Flood Baseline)
    const riverPoints = (SCENARIO_RIVERS[currentScenarioId] || SCENARIO_RIVERS.teesta).map(c => toLngLat(c));
    const showDryRiver = isBeforeFloodPhase;

    if (riverPoints.length > 1) {
      const riverGeoJSON = {
        type: 'Feature' as const,
        geometry: { type: 'LineString' as const, coordinates: riverPoints },
        properties: {}
      };

      if (!map.getSource('river-centerline-source')) {
        map.addSource('river-centerline-source', { type: 'geojson', data: riverGeoJSON });
        // Solid translucent river-blue base channel (Zero black casing underneath = zero black/cyan strobe)
        map.addLayer({
          id: 'river-base-line',
          type: 'line',
          source: 'river-centerline-source',
          layout: {
            'line-cap': 'round',
            'line-join': 'round'
          },
          paint: {
            'line-color': '#0EA5E9',
            'line-width': 7.0,
            'line-opacity': showDryRiver ? 0.55 : 0
          }
        });
        // Soft ice-blue dashed current stream advancing downstream smoothly
        map.addLayer({
          id: 'river-flow-line',
          type: 'line',
          source: 'river-centerline-source',
          layout: {
            'line-cap': 'round',
            'line-join': 'round'
          },
          paint: {
            'line-color': '#BAE6FD',
            'line-width': 2.5,
            'line-dasharray': [3, 6],
            'line-opacity': showDryRiver ? 0.75 : 0
          }
        });
      } else {
        (map.getSource('river-centerline-source') as mapboxgl.GeoJSONSource).setData(riverGeoJSON);
        if (map.getLayer('river-casing-layer')) {
          map.removeLayer('river-casing-layer');
        }
        if (map.getLayer('river-centerline-layer')) {
          map.removeLayer('river-centerline-layer');
        }
        if (!map.getLayer('river-base-line')) {
          map.addLayer({
            id: 'river-base-line',
            type: 'line',
            source: 'river-centerline-source',
            layout: { 'line-cap': 'round', 'line-join': 'round' },
            paint: {
              'line-color': '#0EA5E9',
              'line-width': 7.0,
              'line-opacity': showDryRiver ? 0.55 : 0
            }
          });
        } else {
          map.setPaintProperty('river-base-line', 'line-opacity', showDryRiver ? 0.55 : 0);
        }
        if (!map.getLayer('river-flow-line')) {
          map.addLayer({
            id: 'river-flow-line',
            type: 'line',
            source: 'river-centerline-source',
            layout: { 'line-cap': 'round', 'line-join': 'round' },
            paint: {
              'line-color': '#BAE6FD',
              'line-width': 2.5,
              'line-dasharray': [3, 6],
              'line-opacity': showDryRiver ? 0.75 : 0
            }
          });
        } else {
          map.setPaintProperty('river-flow-line', 'line-opacity', showDryRiver ? 0.75 : 0);
        }
      }
    }

    // Dynamic Satellite Terrain Contrast: Chapter 01 Dry vs Chapter 02 Wet Storm
    if (map.getLayer('base-satellite-layer') && qId !== 2) {
      if (chapterIdx === 1) {
        map.setPaintProperty('base-satellite-layer', 'raster-brightness-max', 1.0);
        map.setPaintProperty('base-satellite-layer', 'raster-contrast', 0.16);
      } else if (isBeforeFloodPhase) {
        map.setPaintProperty('base-satellite-layer', 'raster-brightness-max', 1.0);
        map.setPaintProperty('base-satellite-layer', 'raster-contrast', 0.14);
        map.setPaintProperty('base-satellite-layer', 'raster-saturation', 0.12);
      }
    }

    // 2. Progressive Two-Stage Inundation Geometry & Physical Expanded Flood Surge Polygon
    // Strictly ZERO flood polygons during Chapter 01 and Chapter 02 Cue 1 (Breach Origin)
    // Chapter 03: Floodwater polygons are shown ONLY on QUAD 01 (Optical Flood Extent)
    const isCh3 = isSimulating && chapterIdx === 2;
    const allowFloodSurge = isCh3 ? qId === 1 : (qId === 1 || qId === 4 || is4QuadGridPhase);
    const showStage1 = allowFloodSurge && !isBeforeFloodPhase && (!isSimulating || chapterIdx > 1 || beatIdx >= 1);
    const showStage2 = allowFloodSurge && !isBeforeFloodPhase && (!isSimulating || chapterIdx > 1 || beatIdx >= 2);

    const nowCurrentMs = performance.now();
    if (isSimulating && chapterIdx === 1) {
      if (beatIdx >= 1 && !ch2Stage1StartRef.current) {
        ch2Stage1StartRef.current = nowCurrentMs;
      }
      if (beatIdx >= 2 && !ch2Stage2StartRef.current) {
        ch2Stage2StartRef.current = nowCurrentMs;
      }
    }

    const elapsed1 = ch2Stage1StartRef.current ? Math.max(0, nowCurrentMs - ch2Stage1StartRef.current) : 0;
    const elapsed2 = ch2Stage2StartRef.current ? Math.max(0, nowCurrentMs - ch2Stage2StartRef.current) : 0;

    // Physical Multi-Bend Flood Surge Polygon (widens river channel by 3.5x across valley floor)
    let floodSurgeOpacity = 0;
    if (showStage1) {
      if (isSimulating && chapterIdx === 1) {
        floodSurgeOpacity = Math.min(0.68, (elapsed1 / 1400) * 0.68);
      } else {
        floodSurgeOpacity = 0.68;
      }
    }

    const riverCoordsRaw = SCENARIO_RIVERS[currentScenarioId] || SCENARIO_RIVERS.teesta;
    const expandedFloodRing = MapEffectsEngine.generateExpandedRiverPolygon(riverCoordsRaw, 0.012);

    const postFloodWaterGeoJSON = {
      type: 'FeatureCollection' as const,
      features: showStage1 && expandedFloodRing.length > 0 ? [
        {
          type: 'Feature' as const,
          geometry: {
            type: 'Polygon' as const,
            coordinates: expandedFloodRing
          },
          properties: {}
        }
      ] : []
    };

    if (!map.getSource('post-flood-water-source')) {
      map.addSource('post-flood-water-source', { type: 'geojson', data: postFloodWaterGeoJSON });
      map.addLayer({
        id: 'post-flood-water-polygon',
        type: 'fill',
        source: 'post-flood-water-source',
        paint: {
          'fill-color': qId === 2 ? '#2A201A' : '#0369A1',
          'fill-opacity': floodSurgeOpacity
        }
      });
      map.addLayer({
        id: 'post-flood-wavefront-edge',
        type: 'line',
        source: 'post-flood-water-source',
        paint: {
          'line-color': '#38BDF8',
          'line-width': 3.5,
          'line-opacity': floodSurgeOpacity > 0 ? 0.95 : 0
        }
      });
      map.addLayer({
        id: 'post-flood-danger-boundary',
        type: 'line',
        source: 'post-flood-water-source',
        paint: {
          'line-color': '#EF4444',
          'line-width': 2,
          'line-dasharray': [3, 2],
          'line-opacity': floodSurgeOpacity > 0 ? 0.95 : 0
        }
      });
    } else {
      (map.getSource('post-flood-water-source') as mapboxgl.GeoJSONSource).setData(postFloodWaterGeoJSON);
      if (map.getLayer('post-flood-water-polygon')) {
        map.setPaintProperty('post-flood-water-polygon', 'fill-color', qId === 2 ? '#2A201A' : '#0369A1');
        map.setPaintProperty('post-flood-water-polygon', 'fill-opacity', floodSurgeOpacity);
      }
      if (map.getLayer('post-flood-wavefront-edge')) {
        map.setPaintProperty('post-flood-wavefront-edge', 'line-opacity', floodSurgeOpacity > 0 ? 0.95 : 0);
      }
      if (map.getLayer('post-flood-danger-boundary')) {
        map.setPaintProperty('post-flood-danger-boundary', 'line-opacity', floodSurgeOpacity > 0 ? 0.95 : 0);
      }
    }

    // Secondary Lowland & SAR Inundation Polygons
    let stage1Opacity = 0;
    let stage2Opacity = 0;
    if (showStage1) {
      stage1Opacity = isSimulating && chapterIdx === 1 ? Math.min(0.58, (elapsed1 / 1400) * 0.58) : (qId === 2 ? 0.45 : 0.58);
    }
    if (showStage2) {
      stage2Opacity = isSimulating && chapterIdx === 1 ? Math.min(0.64, (elapsed2 / 1400) * 0.64) : (qId === 2 ? 0.55 : 0.64);
    }

    const splitIdx = sarPolygons.length === 5 ? 3 : Math.max(1, Math.ceil(sarPolygons.length / 2));
    const stage1Polys = sarPolygons.slice(0, splitIdx);
    const stage2Polys = sarPolygons.slice(splitIdx);

    const sarStage1GeoJSON = {
      type: 'FeatureCollection' as const,
      features: stage1Polys.map(poly => ({
        type: 'Feature' as const,
        geometry: {
          type: 'Polygon' as const,
          coordinates: [poly.coordinates.map(p => toLngLat(p))]
        },
        properties: {}
      }))
    };

    const sarStage2GeoJSON = {
      type: 'FeatureCollection' as const,
      features: stage2Polys.map(poly => ({
        type: 'Feature' as const,
        geometry: {
          type: 'Polygon' as const,
          coordinates: [poly.coordinates.map(p => toLngLat(p))]
        },
        properties: {}
      }))
    };

    if (sarPolygons && sarPolygons.length > 0 && showStage1) {
      if (!map.getSource('sar-source')) {
        map.addSource('sar-source', { type: 'geojson', data: sarStage1GeoJSON });
        map.addLayer({
          id: 'inundation-stage-1-channel',
          type: 'fill',
          source: 'sar-source',
          paint: {
            'fill-color': qId === 2 ? '#2A201A' : '#1E3A5F',
            'fill-opacity': stage1Opacity
          }
        });
      } else {
        (map.getSource('sar-source') as mapboxgl.GeoJSONSource).setData(sarStage1GeoJSON);
        if (map.getLayer('inundation-stage-1-channel')) {
          map.setPaintProperty('inundation-stage-1-channel', 'fill-color', qId === 2 ? '#2A201A' : '#1E3A5F');
          map.setPaintProperty('inundation-stage-1-channel', 'fill-opacity', stage1Opacity);
        }
      }
    } else if (map.getSource('sar-source')) {
      (map.getSource('sar-source') as mapboxgl.GeoJSONSource).setData({ type: 'FeatureCollection', features: [] });
    }

    if (sarPolygons && sarPolygons.length > 0 && showStage2) {
      if (!map.getSource('sar-stage2-source')) {
        map.addSource('sar-stage2-source', { type: 'geojson', data: sarStage2GeoJSON });
        map.addLayer({
          id: 'inundation-stage-2-bazaar',
          type: 'fill',
          source: 'sar-stage2-source',
          paint: {
            'fill-color': qId === 2 ? '#1E1E28' : '#0F2942',
            'fill-opacity': stage2Opacity
          }
        });
      } else {
        (map.getSource('sar-stage2-source') as mapboxgl.GeoJSONSource).setData(sarStage2GeoJSON);
        if (map.getLayer('inundation-stage-2-bazaar')) {
          map.setPaintProperty('inundation-stage-2-bazaar', 'fill-color', qId === 2 ? '#1E1E28' : '#0F2942');
          map.setPaintProperty('inundation-stage-2-bazaar', 'fill-opacity', stage2Opacity);
        }
      }
    } else if (map.getSource('sar-stage2-source')) {
      (map.getSource('sar-stage2-source') as mapboxgl.GeoJSONSource).setData({ type: 'FeatureCollection', features: [] });
    }

    // =========================================================================
    // EXPLICIT CRIMSON RED (#EF4444) TACTICAL DAMAGE OVERLAYS (Chapter 02 Line 3)
    // 3 Overlays Staggered: 1) Submerged Bridges (0ms) -> 2) Cliff Cutoffs (400ms) -> 3) Bazaar Encirclement (800ms)
    // =========================================================================
    const allowDamageOverlays = isCh3 ? qId === 1 : (!isBeforeFloodPhase);
    const showBridgeOverlays = allowDamageOverlays && !isBeforeFloodPhase && (!isSimulating || chapterIdx > 1 || beatIdx >= 2);
    const showCliffDanger = allowDamageOverlays && !isBeforeFloodPhase && (!isSimulating || chapterIdx > 1 || beatIdx >= 3 || (beatIdx === 2 && elapsed2 >= 400));
    const showBazaarDanger = allowDamageOverlays && !isBeforeFloodPhase && (!isSimulating || chapterIdx > 1 || beatIdx >= 3 || (beatIdx === 2 && elapsed2 >= 800));

    // 1. Submerged Riverbed Bridges (Thick crimson red #EF4444, line-width: 7 severed segments)
    const bridgeSpansFeatures: any[] = [];
    if (showBridgeOverlays) {
      if (breachMeta.primaryBridgeCoords) {
        const pLL = toLngLat(breachMeta.primaryBridgeCoords);
        bridgeSpansFeatures.push({
          type: 'Feature' as const,
          geometry: {
            type: 'LineString' as const,
            coordinates: [
              [pLL[0] - 0.0035, pLL[1] + 0.001],
              [pLL[0] + 0.0035, pLL[1] - 0.001]
            ]
          },
          properties: {}
        });
      }
      if (breachMeta.secondaryBridgeCoords) {
        const sLL = toLngLat(breachMeta.secondaryBridgeCoords);
        bridgeSpansFeatures.push({
          type: 'Feature' as const,
          geometry: {
            type: 'LineString' as const,
            coordinates: [
              [sLL[0] - 0.0035, sLL[1] + 0.001],
              [sLL[0] + 0.0035, sLL[1] - 0.001]
            ]
          },
          properties: {}
        });
      }
    }

    const bridgeSpansGeoJSON = {
      type: 'FeatureCollection' as const,
      features: bridgeSpansFeatures
    };

    if (!map.getSource('submerged-bridge-spans-source')) {
      map.addSource('submerged-bridge-spans-source', { type: 'geojson', data: bridgeSpansGeoJSON });
      map.addLayer({
        id: 'submerged-bridge-spans-layer',
        type: 'line',
        source: 'submerged-bridge-spans-source',
        paint: {
          'line-color': '#EF4444',
          'line-width': 7,
          'line-opacity': showBridgeOverlays ? 1.0 : 0
        }
      });
    } else {
      (map.getSource('submerged-bridge-spans-source') as mapboxgl.GeoJSONSource).setData(bridgeSpansGeoJSON);
      if (map.getLayer('submerged-bridge-spans-layer')) {
        map.setPaintProperty('submerged-bridge-spans-layer', 'line-opacity', showBridgeOverlays ? 1.0 : 0);
      }
    }

    // 2. Cliff / Landslide Cut-Off Danger Polygons & Perimeter Lines (400ms stagger)
    const cliffDangerPolys = (breachMeta.cliffCutoffLines || []).map(line => ({
      type: 'Feature' as const,
      geometry: {
        type: 'Polygon' as const,
        coordinates: MapEffectsEngine.generateLineBufferPolygon(line, 0.0035)
      },
      properties: {}
    }));

    const cliffLinesFeatures = (breachMeta.cliffCutoffLines || []).map(line => ({
      type: 'Feature' as const,
      geometry: {
        type: 'LineString' as const,
        coordinates: line.map(pt => toLngLat(pt))
      },
      properties: {}
    }));

    const cliffHazardGeoJSON = {
      type: 'FeatureCollection' as const,
      features: showCliffDanger ? cliffDangerPolys : []
    };

    const cliffLinesGeoJSON = {
      type: 'FeatureCollection' as const,
      features: showCliffDanger ? cliffLinesFeatures : []
    };

    if (!map.getSource('cliff-hazard-polygons-source')) {
      map.addSource('cliff-hazard-polygons-source', { type: 'geojson', data: cliffHazardGeoJSON });
      map.addLayer({
        id: 'cliff-hazard-polygons-layer',
        type: 'fill',
        source: 'cliff-hazard-polygons-source',
        paint: {
          'fill-color': '#EF4444',
          'fill-opacity': showCliffDanger ? 0.34 : 0
        }
      });
    } else {
      (map.getSource('cliff-hazard-polygons-source') as mapboxgl.GeoJSONSource).setData(cliffHazardGeoJSON);
      if (map.getLayer('cliff-hazard-polygons-layer')) {
        map.setPaintProperty('cliff-hazard-polygons-layer', 'fill-opacity', showCliffDanger ? 0.34 : 0);
      }
    }

    if (!map.getSource('cliff-cutoff-source')) {
      map.addSource('cliff-cutoff-source', { type: 'geojson', data: cliffLinesGeoJSON });
      map.addLayer({
        id: 'cliff-cutoff-layer',
        type: 'line',
        source: 'cliff-cutoff-source',
        paint: {
          'line-color': '#EF4444',
          'line-width': 3,
          'line-dasharray': [2, 2],
          'line-opacity': showCliffDanger ? 0.95 : 0
        }
      });
    } else {
      (map.getSource('cliff-cutoff-source') as mapboxgl.GeoJSONSource).setData(cliffLinesGeoJSON);
      if (map.getLayer('cliff-cutoff-layer')) {
        map.setPaintProperty('cliff-cutoff-layer', 'line-opacity', showCliffDanger ? 0.95 : 0);
      }
    }

    // 3. Isolated Town Bazaar Perimeter (Red Encirclement Ring & Containment Polygon, 800ms stagger)
    const bazaarRing = breachMeta.bazaarCoords ? MapEffectsEngine.generateCirclePolygon(toLngLat(breachMeta.bazaarCoords), 0.0055, 24) : [];
    const bazaarGeoJSON = {
      type: 'FeatureCollection' as const,
      features: showBazaarDanger && bazaarRing.length > 0 ? [
        {
          type: 'Feature' as const,
          geometry: {
            type: 'Polygon' as const,
            coordinates: bazaarRing
          },
          properties: {}
        }
      ] : []
    };

    if (!map.getSource('bazaar-containment-source')) {
      map.addSource('bazaar-containment-source', { type: 'geojson', data: bazaarGeoJSON });
      map.addLayer({
        id: 'bazaar-containment-fill',
        type: 'fill',
        source: 'bazaar-containment-source',
        paint: {
          'fill-color': '#EF4444',
          'fill-opacity': showBazaarDanger ? 0.25 : 0
        }
      });
      map.addLayer({
        id: 'bazaar-containment-line',
        type: 'line',
        source: 'bazaar-containment-source',
        paint: {
          'line-color': '#EF4444',
          'line-width': 3.5,
          'line-opacity': showBazaarDanger ? 0.95 : 0
        }
      });
    } else {
      (map.getSource('bazaar-containment-source') as mapboxgl.GeoJSONSource).setData(bazaarGeoJSON);
      if (map.getLayer('bazaar-containment-fill')) {
        map.setPaintProperty('bazaar-containment-fill', 'fill-opacity', showBazaarDanger ? 0.25 : 0);
      }
      if (map.getLayer('bazaar-containment-line')) {
        map.setPaintProperty('bazaar-containment-line', 'line-opacity', showBazaarDanger ? 0.95 : 0);
      }
    }

    // 2. Multi-Modal Corridors (Roadways, Railways, Boat, Air Rescue)
    // Displayed on Quad 01 (Daylight Optical, except during Ch 3 where Quad 01 is flood extent only), Quad 04 (Route Cascade, strictly locked to beatIdx >= 3 in Ch 3), and ALL quadrants during Chapter 06
    const showCorridors = isCh3
      ? (qId === 4 && beatIdx >= 3)
      : ((qId === 1 && !isCh3) || qId === 4 || is4QuadGridPhase);

    const roadCoords = scenarioData.multi_modal_corridors.road.coordinates.map(c => toLngLat(c));
    const railCoords = scenarioData.multi_modal_corridors.rail.coordinates.map(c => toLngLat(c));
    const boatCoords = scenarioData.multi_modal_corridors.boat?.coordinates?.map(c => toLngLat(c)) || [];
    const airDispatchCoords = scenarioData.multi_modal_corridors.air.dispatch_path.map(c => toLngLat(c));

    // Progressive draw-in calculation for Beat 6 (00:57 – 01:05) over 1,400ms
    const drawProgress = isOrangeAlternatePhase ? Math.min(1.0, Math.max(0.1, chapterProgress * 1.5)) : 1.0;
    const orangePulse = isOrangeAlternatePhase
      ? 0.75 + 0.25 * Math.sin(chapterProgress * Math.PI * 6)
      : 1.0;

    const nowTimeMs = performance.now();
    const nowSecTime = nowTimeMs / 1000;

    // Track Chapter 01 Roadway (Line 2) and Railway (Line 3) progressive laser draw start times
    if (isSimulating && chapterIdx === 0) {
      if (beatIdx >= 1 && !ch1RoadDrawStartRef.current) {
        ch1RoadDrawStartRef.current = nowTimeMs;
      }
      if (beatIdx >= 2 && !ch1RailDrawStartRef.current) {
        ch1RailDrawStartRef.current = nowTimeMs;
      }
    }

    // Track Chapter 05 progressive route draw start times (1,400ms duration per corridor)
    if (isSimulating && chapterIdx === 4) {
      if (beatIdx >= 0 && !ch5RailDrawStartRef.current) {
        ch5RailDrawStartRef.current = nowTimeMs;
      }
      if (beatIdx >= 1 && !ch5BoatDrawStartRef.current) {
        ch5BoatDrawStartRef.current = nowTimeMs;
      }
      if (beatIdx >= 2 && !ch5AirDrawStartRef.current) {
        ch5AirDrawStartRef.current = nowTimeMs;
      }
    }

    const ch1RoadProgress = (isSimulating && chapterIdx === 0)
      ? (beatIdx < 1 ? 0 : ch1RoadDrawStartRef.current ? Math.min(1.0, Math.max(0, (nowTimeMs - ch1RoadDrawStartRef.current) / 1600)) : 1.0)
      : 1.0;

    const ch1RailProgress = (isSimulating && chapterIdx === 0)
      ? (beatIdx < 2 ? 0 : ch1RailDrawStartRef.current ? Math.min(1.0, Math.max(0, (nowTimeMs - ch1RailDrawStartRef.current) / 1600)) : 1.0)
      : 1.0;

    const ch5RailProgress = (isSimulating && chapterIdx === 4)
      ? (ch5RailDrawStartRef.current ? Math.min(1.0, Math.max(0.04, (nowTimeMs - ch5RailDrawStartRef.current) / 1600)) : 1.0)
      : 1.0;

    const ch5BoatProgress = (isSimulating && chapterIdx === 4)
      ? (beatIdx < 1 ? 0 : ch5BoatDrawStartRef.current ? Math.min(1.0, Math.max(0.04, (nowTimeMs - ch5BoatDrawStartRef.current) / 1600)) : 1.0)
      : 1.0;

    const ch5AirProgress = (isSimulating && chapterIdx === 4)
      ? (beatIdx < 2 ? 0 : ch5AirDrawStartRef.current ? Math.min(1.0, Math.max(0.04, (nowTimeMs - ch5AirDrawStartRef.current) / 1600)) : 1.0)
      : 1.0;

    const renderedRoadCoords = (isSimulating && chapterIdx === 0)
      ? (beatIdx < 1 ? [] : MapEffectsEngine.interpolateProgressiveRoute(roadCoords, ch1RoadProgress))
      : roadCoords;

    const renderedRailCoords = isOrangeAlternatePhase
      ? MapEffectsEngine.interpolateProgressiveRoute(railCoords, ch5RailProgress)
      : (isSimulating && chapterIdx === 0)
        ? (beatIdx < 2 ? [] : MapEffectsEngine.interpolateProgressiveRoute(railCoords, ch1RailProgress))
        : railCoords;

    const renderedBoatCoords = isOrangeAlternatePhase
      ? (beatIdx >= 1 ? MapEffectsEngine.interpolateProgressiveRoute(boatCoords, ch5BoatProgress) : [])
      : boatCoords;

    const renderedAirCoords = isOrangeAlternatePhase
      ? (beatIdx >= 2 ? MapEffectsEngine.interpolateProgressiveRoute(airDispatchCoords, ch5AirProgress) : [])
      : airDispatchCoords;

    // Marching-ants phase shift at 60fps for Chapter 6 and active corridors
    const marchingDashArray = MapEffectsEngine.getMarchingDashArray(performance.now());

    // 1. Multi-Lane National Highway Diagram (3 Layered Mapbox Vector Layers)
    let roadColor = '#22C55E';
    let roadOpacity = 1.0;

    const isRoadHiddenCh1 = isSimulating && chapterIdx === 0 && beatIdx < 1;
    const isRailHiddenCh1 = isSimulating && chapterIdx === 0 && beatIdx < 2;

    if (isSimulating) {
      if (chapterIdx === 0) {
        roadColor = '#22C55E';
        roadOpacity = isRoadHiddenCh1 ? 0.0 : 1.0;
      } else if (chapterIdx === 1) {
        roadColor = '#22C55E';
        roadOpacity = 0.65;
      } else if (chapterIdx === 2) {
        roadColor = '#EF4444';
        roadOpacity = (qId === 4 && beatIdx >= 3) ? 1.0 : 0.0;
      } else if (chapterIdx === 3) {
        // CHAPTER 04: Highway Focus
        const isBlocked = isRedBlockedPhase || isRoadPermanentlyBlocked;
        roadColor = isBlocked ? '#EF4444' : '#22C55E';
        roadOpacity = isGreenCountdownPhase
          ? Math.max(0.75, Math.min(1.0, 0.875 + 0.125 * Math.sin(nowSecTime * (2 * Math.PI / 3.6))))
          : 1.0;
      } else if (chapterIdx === 4) {
        // CHAPTER 05: Dimmed blocked highway behind alternate corridors
        roadColor = '#EF4444';
        roadOpacity = beatIdx === 0 ? 0.35 : beatIdx === 1 ? 0.25 : 0.20;
      } else if (is4QuadGridPhase) {
        roadColor = '#EF4444';
        roadOpacity = 0.92;
      }
    }

    const roadCasingOpacity = roadOpacity > 0 ? (isSimulating && chapterIdx === 4 ? roadOpacity * 0.9 : 0.95) : 0;
    const roadDividerOpacity = roadOpacity > 0 ? (isSimulating && chapterIdx === 4 ? roadOpacity * 0.8 : Math.min(roadOpacity, 0.92)) : 0;

    if (showCorridors && renderedRoadCoords.length > 1) {
      const roadGeoJSON = {
        type: 'Feature' as const,
        geometry: { type: 'LineString' as const, coordinates: renderedRoadCoords },
        properties: {}
      };

      // Clean up legacy layer IDs if present
      if (map.getLayer('roadway-casing-layer')) map.removeLayer('roadway-casing-layer');
      if (map.getLayer('roadway-corridor-layer')) map.removeLayer('roadway-corridor-layer');

      if (!map.getSource('roadway-corridor-source')) {
        map.addSource('roadway-corridor-source', { type: 'geojson', data: roadGeoJSON });
        // Layer 1 (nh-shoulder-casing): Dark tarmac shoulder casing (line-width: 10)
        map.addLayer({
          id: 'nh-shoulder-casing',
          type: 'line',
          source: 'roadway-corridor-source',
          layout: { 'line-cap': 'butt', 'line-join': 'round' },
          paint: {
            'line-color': '#090A0D',
            'line-width': 10.0,
            'line-opacity': roadCasingOpacity
          }
        });
        // Layer 2 (nh-asphalt-body): Operational emerald or severed crimson ribbon (line-width: 6)
        map.addLayer({
          id: 'nh-asphalt-body',
          type: 'line',
          source: 'roadway-corridor-source',
          layout: { 'line-cap': 'butt', 'line-join': 'round' },
          paint: {
            'line-color': roadColor,
            'line-width': 6.0,
            'line-opacity': roadOpacity
          }
        });
        // Layer 3 (nh-center-divider): Crisp white lane divider dashes
        map.addLayer({
          id: 'nh-center-divider',
          type: 'line',
          source: 'roadway-corridor-source',
          layout: { 'line-cap': 'butt', 'line-join': 'round' },
          paint: {
            'line-color': '#FFFFFF',
            'line-width': 1.5,
            'line-dasharray': [3, 3],
            'line-opacity': roadDividerOpacity
          }
        });
      } else {
        (map.getSource('roadway-corridor-source') as mapboxgl.GeoJSONSource).setData(roadGeoJSON);
        if (!map.getLayer('nh-shoulder-casing')) {
          map.addLayer({
            id: 'nh-shoulder-casing',
            type: 'line',
            source: 'roadway-corridor-source',
            layout: { 'line-cap': 'butt', 'line-join': 'round' },
            paint: {
              'line-color': '#090A0D',
              'line-width': 10.0,
              'line-opacity': roadCasingOpacity
            }
          });
          map.addLayer({
            id: 'nh-asphalt-body',
            type: 'line',
            source: 'roadway-corridor-source',
            layout: { 'line-cap': 'butt', 'line-join': 'round' },
            paint: {
              'line-color': roadColor,
              'line-width': 6.0,
              'line-opacity': roadOpacity
            }
          });
          map.addLayer({
            id: 'nh-center-divider',
            type: 'line',
            source: 'roadway-corridor-source',
            layout: { 'line-cap': 'butt', 'line-join': 'round' },
            paint: {
              'line-color': '#FFFFFF',
              'line-width': 1.5,
              'line-dasharray': [3, 3],
              'line-opacity': roadDividerOpacity
            }
          });
        } else {
          map.setPaintProperty('nh-shoulder-casing', 'line-width', 10.0);
          map.setPaintProperty('nh-shoulder-casing', 'line-opacity', roadCasingOpacity);
          map.setPaintProperty('nh-asphalt-body', 'line-color', roadColor);
          map.setPaintProperty('nh-asphalt-body', 'line-width', 6.0);
          map.setPaintProperty('nh-asphalt-body', 'line-opacity', roadOpacity);
          map.setPaintProperty('nh-center-divider', 'line-opacity', roadDividerOpacity);
        }
      }
    } else if (map.getSource('roadway-corridor-source')) {
      (map.getSource('roadway-corridor-source') as mapboxgl.GeoJSONSource).setData({
        type: 'FeatureCollection',
        features: []
      });
    }

    // 2. Google Maps-Style Railway Track (3 Layered Mapbox Vector Layers)
    let railColor = '#E2E8F0';
    let railOpacity = 1.0;
    let railSteelWidth = 5.5;

    if (isSimulating) {
      if (chapterIdx === 0) {
        railColor = '#E2E8F0';
        railOpacity = isRailHiddenCh1 ? 0.0 : 1.0;
      } else if (chapterIdx === 1) {
        railColor = '#E2E8F0';
        railOpacity = 0.60;
      } else if (chapterIdx === 2) {
        railColor = '#F59E0B';
        railOpacity = (qId === 4 && beatIdx >= 3) ? 1.0 : 0.0;
      } else if (chapterIdx === 3) {
        // CHAPTER 04: Hidden
        railOpacity = 0.0;
      } else if (chapterIdx === 4) {
        // CHAPTER 05: Sentence 1 illuminates ONLY Railway
        railColor = '#F59E0B';
        if (beatIdx === 0) {
          railOpacity = 1.0;
          railSteelWidth = 6.5; // 1.15x stroke
        } else if (beatIdx === 1) {
          railOpacity = 0.35; // Dimmed
        } else {
          railOpacity = 0.25; // Dimmed
        }
      } else if (is4QuadGridPhase) {
        railColor = isRailwayArrived ? '#22C55E' : '#F59E0B';
        railOpacity = 1.0;
      }
    }

    const railCasingOpacity = railOpacity > 0 ? (isSimulating && chapterIdx === 4 && beatIdx > 0 ? railOpacity * 0.9 : 0.95) : 0;
    const railTiesOpacity = railOpacity > 0 ? (isSimulating && chapterIdx === 4 && beatIdx > 0 ? railOpacity * 0.85 : 0.95) : 0;

    if (showCorridors && renderedRailCoords.length > 1) {
      const railGeoJSON = {
        type: 'Feature' as const,
        geometry: { type: 'LineString' as const, coordinates: renderedRailCoords },
        properties: {}
      };

      // Clean up legacy layer IDs if present
      if (map.getLayer('railway-casing-layer')) map.removeLayer('railway-casing-layer');
      if (map.getLayer('railway-corridor-layer')) map.removeLayer('railway-corridor-layer');

      if (!map.getSource('railway-corridor-source')) {
        map.addSource('railway-corridor-source', { type: 'geojson', data: railGeoJSON });
        // Layer 1 (rail-ballast-casing): Dark obsidian roadbed (line-width: 10)
        map.addLayer({
          id: 'rail-ballast-casing',
          type: 'line',
          source: 'railway-corridor-source',
          layout: { 'line-cap': 'butt', 'line-join': 'round' },
          paint: {
            'line-color': '#090A0D',
            'line-width': 10.0,
            'line-opacity': railCasingOpacity
          }
        });
        // Layer 2 (rail-steel-rails): Crisp light-silver / warm-amber double rail track (line-width: 5.5 or 6.5)
        map.addLayer({
          id: 'rail-steel-rails',
          type: 'line',
          source: 'railway-corridor-source',
          layout: { 'line-cap': 'butt', 'line-join': 'round' },
          paint: {
            'line-color': railColor,
            'line-width': railSteelWidth,
            'line-opacity': railOpacity
          }
        });
        // Layer 3 (rail-sleeper-ties): Dark perpendicular sleeper cross-ties creating |—|—|—|—| (line-width: 8, dash: [0.35, 1.30])
        map.addLayer({
          id: 'rail-sleeper-ties',
          type: 'line',
          source: 'railway-corridor-source',
          layout: { 'line-cap': 'butt', 'line-join': 'round' },
          paint: {
            'line-color': '#090A0D',
            'line-width': 8.0,
            'line-dasharray': [0.35, 1.30],
            'line-opacity': railTiesOpacity
          }
        });
      } else {
        (map.getSource('railway-corridor-source') as mapboxgl.GeoJSONSource).setData(railGeoJSON);
        if (!map.getLayer('rail-ballast-casing')) {
          map.addLayer({
            id: 'rail-ballast-casing',
            type: 'line',
            source: 'railway-corridor-source',
            layout: { 'line-cap': 'butt', 'line-join': 'round' },
            paint: {
              'line-color': '#090A0D',
              'line-width': 10.0,
              'line-opacity': railCasingOpacity
            }
          });
          map.addLayer({
            id: 'rail-steel-rails',
            type: 'line',
            source: 'railway-corridor-source',
            layout: { 'line-cap': 'butt', 'line-join': 'round' },
            paint: {
              'line-color': railColor,
              'line-width': railSteelWidth,
              'line-opacity': railOpacity
            }
          });
          map.addLayer({
            id: 'rail-sleeper-ties',
            type: 'line',
            source: 'railway-corridor-source',
            layout: { 'line-cap': 'butt', 'line-join': 'round' },
            paint: {
              'line-color': '#090A0D',
              'line-width': 8.0,
              'line-dasharray': [0.35, 1.30],
              'line-opacity': railTiesOpacity
            }
          });
        } else {
          map.setPaintProperty('rail-ballast-casing', 'line-width', 10.0);
          map.setPaintProperty('rail-ballast-casing', 'line-opacity', railCasingOpacity);
          map.setPaintProperty('rail-steel-rails', 'line-color', railColor);
          map.setPaintProperty('rail-steel-rails', 'line-width', railSteelWidth);
          map.setPaintProperty('rail-steel-rails', 'line-opacity', railOpacity);
          map.setPaintProperty('rail-sleeper-ties', 'line-width', 8.0);
          map.setPaintProperty('rail-sleeper-ties', 'line-dasharray', [0.35, 1.30]);
          map.setPaintProperty('rail-sleeper-ties', 'line-opacity', railTiesOpacity);
        }
      }
    } else if (map.getSource('railway-corridor-source')) {
      (map.getSource('railway-corridor-source') as mapboxgl.GeoJSONSource).setData({
        type: 'FeatureCollection',
        features: []
      });
    }

    // 3. Waterway / NDRF Boat Channel (8px casing + 4.5px/5.2px cyan-aqua [06B6D4] dashed core [4, 3])
    let boatColor = '#06B6D4';
    let boatOpacity = 0.0;
    let boatCoreWidth = 4.5;

    if (isSimulating) {
      if (chapterIdx <= 1) {
        boatOpacity = 0.0;
      } else if (chapterIdx === 2) {
        boatColor = '#06B6D4';
        boatOpacity = (qId === 4 && beatIdx >= 3) ? 1.0 : 0.0;
      } else if (chapterIdx === 3) {
        // CHAPTER 04: Hidden
        boatOpacity = 0.0;
      } else if (chapterIdx === 4) {
        // CHAPTER 05: Sentence 2 illuminates ONLY Boat
        boatColor = '#06B6D4';
        if (beatIdx === 0) {
          boatOpacity = 0.0;
        } else if (beatIdx === 1) {
          boatOpacity = 1.0;
          boatCoreWidth = 5.2; // 1.15x stroke
        } else {
          boatOpacity = 0.35; // Dimmed
        }
      } else if (is4QuadGridPhase) {
        boatColor = '#22C55E';
        boatOpacity = 1.0;
        boatCoreWidth = 5.0;
      }
    } else {
      boatOpacity = 1.0;
    }

    const boatCasingOpacity = boatOpacity > 0 ? (isSimulating && chapterIdx === 4 && beatIdx > 1 ? boatOpacity * 0.9 : 0.95) : 0;
    const boatDash = is4QuadGridPhase ? marchingDashArray : [4, 3];

    if (showCorridors && renderedBoatCoords.length > 1) {
      const boatGeoJSON = {
        type: 'Feature' as const,
        geometry: { type: 'LineString' as const, coordinates: renderedBoatCoords },
        properties: {}
      };

      if (!map.getSource('boat-corridor-source')) {
        map.addSource('boat-corridor-source', { type: 'geojson', data: boatGeoJSON });
        map.addLayer({
          id: 'boat-casing-layer',
          type: 'line',
          source: 'boat-corridor-source',
          paint: {
            'line-color': '#090A0D',
            'line-width': 9.0,
            'line-opacity': boatCasingOpacity
          }
        });
        map.addLayer({
          id: 'boat-corridor-layer',
          type: 'line',
          source: 'boat-corridor-source',
          paint: {
            'line-color': boatColor,
            'line-width': 5.0,
            'line-dasharray': [4, 3],
            'line-opacity': boatOpacity
          }
        });
      } else {
        (map.getSource('boat-corridor-source') as mapboxgl.GeoJSONSource).setData(boatGeoJSON);
        map.setPaintProperty('boat-casing-layer', 'line-width', 9.0);
        map.setPaintProperty('boat-casing-layer', 'line-opacity', boatCasingOpacity);
        map.setPaintProperty('boat-corridor-layer', 'line-color', boatColor);
        map.setPaintProperty('boat-corridor-layer', 'line-width', 5.0);
        map.setPaintProperty('boat-corridor-layer', 'line-dasharray', [4, 3]);
        map.setPaintProperty('boat-corridor-layer', 'line-opacity', boatOpacity);
      }
    } else if (map.getSource('boat-corridor-source')) {
      (map.getSource('boat-corridor-source') as mapboxgl.GeoJSONSource).setData({
        type: 'FeatureCollection',
        features: []
      });
    }

    // 4. Airway Trajectory Vector (8px casing + 4px/4.6px lime-emerald [#4ADE80] dotted path [2, 3])
    let airColor = '#4ADE80';
    let airOpacity = 0.0;
    let airCoreWidth = 4.0;

    if (isSimulating) {
      if (chapterIdx <= 1) {
        airOpacity = 0.0;
      } else if (chapterIdx === 2) {
        airColor = '#4ADE80';
        airOpacity = (qId === 4 && beatIdx >= 3) ? 1.0 : 0.0;
      } else if (chapterIdx === 3) {
        // CHAPTER 04: Hidden
        airOpacity = 0.0;
      } else if (chapterIdx === 4) {
        // CHAPTER 05: Sentence 3 illuminates ONLY Airway
        airColor = '#4ADE80';
        if (beatIdx >= 2) {
          airOpacity = 1.0;
          airCoreWidth = 4.6; // 1.15x stroke
        } else {
          airOpacity = 0.0;
        }
      } else if (is4QuadGridPhase) {
        airColor = '#22C55E';
        airOpacity = 1.0;
        airCoreWidth = 4.2;
      }
    } else {
      airOpacity = 1.0;
    }

    const airCasingOpacity = airOpacity > 0 ? 0.95 : 0;
    const airDash = [2, 3];

    if (showCorridors && renderedAirCoords.length > 1) {
      const airGeoJSON = {
        type: 'Feature' as const,
        geometry: { type: 'LineString' as const, coordinates: renderedAirCoords },
        properties: {}
      };

      if (!map.getSource('air-corridor-source')) {
        map.addSource('air-corridor-source', { type: 'geojson', data: airGeoJSON });
        map.addLayer({
          id: 'air-casing-layer',
          type: 'line',
          source: 'air-corridor-source',
          paint: {
            'line-color': '#090A0D',
            'line-width': 8.0,
            'line-opacity': airCasingOpacity
          }
        });
        map.addLayer({
          id: 'air-corridor-layer',
          type: 'line',
          source: 'air-corridor-source',
          paint: {
            'line-color': airColor,
            'line-width': airCoreWidth,
            'line-dasharray': airDash,
            'line-opacity': airOpacity
          }
        });
      } else {
        (map.getSource('air-corridor-source') as mapboxgl.GeoJSONSource).setData(airGeoJSON);
        map.setPaintProperty('air-casing-layer', 'line-width', 8.0);
        map.setPaintProperty('air-casing-layer', 'line-opacity', airCasingOpacity);
        map.setPaintProperty('air-corridor-layer', 'line-color', airColor);
        map.setPaintProperty('air-corridor-layer', 'line-width', airCoreWidth);
        map.setPaintProperty('air-corridor-layer', 'line-dasharray', airDash);
        map.setPaintProperty('air-corridor-layer', 'line-opacity', airOpacity);
      }
    } else if (map.getSource('air-corridor-source')) {
      (map.getSource('air-corridor-source') as mapboxgl.GeoJSONSource).setData({
        type: 'FeatureCollection',
        features: []
      });
    }
  }, [
    isSimulating,
    isBeforeFloodPhase,
    isRoadStandbyPhase,
    isGreenCountdownPhase,
    isRoadPermanentlyBlocked,
    isOrangeAlternatePhase,
    is4QuadGridPhase,
    chapter4Phase,
    roadCountdownSec,
    roadDepthM,
    revealedCorridors,
    corridorDrawProgress,
    sarPolygons,
    scenarioData,
    isQuad2Blackout,
    reliefCenters,
    villages,
    beatIdx
  ]);

  // Render Custom Tactical SVG Markers for a Quadrant
  const renderQuadrantMarkers = useCallback((
    map: mapboxgl.Map,
    markersStorage: React.MutableRefObject<mapboxgl.Marker[]>,
    quadrantId: 1 | 2 | 3 | 4
  ) => {
    // Clear old markers
    markersStorage.current.forEach(m => m.remove());
    markersStorage.current = [];

    const addMarker = (el: HTMLElement, lngLat: [number, number], offset?: [number, number]) => {
      const marker = new mapboxgl.Marker({ element: el, anchor: 'center', offset: offset || [0, 0] })
        .setLngLat(lngLat)
        .addTo(map);
      markersStorage.current.push(marker);
      return marker;
    };

    const shelterLngLat: [number, number] = scenarioData.multi_modal_corridors.air.ridge_hlz_coords
      ? toLngLat(scenarioData.multi_modal_corridors.air.ridge_hlz_coords)
      : toLngLat(scenarioData.epicenter_coords);

    const topTargetName = scenarioData.top_target_village?.name || villages[0]?.name || '';
    const topVillage = villages.find(v => v.name.toLowerCase() === topTargetName.toLowerCase()) || villages[0];
    const primaryHub = reliefCenters[0];
    const hubShort = primaryHub ? primaryHub.name.split(' ')[0].toUpperCase() : 'SEVOKE';
    const hlzName = scenarioData.multi_modal_corridors?.air?.ridge_hlz_name || 'PESHOK HLZ';
    const hlzShort = hlzName.toUpperCase().replace(' RIDGE', '').replace(' HLZ', '').trim() || 'PESHOK';

    // -------------------------------------------------------------------------
    // CHAPTER 03 DEDICATED QUADRANT MARKER ROUTING (Strict Functional Separation)
    // -------------------------------------------------------------------------
    if (isSimulating && chapterIdx === 2) {
      if (quadrantId === 1) {
        // QUAD 01: OPTICAL FLOOD EXTENT (SENTINEL-1/2)
        // 1 clean glassmorphism callout for flooded bazaar / epicenter
        const bazaarEl = document.createElement('div');
        bazaarEl.innerHTML = MapEffectsEngine.renderBazaarIsolatedCalloutHTML({
          bazaarName: breachMeta.bazaarName,
          surgeHeightM: breachMeta.surgeHeightM
        });
        addMarker(bazaarEl, toLngLat(breachMeta.bazaarCoords || scenarioData.epicenter_coords), [0, 20]);
        return;
      }
      if (quadrantId === 2) {
        // QUAD 02: NASA VIIRS NIGHT SATELLITE (VIIRS DNB // -88% RADIANCE)
        // 12 warm city light nodes across villages
        villages.forEach(v => {
          const isFloodedTarget = v.is_isolated || v.silent_distress || (v.priority_score || 0) >= 70;
          const lightEl = document.createElement('div');
          lightEl.innerHTML = MapEffectsEngine.renderCityLightHTML({
            isExtinguished: isQuad2Blackout && isFloodedTarget,
            villageName: v.name
          });
          addMarker(lightEl, toLngLat([v.latitude, v.longitude]));
        });

        // 1 clean glass pill for blackout zone at isolated village / epicenter
        if (isQuad2Blackout) {
          const blackoutEl = document.createElement('div');
          blackoutEl.innerHTML = `
            <div class="glass-hud-pill" style="background:rgba(9,10,13,0.88); border:1.5px solid #EF4444; color:#EF4444; font-family:'IBM Plex Mono',monospace; font-size:9.5px; font-weight:800; padding:3px 8px; border-radius:3px; display:flex; align-items:center; gap:5px; box-shadow:0 0 16px rgba(239,68,68,0.5);">
              <span style="color:#EF4444; font-size:11px;">✕</span>
              <span>POWER BLACKOUT // -88% RADIANCE</span>
            </div>
            <div class="distress-dotted-ring" style="width:28px; height:28px; border-color:#EF4444;"></div>
          `;
          addMarker(blackoutEl, toLngLat(breachMeta.bazaarCoords || scenarioData.epicenter_coords), [0, 0]);
        }

        // Distant unflooded staging hub stays 100% lit
        const unfloodedHubEl = document.createElement('div');
        unfloodedHubEl.innerHTML = `
          <div class="glass-hud-pill" style="background:rgba(9,10,13,0.88); border:1.5px solid #22C55E; color:#22C55E; font-family:'IBM Plex Mono',monospace; font-size:9px; font-weight:800; padding:3px 6px; border-radius:3px; box-shadow:0 0 12px rgba(34,197,94,0.45);">
            ■ ${breachMeta.unfloodedHubName.toUpperCase()} (POWER 100%)
          </div>
        `;
        addMarker(unfloodedHubEl, toLngLat(breachMeta.unfloodedHubCoords), [0, -18]);
        return;
      }
      if (quadrantId === 3) {
        // QUAD 03: TELECOM & POWER GRID (SILENT DISTRESS OVERRIDE)
        // (Cellular Tower 36px SVGs + WebGL RF signal waves + link beams are managed by MobileNetworkLayer)

        // 2 Ranked Village Triage Callouts:
        // #1 Silent Distress
        const target1El = document.createElement('div');
        target1El.innerHTML = `
          ${MapEffectsEngine.renderTargetLockCrosshairHTML(breachMeta.bazaarName, '98')}
          <div class="glass-hud-pill permanent-callout-tag tag-distress" style="position:relative; z-index:30;">
            <span style="color:#EF4444; font-size:10px;">▲</span>
            <span style="white-space:nowrap; font-weight:800;">#1 ${breachMeta.bazaarName.toUpperCase()} // SCORE 98 (0 CALLS — SILENT DISTRESS)</span>
          </div>
        `;
        addMarker(target1El, toLngLat(breachMeta.bazaarCoords || scenarioData.epicenter_coords), [0, 24]);

        // #2 Connected Hub
        const hubConnectedEl = document.createElement('div');
        hubConnectedEl.innerHTML = `
          <div class="glass-hud-pill permanent-callout-tag tag-staging" style="border-color:#F59E0B; color:#F59E0B; position:relative; z-index:30;">
            <span style="color:#F59E0B; font-size:10px;">■</span>
            <span style="white-space:nowrap; font-weight:800;">#2 ${breachMeta.unfloodedHubName.toUpperCase()} // SCORE 41 (142 CALLS — CONNECTED)</span>
          </div>
        `;
        addMarker(hubConnectedEl, toLngLat(breachMeta.unfloodedHubCoords), [0, -22]);
        return;
      }
      if (quadrantId === 4) {
        // QUAD 04: MULTI-MODAL RESCUE & TRIAGE GRID (CORRIDORS MAPPED)
        if (beatIdx >= 3) {
          const qRoadCoords = scenarioData.multi_modal_corridors.road.coordinates.map(c => toLngLat(c));
          const qRailCoords = scenarioData.multi_modal_corridors.rail.coordinates.map(c => toLngLat(c));
          const qBoatCoords = scenarioData.multi_modal_corridors.boat?.coordinates?.map(c => toLngLat(c)) || [];
          const qAirCoords = scenarioData.multi_modal_corridors.air.dispatch_path.map(c => toLngLat(c));

          if (qRoadCoords.length > 0) {
            const roadMid = qRoadCoords[Math.floor(qRoadCoords.length / 2)];
            const roadBadgeEl = document.createElement('div');
            roadBadgeEl.innerHTML = `
              <div class="glass-hud-pill" style="background:rgba(9,10,13,0.88); border:1.5px solid #EF4444; color:#EF4444; font-family:'IBM Plex Mono',monospace; font-size:9.5px; font-weight:800; padding:3px 7px; border-radius:3px; display:flex; align-items:center; gap:5px; box-shadow:0 0 12px rgba(239,68,68,0.5);">
                <span>✕ ROAD: CUT</span>
              </div>
            `;
            addMarker(roadBadgeEl, roadMid, [0, -14]);
          }
          if (qRailCoords.length > 0) {
            const railMid = qRailCoords[Math.floor(qRailCoords.length / 2)];
            const railBadgeEl = document.createElement('div');
            railBadgeEl.innerHTML = `
              <div class="glass-hud-pill" style="background:rgba(9,10,13,0.88); border:1.5px solid #F59E0B; color:#F59E0B; font-family:'IBM Plex Mono',monospace; font-size:9.5px; font-weight:800; padding:3px 7px; border-radius:3px; display:flex; align-items:center; gap:5px; box-shadow:0 0 12px rgba(245,158,11,0.5);">
                <span>RAIL: ACTIVE / STANDBY</span>
              </div>
            `;
            addMarker(railBadgeEl, railMid, [0, 14]);
          }
          if (qBoatCoords.length > 0) {
            const boatMid = qBoatCoords[Math.floor(qBoatCoords.length / 2)];
            const boatBadgeEl = document.createElement('div');
            boatBadgeEl.innerHTML = `
              <div class="glass-hud-pill" style="background:rgba(9,10,13,0.88); border:1.5px solid #22C55E; color:#22C55E; font-family:'IBM Plex Mono',monospace; font-size:9.5px; font-weight:800; padding:3px 7px; border-radius:3px; display:flex; align-items:center; gap:5px; box-shadow:0 0 12px rgba(34,197,94,0.5);">
                <span>BOAT: READY</span>
              </div>
            `;
            addMarker(boatBadgeEl, boatMid, [0, -14]);
          }
          if (qAirCoords.length > 0) {
            const airMid = qAirCoords[Math.floor(qAirCoords.length / 2)];
            const airBadgeEl = document.createElement('div');
            airBadgeEl.innerHTML = `
              <div class="glass-hud-pill" style="background:rgba(9,10,13,0.88); border:1.5px solid #22C55E; color:#22C55E; font-family:'IBM Plex Mono',monospace; font-size:9.5px; font-weight:800; padding:3px 7px; border-radius:3px; display:flex; align-items:center; gap:5px; box-shadow:0 0 12px rgba(34,197,94,0.5);">
                <span>AIR: HLZ READY</span>
              </div>
            `;
            addMarker(airBadgeEl, airMid, [0, 14]);
          }

          // Helipad [H] badge
          const shelterEl = document.createElement('div');
          shelterEl.className = 'tactical-shelter-pin';
          shelterEl.innerHTML = `
            <div class="helipad-h-badge">
              <span class="helipad-letter">H</span>
            </div>
            <div class="permanent-callout-tag tag-shelter">
              <span style="color:#22C55E; font-size:10px;">★</span>
              <span class="truncate max-w-[150px]">${hlzShort} HLZ // +340M</span>
            </div>
          `;
          addMarker(shelterEl, shelterLngLat, [0, -20]);
        }
        return;
      }
    }

    // -------------------------------------------------------------------------
    // 1. ALL 24 VILLAGES: 10px Circular Tactical Pins + Hover Cards
    // (Only 1 village — Target #1 — has a permanent callout tag during Ch 01-03 & 06)
    // -------------------------------------------------------------------------
    const isRescuePhase = isSimulating && chapterIdx >= 3;
    const isCh4OrCh5 = isSimulating && (chapterIdx === 3 || chapterIdx === 4);
    const allowSignalBadges = !isRescuePhase && (!isSimulating || chapterIdx <= 2);

    const nowMarkerMs = performance.now();
    const ch5RailProgress = (isSimulating && chapterIdx === 4)
      ? (ch5RailDrawStartRef.current ? Math.min(1.0, Math.max(0.04, (nowMarkerMs - ch5RailDrawStartRef.current) / 1400)) : 1.0)
      : 1.0;
    const ch5BoatProgress = (isSimulating && chapterIdx === 4)
      ? (beatIdx < 1 ? 0 : ch5BoatDrawStartRef.current ? Math.min(1.0, Math.max(0.04, (nowMarkerMs - ch5BoatDrawStartRef.current) / 1400)) : 1.0)
      : 1.0;
    const ch5AirProgress = (isSimulating && chapterIdx === 4)
      ? (beatIdx < 2 ? 0 : ch5AirDrawStartRef.current ? Math.min(1.0, Math.max(0.04, (nowMarkerMs - ch5AirDrawStartRef.current) / 1400)) : 1.0)
      : 1.0;

    villages.forEach(v => {
      const lngLat = toLngLat([v.latitude, v.longitude]);
      const isTopTarget = topVillage && (v.name.toLowerCase() === topVillage.name.toLowerCase());
      const isIsolated = v.is_isolated || v.blackout_detected || v.silent_distress;
      const isAtRisk = (v.priority_score || 0) >= 70 && !isIsolated;
      const isPreCrisis = isBeforeFloodPhase || (quadrantId === 2 && !isQuad2Blackout) || (quadrantId === 3 && isBeforeBlackoutPhase);
      const isSilentDistressChapter = isSimulating && chapterIdx === 2 && beatIdx >= 2;

      const el = document.createElement('div');

      // Concentric RF ripples & badges for Pre-Flood (Chapter 01 Beat 4)
      const onlineSignalBadgeHTML = (isBeforeFloodPhase && (quadrantId === 1 || quadrantId === 4) && (!isSimulating || activeBeat >= 4)) ? `
        <div class="glass-hud-pill cellular-signal-badge online telecom-badge-calm">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12.55a11 11 0 0 1 14.08 0"/>
            <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
            <line x1="12" y1="20" x2="12.01" y2="20" stroke-width="3"/>
          </svg>
          <span>4G/5G ONLINE</span>
        </div>
        <div class="signal-ripple-container">
          <div class="signal-ripple ripple-1"></div>
          <div class="signal-ripple ripple-2"></div>
          <div class="signal-ripple ripple-3"></div>
        </div>
      ` : '';

      // Offline badge & static dotted distress ring (Purged in Ch 04 & Ch 05 to keep corridors 100% focused)
      const offlineSignalBadgeHTML = (
        allowSignalBadges && (
          ((isSilentDistressChapter || !isBeforeBlackoutPhase) && (isIsolated || isTopTarget || quadrantId === 3)) ||
          (quadrantId === 2 && isQuad2Blackout && (isIsolated || isTopTarget || isAtRisk))
        )
      ) ? `
        <div class="glass-hud-pill cellular-signal-badge offline" style="font-size:8px;">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="1" y1="1" x2="23" y2="23"/>
            <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/>
            <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/>
            <path d="M10.71 16.14a6 6 0 0 1 4.77 0"/>
            <line x1="12" y1="20" x2="12.01" y2="20" stroke-width="3"/>
          </svg>
          <span>✕ ${quadrantId === 2 ? 'BLACKOUT' : (quadrantId === 3 && isIsolated ? '0 CALLS // PRIORITY #1' : 'NO SIGNAL')}</span>
        </div>
        <div class="distress-dotted-ring" style="width:36px; height:36px;"></div>
      ` : '';

      if (isTopTarget) {
        if (isRescuePhase) {
          // CHAPTERS 04, 05 & 06: Render ONLY ONE compact destination target badge (Zero Stale Badges & Zero Duplicate Overlap)
          el.className = 'tactical-village-pin pin-isolated';
          el.innerHTML = `
            <div class="glass-hud-pill calm-pulse" style="border:1.5px solid #EF4444; background:rgba(9,10,13,0.92); color:#F5F5F2; font-size:10px; font-weight:800; padding:3px 8px; border-radius:3px; display:flex; align-items:center; gap:5px; box-shadow:0 0 16px rgba(239,68,68,0.6); white-space:nowrap; pointer-events:none;">
              <span style="color:#EF4444; font-size:11px; font-weight:900;">▲</span>
              <span style="color:#F5F5F2;">TARGET: ${topTargetName.toUpperCase()} // PRIORITY #1</span>
            </div>
            <div class="tactical-pin-hover-card">
              <span style="font-weight:800; color:#F5F5F2; letter-spacing:0.04em;">${v.name} (TARGET #1)</span>
              <span style="color:#9E9E98; font-size:9px;">POP: ${v.population.toLocaleString()} | PRIORITY: ${v.priority_score ? v.priority_score.toFixed(1) : '94.6'}</span>
              <span style="color:#EF4444; font-weight:700; font-size:8.5px;">PRIORITY EXTRACTION TARGET</span>
            </div>
          `;
          addMarker(el, lngLat, [0, -22]);
          return;
        }

        // Pre-Flood and Chapters 01-03: Original Target #1 pin
        const statusText = isPreCrisis ? 'NORMAL' : (quadrantId === 2 ? 'BLACKOUT' : 'NO SIGNAL');
        const scoreVal = v.priority_score ? v.priority_score.toFixed(1) : '94.6';
        const reticleHTML = (!isPreCrisis && (isSilentDistressChapter || chapterIdx === 2))
          ? MapEffectsEngine.renderTargetLockCrosshairHTML(v.name, scoreVal)
          : '';

        el.className = `tactical-village-pin ${isPreCrisis ? 'pin-safe' : 'pin-isolated'}`;
        el.innerHTML = `
          ${onlineSignalBadgeHTML}
          ${offlineSignalBadgeHTML}
          ${reticleHTML}
          <div class="glass-hud-pill permanent-callout-tag tag-distress">
            <span style="font-size:10px;">▲</span>
            <span class="truncate max-w-[150px]">${v.name.toUpperCase()} // SCORE ${scoreVal} [${statusText}]</span>
          </div>
          <div class="tactical-pin-hover-card">
            <span style="font-weight:800; color:#F5F5F2; letter-spacing:0.04em;">${v.name} (TARGET #1)</span>
            <span style="color:#9E9E98; font-size:9px;">POP: ${v.population.toLocaleString()} | PRIORITY: ${scoreVal}</span>
            <span style="color:#EF4444; font-weight:700; font-size:8.5px;">PRIORITY EXTRACTION TARGET</span>
          </div>
        `;
        addMarker(el, lngLat);
        return;
      } else {
        // Other 23 Villages (or during Ch 04 & 05): Clean 10px Tactical Circle with NO Permanent Text Banner
        const pinColorClass = isPreCrisis ? 'pin-safe' : (isIsolated ? 'pin-isolated' : isAtRisk ? 'pin-at-risk' : 'pin-safe');
        const badgeColor = pinColorClass === 'pin-safe' ? '#22C55E' : pinColorClass === 'pin-at-risk' ? '#F59E0B' : '#EF4444';
        const statusDesc = pinColorClass === 'pin-safe' ? 'SAFE // NOMINAL' : pinColorClass === 'pin-at-risk' ? 'AT RISK // HIGH HAZARD' : 'ISOLATED // BLACKOUT';

        el.className = `tactical-village-pin ${pinColorClass}`;
        el.innerHTML = `
          ${onlineSignalBadgeHTML}
          ${offlineSignalBadgeHTML}
          <div class="tactical-pin-hover-card">
            <span style="font-weight:800; color:#F5F5F2; letter-spacing:0.04em;">${v.name}</span>
            <span style="color:#9E9E98; font-size:9px;">POP: ${v.population.toLocaleString()} | SCORE: ${v.priority_score || 72}</span>
            <span style="color:${badgeColor}; font-weight:700; font-size:8.5px; border-top:1px solid rgba(255,255,255,0.1); padding-top:2px;">${statusDesc}</span>
          </div>
        `;
      }

      el.onclick = (e) => {
        e.stopPropagation();
        onSelectVillage(v);
      };
      addMarker(el, lngLat);
    });

    // -------------------------------------------------------------------------
    // 2. PERMANENT CALLOUT #2: Primary NDRF Staging Hub
    // -------------------------------------------------------------------------
    if (primaryHub) {
      const hubLngLat = toLngLat([primaryHub.latitude, primaryHub.longitude]);
      const isLeftClamped = hubLngLat[0] < scenarioData.center[1] - 0.04;
      const hubEl = document.createElement('div');
      hubEl.className = 'tactical-hub-pin';
      const hubText = (quadrantId === 2 && isQuad2Blackout)
        ? `■ ${hubShort} (POWER 100%)`
        : `■ ${hubShort} BASE // STAGE-01`;
      hubEl.innerHTML = `
        <div class="permanent-callout-tag tag-staging" style="${isLeftClamped ? 'left:0; transform:translateX(8px);' : ''} border-color:#22C55E; color:#22C55E;">
          <span style="color:#22C55E; font-size:10px;">■</span>
          <span class="truncate max-w-[150px]">${hubText}</span>
        </div>
        <div class="tactical-pin-hover-card">
          <span style="font-weight:800; color:#22C55E;">${primaryHub.name}</span>
          <span style="color:#9E9E98; font-size:9px;">NDRF OPERATIONAL STAGING BASE</span>
          <span style="color:#22C55E; font-size:8.5px; font-weight:700;">${quadrantId === 2 && isQuad2Blackout ? 'GRID STATUS: 100% POWER / ONLINE' : 'STATUS: OPERATIONAL'}</span>
        </div>
      `;
      addMarker(hubEl, hubLngLat, [0, -22]);
    }

    // Secondary relief centers (if any)
    reliefCenters.slice(1).forEach(rc => {
      const rcLngLat = toLngLat([rc.latitude, rc.longitude]);
      const rcEl = document.createElement('div');
      rcEl.className = 'tactical-hub-pin';
      rcEl.style.width = '8px';
      rcEl.style.height = '8px';
      rcEl.innerHTML = `
        <div class="tactical-pin-hover-card">
          <span style="font-weight:800; color:#22C55E;">${rc.name}</span>
          <span style="color:#9E9E98; font-size:9px;">RELIEF CENTER</span>
        </div>
      `;
      addMarker(rcEl, rcLngLat);
    });

    // -------------------------------------------------------------------------
    // 3. PERMANENT CALLOUT #3: Active Safe Rescue HLZ / Helipad (44px Aviation H)
    // Strictly revealed ONLY in:
    // - Chapter 05 Line 3+ (beatIdx >= 2)
    // - Chapter 06 (Converged shelter in Quad 4)
    // - Chapter 03 Quad 4 ONLY when beatIdx >= 3
    // Hidden in Chapter 01, 02, 03 (Quads 1-3), and 04 (Highway Focus)
    // -------------------------------------------------------------------------
    const showHelipadMarker = !isSimulating
      ? true
      : chapterIdx === 4
        ? beatIdx >= 2
        : chapterIdx === 5
          ? (quadrantId === 4 || quadrantId === 1)
          : (chapterIdx === 2 && quadrantId === 4 && beatIdx >= 3);

    if (showHelipadMarker) {
      const shelterEl = document.createElement('div');
      shelterEl.className = 'tactical-shelter-pin';
      shelterEl.innerHTML = MapEffectsEngine.renderHelipadMarkerHTML(hlzShort);
      addMarker(shelterEl, shelterLngLat, [0, -10]);
    }

    // -------------------------------------------------------------------------
    // PRE-FLOOD HIGHWAY & RAIL CORRIDORS (Strict Sequential Reveal: Beat 2 Road, Beat 3 Rail)
    // -------------------------------------------------------------------------
    const qRoadCoords = scenarioData.multi_modal_corridors.road.coordinates.map(c => toLngLat(c));
    const qRailCoords = scenarioData.multi_modal_corridors.rail.coordinates.map(c => toLngLat(c));
    const qRoadMid: [number, number] = qRoadCoords.length > 0
      ? qRoadCoords[Math.floor(qRoadCoords.length / 2)]
      : toLngLat(scenarioData.epicenter_coords);
    const qRailMid: [number, number] = qRailCoords.length > 0
      ? qRailCoords[Math.floor(qRailCoords.length / 2)]
      : qRoadMid;

    // Indian Highway Milestone Shields (Strictly Revealed in Chapter 01 Line 2: 3 evenly spaced points along curve)
    const scId = currentScenarioId as string;
    const nhNumber = (scId === 'sikkim' || scId === 'teesta') ? '10' :
                     (scId === 'assam' || scId === 'brahmaputra') ? '715' :
                     (scId === 'kerala' || scId === 'periyar') ? '544' :
                     (scId === 'bihar' || scId === 'koshi') ? '57' : '10';
    const hwLabel = `NH-${nhNumber}`;

    if (isBeforeFloodPhase && (quadrantId === 1 || quadrantId === 4) && (!isSimulating || beatIdx >= 1)) {
      const roadFractions = [0.25, 0.50, 0.75];
      roadFractions.forEach(frac => {
        const idx = Math.floor(qRoadCoords.length * frac);
        const pt = qRoadCoords[idx];
        if (pt) {
          const hwEl = document.createElement('div');
          hwEl.innerHTML = MapEffectsEngine.renderIndianHighwayMilestoneShieldHTML({
            nhNumber,
            nhLabel: hwLabel,
            isBlocked: false
          });
          addMarker(hwEl, pt, [0, -18]);
        }
      });
    }

    // Railway Station & Symmetrical Locomotive Pins (Strictly Revealed in Chapter 01 Line 3, and Chapter 05 Line 1)
    const showCh1RailBadge = isBeforeFloodPhase && (quadrantId === 1 || quadrantId === 4) && (!isSimulating || beatIdx >= 2);
    const showCh5RailBadge = isOrangeAlternatePhase && quadrantId === 4 && (revealedCorridors.railway || beatIdx >= 0);
    if ((showCh1RailBadge || showCh5RailBadge) && qRailCoords.length > 0) {
      const railFractions = [
        { frac: 0.05, label: `${railLabel} JUNCTION` },
        { frac: 0.50, label: `${railLabel} MID-SPUR` },
        { frac: 0.95, label: `${railLabel} VIADUCT` }
      ];
      railFractions.forEach(rf => {
        const idx = Math.floor(qRailCoords.length * rf.frac);
        const pt = qRailCoords[idx];
        if (pt) {
          const railEl = document.createElement('div');
          railEl.innerHTML = MapEffectsEngine.renderRailStationPinHTML({
            stationName: rf.label,
            isBlocked: false
          });
          addMarker(railEl, pt, [0, -16]);
        }
      });
    }

    // =========================================================================
    // RIVER CROSSING BRIDGES & TOWN BAZAAR (Chapter 01 Line 4+ vs Washed Out Ch 2 Line 3+)
    // =========================================================================
    const isWashedOut = !isBeforeFloodPhase && (!isSimulating || chapterIdx > 1 || beatIdx >= 2);
    const showPreFloodBridge = !isSimulating
      ? true
      : chapterIdx === 0
        ? beatIdx >= 3
        : chapterIdx === 1
          ? beatIdx >= 2
          : false;

    if (showPreFloodBridge) {
      const bridge1El = document.createElement('div');
      bridge1El.innerHTML = isWashedOut
        ? MapEffectsEngine.renderSubmergedBridgeBadgeHTML(breachMeta.primaryBridgeName)
        : MapEffectsEngine.renderBridgeStatusHTML({
            bridgeName: breachMeta.primaryBridgeName,
            isWashedOut: false
          });
      addMarker(bridge1El, toLngLat(breachMeta.primaryBridgeCoords), [0, 22]);

      if (breachMeta.secondaryBridgeCoords && breachMeta.secondaryBridgeName) {
        const bridge2El = document.createElement('div');
        bridge2El.innerHTML = isWashedOut
          ? MapEffectsEngine.renderSubmergedBridgeBadgeHTML(breachMeta.secondaryBridgeName)
          : MapEffectsEngine.renderBridgeStatusHTML({
              bridgeName: breachMeta.secondaryBridgeName,
              isWashedOut: false
            });
        addMarker(bridge2El, toLngLat(breachMeta.secondaryBridgeCoords), [0, 22]);
      }
    }

    // Pre-Flood Town Bazaar Normal Activity (Strictly Revealed in Chapter 01 Line 4)
    if (isBeforeFloodPhase && (!isSimulating || beatIdx >= 3) && breachMeta.bazaarCoords && (quadrantId === 1 || quadrantId === 4)) {
      const bazaarNormEl = document.createElement('div');
      bazaarNormEl.innerHTML = MapEffectsEngine.renderBazaarNormalHTML(breachMeta.bazaarName);
      addMarker(bazaarNormEl, toLngLat(breachMeta.bazaarCoords), [0, 22]);
    }

    // =========================================================================
    // QUAD 01 & QUAD 04: Ridge Cellular Towers Cutoff (Chapter 02 Flood Breach)
    // (Chapter 01 & Chapter 03 towers and WebGL RF rings are rendered by MobileNetworkLayer)
    // =========================================================================
    if ((quadrantId === 1 || quadrantId === 4) && isSimulating && chapterIdx === 1 && beatIdx >= 2) {
      const isOnline = false;
      const towerColor = '#EF4444';
      cellTowers.slice(0, 3).forEach(t => {
          const lngLat = toLngLat(t.coords);
          const el = document.createElement('div');
          el.className = 'tactical-village-pin';
          el.style.width = '8px';
          el.style.height = '8px';
          el.style.borderRadius = '2px';
          el.style.borderColor = towerColor;
          el.style.background = towerColor;
          el.style.boxShadow = `0 0 8px ${isOnline ? 'rgba(34,197,94,0.6)' : 'rgba(239,68,68,0.8)'}`;
          el.innerHTML = `
            ${isOnline ? MapEffectsEngine.renderTowerSonarRingsHTML() : '<div class="tower-sonar-ring cutoff"></div>'}
            <div class="cellular-signal-badge ${isOnline ? 'online' : 'offline'} telecom-badge-calm" style="bottom:calc(100% + 5px);">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="${towerColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                ${isOnline ? `
                  <path d="M5 12.55a11 11 0 0 1 14.08 0"/>
                  <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
                  <line x1="12" y1="20" x2="12.01" y2="20" stroke-width="3"/>
                ` : `
                  <line x1="1" y1="1" x2="23" y2="23"/>
                  <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/>
                  <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/>
                  <line x1="12" y1="20" x2="12.01" y2="20" stroke-width="3"/>
                `}
              </svg>
              <span>${isOnline ? `${t.name.toUpperCase()} // 4G/5G ONLINE` : '✕ SIGNAL CUTOFF // TOWER DEAD'}</span>
            </div>
            <div class="tactical-pin-hover-card">
              <span style="font-weight:800; color:${towerColor};">${t.name}</span>
              <span style="color:#9E9E98; font-size:9px;">${isOnline ? 'CELLULAR TOWER 4G/5G ACTIVE' : '✕ SIGNAL CUTOFF // TOWER DEAD'}</span>
              <span style="color:${towerColor}; font-size:8.5px; font-weight:700;">${isOnline ? '100% COVERAGE // ZERO OUTAGE' : '0% SIGNAL // CRITICAL CUTOFF'}</span>
            </div>
          `;
          addMarker(el, lngLat);
        });
    }

    // =========================================================================
    // UPSTREAM BREACH ORIGIN & TOWN BAZAAR SUBMERGED (Chapter 02 & Ch 06)
    // =========================================================================
    if ((quadrantId === 1 || quadrantId === 4 || is4QuadGridPhase) && !isBeforeFloodPhase) {
      if (!isSimulating || chapterIdx > 1 || beatIdx >= 0) {
        const breachEl = document.createElement('div');
        breachEl.innerHTML = MapEffectsEngine.renderBreachOriginHTML({
          title: breachMeta.breachTitle,
          cause: breachMeta.breachCause,
          surgeHeightM: breachMeta.surgeHeightM
        });
        addMarker(breachEl, toLngLat(breachMeta.breachOriginCoords), [0, -22]);
      }

      // Isolated Town Bazaar Perimeter Callout (Line 3+) - Hidden in Chapters 04, 05, 06 to prevent duplicate target callout
      if ((!isSimulating || chapterIdx > 1 || beatIdx >= 2) && !isRescuePhase) {
        const bazaarEl = document.createElement('div');
        bazaarEl.innerHTML = MapEffectsEngine.renderBazaarIsolatedCalloutHTML({
          bazaarName: breachMeta.bazaarName,
          surgeHeightM: breachMeta.surgeHeightM
        });
        addMarker(bazaarEl, toLngLat(breachMeta.bazaarCoords), [0, 24]);
      }

      // Cliff / Landslide Danger Badge (Line 3+)
      if (!isSimulating || chapterIdx > 1 || beatIdx >= 2) {
        if (breachMeta.cliffCutoffLines && breachMeta.cliffCutoffLines.length > 0) {
          const firstLine = breachMeta.cliffCutoffLines[0];
          const midPt = firstLine[Math.floor(firstLine.length / 2)];
          const cliffBadgeEl = document.createElement('div');
          cliffBadgeEl.innerHTML = MapEffectsEngine.renderCliffDangerBadgeHTML();
          addMarker(cliffBadgeEl, toLngLat(midPt), [0, -18]);
        }
      }
    }

    // =========================================================================
    // QUAD 01 // Moving Roadway Convoy handled by syncRescueVehicleMarkers (Ch 06)
    // =========================================================================
    if (quadrantId === 1 && is4QuadGridPhase) {
      const roadCoords = scenarioData.multi_modal_corridors.road.coordinates.map(c => toLngLat(c));
      if (roadCoords.length > 1) {
        const isTruckHalted = beatIdx >= 1; // Line 2: Roadways severed
        const truckProgress = isTruckHalted ? 0.55 : Math.min(0.55, Math.max(0.08, chapterProgress * 1.8));
        const { coord: truckLngLat } = interpolateAlongPath(roadCoords, truckProgress);

        if (isTruckHalted) {
          // Route Blocked Banner
          const pillEl = document.createElement('div');
          pillEl.className = 'tactical-floating-route-pill';
          pillEl.innerHTML = `
            <div style="background:#090A0D; border:2px solid #EF4444; color:#F5F5F2; padding:4px 8px; border-radius:2px; font-family:'IBM Plex Mono',monospace; font-size:10px; font-weight:900; display:flex; align-items:center; gap:6px; box-shadow:0 0 20px rgba(239,68,68,0.6);">
              <span style="color:#EF4444; font-size:13px; font-weight:900;">✕</span>
              <span style="color:#EF4444;">ROAD SUBMERGED > 0.8M // REROUTED</span>
            </div>
          `;
          addMarker(pillEl, truckLngLat, [0, 38]);
        }
      }
    }

    // =========================================================================
    // QUAD 02 // City Lights Blackout & Moving Relief Train (Chapter 06)
    // =========================================================================
    if (quadrantId === 2) {
      // Warm city lights over flooded settlements
      villages.forEach(v => {
        const isFloodedTarget = v.is_isolated || v.silent_distress || (v.priority_score || 0) >= 70;
        const lightEl = document.createElement('div');
        lightEl.innerHTML = MapEffectsEngine.renderCityLightHTML({
          isExtinguished: isQuad2Blackout && isFloodedTarget,
          villageName: v.name
        });
        addMarker(lightEl, toLngLat([v.latitude, v.longitude]));
      });

      // Distant unflooded staging hub stays 100% lit
      const unfloodedHubEl = document.createElement('div');
      unfloodedHubEl.innerHTML = `
        <div style="background:#090A0D; border:1.5px solid #22C55E; color:#22C55E; font-family:'IBM Plex Mono',monospace; font-size:8.5px; font-weight:800; padding:2px 6px; border-radius:2px; white-space:nowrap; box-shadow:0 0 12px rgba(34,197,94,0.6);">
          ■ ${breachMeta.unfloodedHubName.toUpperCase()} (POWER 100%)
        </div>
      `;
      addMarker(unfloodedHubEl, toLngLat(breachMeta.unfloodedHubCoords));
    }

    // Moving Relief Train in Quad 02 (Chapter 06) handled by syncRescueVehicleMarkers

    // =========================================================================
    // QUAD 03 // Compact Cell Towers (Boat Flotilla handled by syncRescueVehicleMarkers)
    // =========================================================================
    if (quadrantId === 3) {
      // Cell Towers in Chapter 03 are rendered by MobileNetworkLayer (42px x 42px .telecom-tower-marker + RF waves + mesh beams);
      // Only render compact 8px fallback pins when not simulating and not in rescue phase
      if (!isRescuePhase && !(isSimulating && chapterIdx === 2)) {
        cellTowers.forEach(t => {
          const lngLat = toLngLat(t.coords);
          const el = document.createElement('div');
          const isOnline = isBeforeBlackoutPhase;
          const towerColor = isOnline ? '#22C55E' : '#EF4444';
          el.className = 'tactical-village-pin';
          el.style.width = '8px';
          el.style.height = '8px';
          el.style.borderRadius = '2px';
          el.style.borderColor = towerColor;
          el.style.background = towerColor;
          el.style.boxShadow = `0 0 6px ${towerColor}`;
          el.innerHTML = `
            ${isOnline ? MapEffectsEngine.renderTowerSonarRingsHTML() : '<div class="tower-sonar-ring dead"></div>'}
            <div class="cellular-signal-badge ${isOnline ? 'online' : 'offline'} telecom-badge-calm" style="bottom:calc(100% + 5px);">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="${towerColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                ${isOnline ? `
                  <path d="M5 12.55a11 11 0 0 1 14.08 0"/>
                  <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
                  <line x1="12" y1="20" x2="12.01" y2="20" stroke-width="3"/>
                ` : `
                  <line x1="1" y1="1" x2="23" y2="23"/>
                  <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/>
                  <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/>
                  <line x1="12" y1="20" x2="12.01" y2="20" stroke-width="3"/>
                `}
              </svg>
              <span>${isOnline ? `${t.name.toUpperCase()} // 100% SIGNAL` : '✕ TOWER DEAD // 0 SIGNAL'}</span>
            </div>
            <div class="tactical-pin-hover-card">
              <span style="font-weight:800; color:${towerColor};">${t.name}</span>
              <span style="color:#9E9E98; font-size:9px;">${isOnline ? 'TOWER ONLINE (100% COVERAGE)' : '✕ TOWER DEAD // 0 SIGNAL'}</span>
            </div>
          `;
          addMarker(el, lngLat);
        });
      }

      // Moving Boat Flotilla in Chapter 06 handled by syncRescueVehicleMarkers
    }

    // =========================================================================
    // CHAPTER 03 & TRIAGE INSPECTION: Ranked Priority Rescue Queue (#1, #2, #3, #4)
    // =========================================================================
    if ((isSimulating && chapterIdx === 2 && (quadrantId === 4 || quadrantId === 1)) || selectedPriorityRank !== null) {
      priorityQueue.forEach(item => {
        const isItemActive = effectivePriorityRank === item.rank;
        const targetEl = document.createElement('div');
        targetEl.innerHTML = renderPriorityRankMarkerHTML(item, isItemActive);
        addMarker(targetEl, toLngLat(item.coords), [0, -18]);
      });
    }

    // =========================================================================
    // QUAD 04 // Roadway Countdown, Alternate Spurs, & Helicopter Flight
    // =========================================================================
    if (quadrantId === 4) {
      const qRoadCoords = scenarioData.multi_modal_corridors.road.coordinates.map(c => toLngLat(c));
      const qRailCoords = scenarioData.multi_modal_corridors.rail.coordinates.map(c => toLngLat(c));
      const qBoatCoords = scenarioData.multi_modal_corridors.boat?.coordinates?.map(c => toLngLat(c)) || [];
      const qAirCoords = scenarioData.multi_modal_corridors.air.dispatch_path.map(c => toLngLat(c));

      const roadMidPt: [number, number] = qRoadCoords.length > 0 ? qRoadCoords[Math.floor(qRoadCoords.length / 2)] : toLngLat(scenarioData.epicenter_coords);
      const railMidPt: [number, number] = qRailCoords.length > 0 ? qRailCoords[Math.floor(qRailCoords.length / 2)] : roadMidPt;
      const boatMidPt: [number, number] = qBoatCoords.length > 0 ? qBoatCoords[Math.floor(qBoatCoords.length / 2)] : roadMidPt;
      const airMidPt: [number, number] = qAirCoords.length > 0 ? qAirCoords[Math.floor(qAirCoords.length / 2)] : roadMidPt;

      // -----------------------------------------------------------------------
      // CHAPTER 04: Highway Focus Only (NDRF Convoy Truck moved by syncRescueVehicleMarkers)
      // -----------------------------------------------------------------------
      if (isSimulating && chapterIdx === 3) {
        if (qRoadCoords.length > 1) {
          const isTruckHalted = isRedBlockedPhase || isRoadPermanentlyBlocked || chapter4Phase === 'ROAD_SEVERED' || roadCountdownSec <= 0;
          const countdownProgress = isTruckHalted ? 0.55 : Math.max(0.10, Math.min(0.55, 0.10 + ((5 - roadCountdownSec) / 5) * 0.45));
          const { coord: truckLngLat } = interpolateAlongPath(qRoadCoords, countdownProgress);

          if (isTruckHalted) {
            const pillEl = document.createElement('div');
            pillEl.className = 'tactical-floating-route-pill';
            pillEl.innerHTML = `
              <div style="background:#090A0D; border:2px solid #EF4444; color:#F5F5F2; padding:4px 8px; border-radius:2px; font-family:'IBM Plex Mono',monospace; font-size:10px; font-weight:900; display:flex; align-items:center; gap:6px; box-shadow:0 0 20px rgba(239,68,68,0.6);">
                <span style="color:#EF4444; font-size:13px; font-weight:900;">✕</span>
                <span style="color:#EF4444;">ROAD SUBMERGED > 0.8M // REROUTED</span>
              </div>
            `;
            addMarker(pillEl, truckLngLat, [0, 38]);
          }

          // Highway milestone shields
          const roadFractions = [0.25, 0.50, 0.75];
          roadFractions.forEach(frac => {
            const idx = Math.floor(qRoadCoords.length * frac);
            const pt = qRoadCoords[idx];
            if (pt) {
              const hwEl = document.createElement('div');
              hwEl.innerHTML = MapEffectsEngine.renderIndianHighwayMilestoneShieldHTML({
                nhNumber,
                nhLabel: hwLabel,
                isBlocked: isTruckHalted
              });
              addMarker(hwEl, pt, [0, -18]);
            }
          });
        }
      }

      // -----------------------------------------------------------------------
      // CHAPTER 05: Multi-Modal Alternate Corridors (Vehicles moved by syncRescueVehicleMarkers)
      // -----------------------------------------------------------------------
      else if (isSimulating && chapterIdx === 4) {
        // Highway: 3 Dimmed blocked milestone shields
        if (qRoadCoords.length > 0) {
          const roadFractions = [0.25, 0.50, 0.75];
          roadFractions.forEach(frac => {
            const idx = Math.floor(qRoadCoords.length * frac);
            const pt = qRoadCoords[idx];
            if (pt) {
              const hwEl = document.createElement('div');
              hwEl.innerHTML = MapEffectsEngine.renderIndianHighwayMilestoneShieldHTML({
                nhNumber,
                nhLabel: hwLabel,
                isBlocked: true,
                isDimmed: true
              });
              addMarker(hwEl, pt, [0, -18]);
            }
          });
        }

        // Sentence 3 (Airway / Helipad): Airbase Origin & Elevated Helipad (H) Marker
        if (beatIdx >= 2) {
          const airCorridor = scenarioData.multi_modal_corridors.air;
          if (airCorridor.airbase_coords) {
            const abEl = document.createElement('div');
            abEl.innerHTML = MapEffectsEngine.renderAirbaseOriginBadgeHTML(airbaseName);
            addMarker(abEl, toLngLat(airCorridor.airbase_coords), [0, -18]);
          }

          // Elevated Helipad (H) Marker
          const hlzEl = document.createElement('div');
          hlzEl.innerHTML = MapEffectsEngine.renderHelipadMarkerHTML(hlzShort);
          addMarker(hlzEl, shelterLngLat, [0, -14]);
        }
      }

      // -----------------------------------------------------------------------
      // CHAPTER 06: Convergent Shelter Rescue (Vehicles moved by syncRescueVehicleMarkers)
      // -----------------------------------------------------------------------
      else if (is4QuadGridPhase) {
        // Elevated Helipad (H) Destination Marker
        const hlzEl = document.createElement('div');
        hlzEl.innerHTML = MapEffectsEngine.renderHelipadMarkerHTML(hlzShort);
        addMarker(hlzEl, shelterLngLat, [0, -14]);
      }
    }
  }, [
    villages,
    reliefCenters,
    cellTowers,
    scenarioData,
    chapterIdx,
    isBeforeFloodPhase,
    isBeforeBlackoutPhase,
    isQuad2Blackout,
    isRoadStandbyPhase,
    isGreenCountdownPhase,
    greenCountdownSec,
    isRedBlockedPhase,
    isRoadPermanentlyBlocked,
    isRoadwayConvergentBlocked,
    isRailwayConvergentBlocked,
    isRailwayArrived,
    isRescueConvergedAtShelter,
    isOrangeAlternatePhase,
    is4QuadGridPhase,
    chapter4Phase,
    roadCountdownSec,
    roadDepthM,
    revealedCorridors,
    corridorDrawProgress,
    activeCh1Stop,
    chapterProgress,
    simTimeSec,
    isSimulating,
    beatIdx,
    onSelectVillage,
    onSelectRescueMode
  ]);

  // Sync Layers and Markers across Maps
  useEffect(() => {
    const maps = [
      { map: mapRef1.current, markers: markersRef1, qId: 1 as const },
      { map: mapRef2.current, markers: markersRef2, qId: 2 as const },
      { map: mapRef3.current, markers: markersRef3, qId: 3 as const },
      { map: mapRef4.current, markers: markersRef4, qId: 4 as const }
    ];

    maps.forEach(({ map, markers, qId }) => {
      if (!map) return;
      if (map.isStyleLoaded()) {
        updateVectorLayers(map, qId);
        renderQuadrantMarkers(map, markers, qId);
      } else {
        map.once('style.load', () => {
          updateVectorLayers(map, qId);
          renderQuadrantMarkers(map, markers, qId);
        });
      }
    });
  }, [updateVectorLayers, renderQuadrantMarkers]);

  // 60fps WebGL Paint & Animation Refresher
  useEffect(() => {
    if (!isSimulating || isPaused) return;

    let animId: number;
    const animate = () => {
      const nowMs = performance.now();
      const nowSec = nowMs / 1000;

      // Chapter 01: Flowing ice-blue river current stream downstream at 60fps (1.2 units/sec)
      if (chapterIdx === 0 && mapRef1.current) {
        const riverDash = MapEffectsEngine.getDownstreamCurrentDashArray(nowSec);
        try {
          if (mapRef1.current.getLayer('river-flow-line')) {
            mapRef1.current.setPaintProperty('river-flow-line', 'line-dasharray', riverDash);
          }
        } catch (e) { }

        // Chapter 01: Progressive laser route draw-in updates for Roadway (Line 2) & Railway (Line 3)
        if (beatIdx === 1 || beatIdx === 2) {
          updateVectorLayers(mapRef1.current, 1);
        }
      }

      // Chapter 02: Flood Wavefront shimmer pulse on SAR line layer (Quad 1 and 2)
      if (chapterIdx === 1) {
        const shimmer = MapEffectsEngine.getWavefrontShimmer(nowMs);
        [mapRef1.current, mapRef2.current].forEach(m => {
          if (m && m.isStyleLoaded() && m.getLayer('sar-line-layer')) {
            try {
              m.setPaintProperty('sar-line-layer', 'line-opacity', shimmer.lineOpacity);
              m.setPaintProperty('sar-line-layer', 'line-width', shimmer.lineWidth);
              m.setPaintProperty('sar-line-layer', 'line-color', shimmer.crestColor);
            } catch (e) { }
          }
        });

        // Chapter 02: Progressive two-stage flood expansion updates (Line 2 & Line 3)
        if (mapRef1.current && (beatIdx === 1 || beatIdx === 2)) {
          updateVectorLayers(mapRef1.current, 1);
        }
      }

      const map4 = mapRef4.current;
      if (map4 && map4.isStyleLoaded()) {
        // Chapter 04 Standby: Highway calm sine-wave pulse (3.6s period, opacity 0.65 - 1.0)
        if (isRoadStandbyPhase && map4.getLayer('roadway-corridor-layer')) {
          const calmOpacity = Math.max(0.65, Math.min(1.0, 0.825 + 0.175 * Math.sin(nowSec * (2 * Math.PI / 3.6))));
          try {
            map4.setPaintProperty('roadway-corridor-layer', 'line-opacity', calmOpacity);
          } catch (e) { }
        }

        // Chapter 04 Countdown: Highway alert sine-wave pulse (3.6s period, opacity 0.65 - 1.0)
        if (isGreenCountdownPhase && map4.getLayer('roadway-corridor-layer')) {
          const alertOpacity = Math.max(0.65, Math.min(1.0, 0.825 + 0.175 * Math.sin(nowSec * (2 * Math.PI / 3.6))));
          try {
            map4.setPaintProperty('roadway-corridor-layer', 'line-opacity', alertOpacity);
          } catch (e) { }
        }

        // Chapter 05: Progressive route laser-draw continuous render
        if (isOrangeAlternatePhase) {
          updateVectorLayers(map4, 4);
        }

        // Chapter 06: Marching-ants dashed rescue vectors at 60fps
        if (is4QuadGridPhase) {
          const marchingDashArray = MapEffectsEngine.getMarchingDashArray(nowMs, 250);
          try {
            if (map4.getLayer('boat-corridor-layer')) {
              map4.setPaintProperty('boat-corridor-layer', 'line-dasharray', marchingDashArray);
            }
            if (map4.getLayer('air-corridor-layer')) {
              map4.setPaintProperty('air-corridor-layer', 'line-dasharray', marchingDashArray);
            }
          } catch (e) { }
        }
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(animId);
    };
  }, [
    isSimulating,
    isPaused,
    chapterIdx,
    isRoadStandbyPhase,
    isGreenCountdownPhase,
    isOrangeAlternatePhase,
    is4QuadGridPhase,
    updateVectorLayers
  ]);

  // Expand / Restore quadrant toggle
  const toggleExpand = (qId: number) => {
    setExpandedQuadrant(prev => (prev === qId ? null : qId));
  };

  const isVisible = (qId: number) => expandedQuadrant === null || expandedQuadrant === qId;

  return (
    <div className="quad-grid-container relative select-none">

      {/* 250ms Optical Shutter Blink Flash Overlay on Phase Transitions */}
      {isShutterBlink && (
        <div className="absolute inset-0 bg-white shutter-flash z-50 pointer-events-none" />
      )}

      {/* Chapter 01 Pre-Flood Baseline 4-Stop HUD Pill (Top Left Glassmorphism HUD) */}
      {isBeforeFloodPhase && (
        <div className="glass-hud-pill frosted-glass-hud frosted-glass-hud-top-left border-[#22C55E]/40 text-[#22C55E] flex items-center gap-2 calm-pulse">
          <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
          <span className="font-bold text-[#F5F5F2]">
            {isSimulating ? (
              activeCh1Stop === 1 ? 'RIVER MONITORING:' :
              activeCh1Stop === 2 ? 'TRANSPORT ARTERIES:' :
              activeCh1Stop === 3 ? 'CRITICAL INFRASTRUCTURE:' : 'TELECOM GRID:'
            ) : 'PRE-FLOOD BASELINE:'}
          </span>
          <span className="text-[#22C55E] font-black">
            {isSimulating ? (
              activeCh1Stop === 1 ? `FLOW: ${satMeta.baselineDischargeM3s.toLocaleString()} m³/s // NORMAL LEVEL` :
              activeCh1Stop === 2 ? `${breachMeta.primaryBridgeName.includes('NH') ? 'NATIONAL HIGHWAY' : 'HIGHWAY'} & RAILWAY OPEN` :
              activeCh1Stop === 3 ? `${breachMeta.primaryBridgeName.toUpperCase()} [SPAN OK] // ${breachMeta.bazaarName.toUpperCase()} [NORMAL]` :
              '4G/5G ONLINE // ALL TOWER CELLS OPERATIONAL'
            ) : 'HIGHWAYS & RAIL OPEN // 100% TELECOM ONLINE'}
          </span>
        </div>
      )}

      {/* Chapter 02 Post-Flood Surge Impact HUD Pill with Vertical Water-Depth Bar Gauge (84px x 14px) */}
      {chapterIdx === 1 && (
        <div className="glass-hud-pill frosted-glass-hud frosted-glass-hud-top-left border-[#EF4444]/60 text-[#F5F5F2] flex items-center gap-3 p-2.5 z-40">
          {/* Vertical 84px x 14px Water Column Meter */}
          <div className="flex flex-col items-center gap-0.5 shrink-0">
            <span className="text-[7.5px] font-mono text-[#9E9E98] font-bold">MAX</span>
            <div
              className="relative rounded-[2px] overflow-hidden border border-white/30 flex flex-col-reverse shadow-[inset_0_0_8px_rgba(0,0,0,0.85)]"
              style={{
                height: '84px',
                width: '14px',
                background: 'rgba(9, 10, 13, 0.94)'
              }}
            >
              {/* Reference Danger Threshold Marker at 50% */}
              <div
                className="absolute w-full border-t border-dashed border-[#EF4444] z-10"
                style={{ bottom: '50%' }}
                title="DANGER MARK"
              />
              <div className="absolute w-full border-t border-white/20" style={{ bottom: '25%' }} />
              <div className="absolute w-full border-t border-white/20" style={{ bottom: '75%' }} />

              {/* Animated Rising Water Column (0% -> 100%, Amber -> Crimson) */}
              <div
                className="w-full transition-all duration-300 relative"
                style={{
                  height: `${Math.round(ch2WaterMeterFraction * 100)}%`,
                  background: ch2WaterMeterM >= breachMeta.surgeHeightM * 0.45
                    ? 'linear-gradient(to top, #DC2626, #EF4444)'
                    : 'linear-gradient(to top, #D97706, #F59E0B)',
                  boxShadow: ch2WaterMeterM >= breachMeta.surgeHeightM * 0.45
                    ? '0 0 10px rgba(239, 68, 68, 0.85)'
                    : '0 0 8px rgba(245, 158, 11, 0.6)'
                }}
              >
                {/* Glowing Surging Wavefront Crest Surface */}
                <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
              </div>
            </div>
            <span className="text-[7.5px] font-mono text-[#9E9E98] font-bold">0.0M</span>
          </div>

          {/* Telemetry Readouts and Status Badges */}
          <div className="flex flex-col justify-between h-[84px] py-0.5">
            <div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${ch2WaterMeterM >= breachMeta.surgeHeightM * 0.45 ? 'bg-[#EF4444]' : 'bg-[#F59E0B]'} calm-pulse`}
                />
                <span className="font-mono text-[9px] font-bold tracking-widest text-[#9E9E98] uppercase">
                  WATER-LEVEL SURGE GAUGE // H(t)
                </span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span
                  className={`text-xl font-black font-mono tracking-tight ${
                    ch2WaterMeterM >= breachMeta.surgeHeightM * 0.45 ? 'text-[#EF4444]' : 'text-[#F59E0B]'
                  }`}
                >
                  +{ch2WaterMeterM.toFixed(2)}m
                </span>
                <span className="text-[10px] font-mono text-[#9E9E98] font-bold">
                  / +{breachMeta.surgeHeightM.toFixed(1)}m PEAK
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-0.5 border-t border-white/10 pt-1">
              <div className="flex items-center gap-2 text-[9.5px] font-mono font-bold">
                <span className="text-[#9E9E98]">STATUS:</span>
                <span
                  className={`px-1.5 py-0.5 rounded-[2px] ${
                    ch2WaterMeterM >= breachMeta.surgeHeightM * 0.45
                      ? 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40 font-extrabold'
                      : 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40'
                  }`}
                >
                  {ch2WaterMeterM >= breachMeta.surgeHeightM * 0.45
                    ? '⚠ DANGER CLEARANCE BREACHED'
                    : 'SURGE INFLOW ACCELERATING'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-mono text-[#9E9E98]">
                <span>DISCHARGE:</span>
                <span className="text-[#38BDF8] font-bold">
                  {Math.round(
                    satMeta.baselineDischargeM3s +
                      ch2WaterMeterFraction * (satMeta.peakDischargeM3s - satMeta.baselineDischargeM3s)
                  ).toLocaleString()}{' '}
                  m³/s
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chapter 03 Silent Distress Triage HUD Pill (Top Left Glassmorphism HUD) */}
      {chapterIdx === 2 && (
        <div className="glass-hud-pill frosted-glass-hud frosted-glass-hud-top-left border-[#F59E0B]/50 text-[#F59E0B] flex items-center gap-2 calm-pulse">
          <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
          <span className="font-bold text-[#F5F5F2]">SILENT DISTRESS TRIAGE:</span>
          <span className="text-[#F59E0B] font-black">0 CALLS OVERRIDE → TARGET #1 PRIORITY 98/100</span>
        </div>
      )}

      {/* Chapter 04 Unified Closure Clock Pill (Top Left Glassmorphism HUD) */}
      {isSimulating && chapterIdx === 3 && (
        <div
          className={`glass-hud-pill frosted-glass-hud frosted-glass-hud-top-left border text-[#F5F5F2] flex items-center gap-2 ${
            isRedBlockedPhase || isRoadPermanentlyBlocked
              ? 'border-[#EF4444]/70 bg-[#090A0D]/90 text-[#EF4444]'
              : isGreenCountdownPhase
              ? 'border-[#F59E0B]/70 bg-[#090A0D]/90 text-[#F59E0B] calm-pulse'
              : 'border-[#22C55E]/70 bg-[#090A0D]/90 text-[#22C55E] calm-pulse'
          }`}
          style={{
            maxWidth: '380px',
            boxShadow:
              isRedBlockedPhase || isRoadPermanentlyBlocked
                ? '0 0 16px rgba(239,68,68,0.5)'
                : '0 0 16px rgba(245,158,11,0.4)'
          }}
        >
          {isRedBlockedPhase || isRoadPermanentlyBlocked ? (
            <>
              <span className="text-[#EF4444] font-black text-sm">✕</span>
              <span className="font-bold text-[#EF4444]">
                {hwLabel} BLOCKED // SUBMERGED ({roadDepthM.toFixed(1)}m)
              </span>
            </>
          ) : isGreenCountdownPhase ? (
            <>
              <span className="w-2 h-2 rounded-full bg-[#EF4444] calm-pulse shrink-0" />
              <span className="font-mono font-bold text-[#F5F5F2]">
                ⏱ {hwLabel} CLOSURE CLOCK: 0{roadCountdownSec}.0s
              </span>
              <span className="text-[#F59E0B] text-[9px] font-mono shrink-0">
                | DEPTH: {roadDepthM.toFixed(1)}m → 1.9m
              </span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-[#22C55E] calm-pulse shrink-0" />
              <span className="font-mono font-bold text-[#22C55E]">
                ⏱ {hwLabel} CLOSURE CLOCK: 05.0s
              </span>
              <span className="text-[#9E9E98] text-[9px] font-mono shrink-0">
                | DEPTH: {roadDepthM.toFixed(1)}m (WINDOW OPEN)
              </span>
            </>
          )}
        </div>
      )}

      {/* Chapter 03 Synchronized Priority Rescue Target Floating Glass Pill (Bottom Left) */}
      {isSimulating && chapterIdx === 2 && activePriorityItem && (
        <div
          className="glass-hud-pill absolute bottom-3 left-3 z-30 pointer-events-none bg-[#090A0D]/95 border border-white/20 p-2.5 rounded-[3px] flex flex-col gap-1 max-w-[340px] shadow-[0_0_20px_rgba(0,0,0,0.85)] backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b border-white/[0.1] pb-1">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold">
              <span
                className="px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-black"
                style={{
                  backgroundColor: activePriorityItem.rank <= 2 ? 'rgba(239,68,68,0.2)' : activePriorityItem.rank === 3 ? 'rgba(245,158,11,0.2)' : 'rgba(34,197,94,0.2)',
                  color: activePriorityItem.rank <= 2 ? '#EF4444' : activePriorityItem.rank === 3 ? '#F59E0B' : '#22C55E',
                  border: `1px solid ${activePriorityItem.rank <= 2 ? '#EF4444' : activePriorityItem.rank === 3 ? '#F59E0B' : '#22C55E'}`
                }}
              >
                [ #{activePriorityItem.rank} ]
              </span>
              <span className="text-[#F5F5F2] tracking-wider uppercase font-black">{activePriorityItem.name}</span>
            </div>
            <span
              className="font-mono text-[10px] font-black tabular-nums"
              style={{ color: activePriorityItem.rank <= 2 ? '#EF4444' : activePriorityItem.rank === 3 ? '#F59E0B' : '#22C55E' }}
            >
              {activePriorityItem.score}/100
            </span>
          </div>
          <div className="flex items-center justify-between text-[9px] font-mono text-[#9E9E98]">
            <span className="text-[#EF4444] font-bold">{activePriorityItem.statusTag}</span>
            <span className="text-[#F5F5F2] font-semibold">{activePriorityItem.impactDetail}</span>
          </div>
          <div className="flex items-center justify-between text-[8.5px] font-mono border-t border-white/[0.08] pt-1">
            <span className="text-[#9E9E98]">
              TRIAGE: 0.40·H + 0.35·ISO + 0.25·SIL
            </span>
            <span
              className="font-bold px-1 py-0.2 rounded"
              style={{
                color: activePriorityItem.modeCategory === 'AIRWAYS' ? '#4ADE80' : activePriorityItem.modeCategory === 'WATERWAYS' ? '#06B6D4' : '#22C55E'
              }}
            >
              {activePriorityItem.assignedMode}
            </span>
          </div>
        </div>
      )}

      {/* Chapter 05 Alternate Corridors Alert Pill (Top Left Glassmorphism HUD) */}
      {isSimulating && chapterIdx === 4 && (
        <div
          className="glass-hud-pill frosted-glass-hud frosted-glass-hud-top-left border border-[#F59E0B]/60 text-[#F59E0B] flex items-center gap-2 calm-pulse"
          style={{
            maxWidth: '400px',
            boxShadow: '0 0 16px rgba(245,158,11,0.4)'
          }}
        >
          <Compass className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
          <span className="font-bold text-[#F5F5F2]">
            {beatIdx === 0 ? 'CORRIDOR 01 // RAILWAY:' : beatIdx === 1 ? 'CORRIDOR 02 // WATERWAY:' : 'CORRIDOR 03 // AIRWAY:'}
          </span>
          <span className="text-[#F59E0B] truncate">
            {beatIdx === 0
              ? `SURVIVING SPUR → ${railLabel}`
              : beatIdx === 1
              ? 'NDRF BOAT CHANNEL → RIVERBED'
              : `IAF AIRLIFT → ${hlzShort} HLZ (+340M)`}
          </span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* QUAD 01 // DAYLIGHT OPTICAL SATELLITE (BEFORE vs. AFTER FLOOD)              */}
      {/* ========================================================================= */}
      <div
        className={`quad-panel transition-all duration-150 ${!isVisible(1) ? 'is-hidden !hidden' : expandedQuadrant === 1 ? 'is-expanded !col-span-2 !row-span-2 !z-20' : ''}`}
      >
        <div className="corner-bracket-tl" /><div className="corner-bracket-tr" />
        <div className="corner-bracket-bl" /><div className="corner-bracket-br" />

        {/* 34px Single-Line Top HUD Header */}
        <div className="quad-header">
          <div className="flex items-center gap-2 shrink-0 min-w-0">
            <span className={`w-2 h-2 rounded-[1px] ${is4QuadGridPhase ? (isRoadwayConvergentBlocked ? 'bg-[#EF4444]' : 'bg-[#F59E0B]') : (isBeforeFloodPhase ? 'bg-[#22C55E]' : 'bg-[#EF4444]')}`} />
            <span className="font-bold text-[#F5F5F2] tracking-wider text-[11px] uppercase truncate">
              {isSimulating && chapterIdx === 2 ? 'QUAD 01 // OPTICAL FLOOD EXTENT' : 'QUAD 01 // OPTICAL SATELLITE'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className={`px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-bold border max-w-[175px] truncate shrink-0 ${
              isBeforeFloodPhase
                ? 'text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/30'
                : 'text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/30'
            }`}>
              {isBeforeFloodPhase ? `SENTINEL-2 // ${satMeta.baselineDate}` : `SENTINEL-1/2 // ${satMeta.crisisDate}`}
            </span>
            <span className="text-[#9E9E98] text-[9.5px] font-mono hidden md:inline font-bold shrink-0">
              {isBeforeFloodPhase
                ? `FLOW: ${satMeta.baselineDischargeM3s.toLocaleString()} m³/s`
                : `PEAK: ${(liveDischarge && liveDischarge > 10 ? liveDischarge : satMeta.peakDischargeM3s).toLocaleString()} m³/s`}
            </span>

            <button
              onClick={() => toggleExpand(1)}
              className="px-1.5 py-0.5 border border-white/20 hover:border-white/50 text-[#9E9E98] hover:text-[#F5F5F2] rounded-[2px] transition tracking-wider text-[10px] font-bold bg-[#111318] shrink-0 whitespace-nowrap"
            >
              {expandedQuadrant === 1 ? '[ RESTORE ]' : '[ EXPAND ]'}
            </button>
          </div>
        </div>

        {/* 2D WebGL Canvas */}
        <div className="flex-1 w-full relative min-h-0 overflow-hidden">
          <div ref={containerRef1} className="w-full h-full absolute inset-0" />

          {/* Chapter 06 4-Quadrant Convergent Multi-Modal Rescue HUD (Strictly bounded inside Quad 01 canvas) */}
          {is4QuadGridPhase && (
            <div className="glass-hud-pill absolute top-2.5 left-2.5 z-30 pointer-events-none border border-[#22C55E]/60 text-[#F5F5F2] flex items-center gap-2 backdrop-blur-md bg-[#090A0D]/90 px-2.5 py-1 text-[10px] rounded-[4px] max-w-[calc(100%-16px)] overflow-hidden shadow-[0_0_14px_rgba(34,197,94,0.35)]">
              <div className="flex items-center gap-1.5 shrink-0 min-w-0">
                <span className="w-2 h-2 rounded-[1px] bg-[#22C55E] calm-pulse shrink-0" />
                <span className="font-bold text-[#F5F5F2] shrink-0">CONVERGENT RESCUE:</span>
                <span className="text-[#22C55E] font-extrabold truncate">SAFE SHELTER (+340M)</span>
              </div>
              <span className="text-white/20 shrink-0">|</span>
              <div className="flex items-center gap-2 text-[10px] font-bold shrink-0">
                <span className={isRoadwayConvergentBlocked ? 'text-[#EF4444]' : 'text-[#F59E0B]'}>
                  RD {isRoadwayConvergentBlocked ? '✕' : '⏱'}
                </span>
                <span className={isRailwayArrived ? 'text-[#22C55E]' : 'text-[#F59E0B]'}>
                  RL {isRailwayArrived ? '✔' : '⏱'}
                </span>
                <span className={isRescueConvergedAtShelter ? 'text-[#22C55E]' : 'text-[#06B6D4]'}>
                  BT {isRescueConvergedAtShelter ? '✔' : '⏱'}
                </span>
                <span className={isRescueConvergedAtShelter ? 'text-[#22C55E]' : 'text-[#4ADE80]'}>
                  AIR {isRescueConvergedAtShelter ? '✔' : '⏱'}
                </span>
              </div>
            </div>
          )}
          {/* Automated Vertical Optical Scanner Wipe across Quad 01 during Chapter 02 */}
          {isSimulating && chapterIdx === 1 && (
            <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
              {/* Pre-Crisis Dry Season Satellite Label (Right / Unscanned Side) */}
              <div className="absolute top-3 right-3 bg-[#090A0D]/90 border border-white/20 text-[#9E9E98] px-2 py-0.5 rounded-[2px] font-mono text-[9px] font-bold z-10">
                [ SENTINEL-2 // PRE-CRISIS BASELINE ]
              </div>

              {/* Storm-Darkened Wet Satellite Terrain Contrast & NASA GIBS Flood Layer Behind Scanner Wipe */}
              <div
                className="absolute top-0 bottom-0 left-0 border-r-2 border-[#22C55E]"
                style={{
                  width: `${Math.round(chapterProgress * 100)}%`,
                  backdropFilter: 'contrast(1.22) brightness(0.88)',
                  background: 'rgba(3, 105, 161, 0.14)'
                }}
              >
                <div className="absolute top-3 left-3 bg-[#090A0D]/95 border border-[#22C55E] text-[#22C55E] px-2 py-0.5 rounded-[2px] font-mono text-[9.5px] font-bold flex items-center gap-1.5 shadow-[0_0_12px_rgba(34,197,94,0.4)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] calm-pulse" />
                  <span>NASA GIBS TERRA DATED FLOOD WIPE: {Math.round(chapterProgress * 100)}% // {satMeta.crisisDate}</span>
                </div>
              </div>

              {/* Glowing Scanner Line with Attached HUD Water Level Meter */}
              <div
                className="absolute top-0 bottom-0 w-[3px] bg-[#22C55E] shadow-[0_0_16px_#22C55E,0_0_32px_rgba(34,197,94,0.6)]"
                style={{ left: `${Math.round(chapterProgress * 100)}%` }}
              >
                <div
                  className="hud-water-level-card glass-hud-pill absolute top-12"
                  style={{
                    left: chapterProgress > 0.65 ? 'auto' : '14px',
                    right: chapterProgress > 0.65 ? '14px' : 'auto',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '9.5px', fontWeight: 800, color: '#38BDF8' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#38BDF8' }} className="calm-pulse" />
                    <span>RISING WATER LEVEL H(t)</span>
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 900, color: '#F5F5F2', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                    <span>+{ch2WaterMeterM.toFixed(2)}m</span>
                    <span style={{ fontSize: '10px', color: '#9E9E98', fontWeight: 600 }}>/ +{breachMeta.surgeHeightM.toFixed(1)}m PEAK</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', fontSize: '9px', borderTop: '1px solid rgba(56,189,248,0.3)', paddingTop: '2px' }}>
                    <span style={{ color: '#9E9E98' }}>SURGE DISCHARGE:</span>
                    <span style={{ color: '#38BDF8', fontWeight: 800 }}>
                      {Math.round(satMeta.baselineDischargeM3s + ch2WaterMeterFraction * (satMeta.peakDischargeM3s - satMeta.baselineDischargeM3s)).toLocaleString()} m³/s
                    </span>
                  </div>
                </div>

                <div className="absolute top-1/2 -translate-y-1/2 left-2 bg-[#090A0D]/95 border border-[#22C55E] text-[#F5F5F2] px-2 py-1 rounded-[2px] font-mono text-[9.5px] font-bold whitespace-nowrap shadow-lg">
                  ▼ SATELLITE WIPE // FLOOD SURGE IMPACT
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* QUAD 02 // NASA VIIRS NIGHT SATELLITE (BEFORE vs. AFTER DISASTER NIGHT)     */}
      {/* ========================================================================= */}
      <div
        className={`quad-panel transition-all duration-150 ${!isVisible(2) ? 'is-hidden !hidden' : expandedQuadrant === 2 ? 'is-expanded !col-span-2 !row-span-2 !z-20' : ''}`}
      >
        <div className="corner-bracket-tl" /><div className="corner-bracket-tr" />
        <div className="corner-bracket-bl" /><div className="corner-bracket-br" />

        {/* 34px Single-Line Top HUD Header */}
        <div className="quad-header">
          <div className="flex items-center gap-2 shrink-0 min-w-0">
            <span className={`w-2 h-2 rounded-[1px] ${is4QuadGridPhase ? (isRailwayArrived ? 'bg-[#22C55E]' : 'bg-[#F59E0B]') : (!isQuad2Blackout ? 'bg-[#F59E0B]' : 'bg-[#EF4444]')}`} />
            <span className="font-bold text-[#F5F5F2] tracking-wider text-[11px] uppercase truncate">
              {is4QuadGridPhase ? 'QUAD 02 // RAILWAYS VECTOR' : 'QUAD 02 // NASA VIIRS NIGHT'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {is4QuadGridPhase ? (
              <span className={`px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-bold border max-w-[175px] truncate shrink-0 ${
                isRailwayArrived
                  ? 'text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/30'
                  : 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/30'
              }`}>
                {isRailwayArrived ? 'RAIL // ARRIVED' : 'RAIL // ACTIVE'}
              </span>
            ) : isSimulating && chapterIdx === 2 ? (
              <span className="px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-bold border border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444] max-w-[175px] truncate shrink-0">
                VIIRS DNB // -88% RADIANCE
              </span>
            ) : (
              <button
                onClick={() => setQuad2NightToggle(prev => (prev === 'BEFORE' ? 'AFTER' : 'BEFORE'))}
                className={`px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-bold border transition cursor-pointer flex items-center gap-1 max-w-[175px] truncate shrink-0 ${
                  !isQuad2Blackout
                    ? 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/40 hover:bg-[#F59E0B]/20'
                    : 'text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/40 hover:bg-[#EF4444]/20'
                }`}
                title="Click to toggle Before Disaster / After Blackout Night view"
              >
                <Moon className="w-3 h-3 shrink-0" />
                <span className="truncate">{!isQuad2Blackout ? 'VIIRS // BEFORE' : 'VIIRS DNB // AFTER (-88%)'}</span>
              </button>
            )}
            <button
              onClick={() => toggleExpand(2)}
              className="px-1.5 py-0.5 border border-white/20 hover:border-white/50 text-[#9E9E98] hover:text-[#F5F5F2] rounded-[2px] transition tracking-wider text-[10px] font-bold bg-[#111318] shrink-0 whitespace-nowrap"
            >
              {expandedQuadrant === 2 ? '[ RESTORE ]' : '[ EXPAND ]'}
            </button>
          </div>
        </div>

        {/* 2D WebGL Canvas */}
        <div className="flex-1 w-full relative min-h-0 overflow-hidden">
          <div ref={containerRef2} className="w-full h-full absolute inset-0" />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* QUAD 03 // TELECOM & POWER GRID (BEFORE vs. AFTER BLACKOUT)                 */}
      {/* ========================================================================= */}
      <div
        className={`quad-panel transition-all duration-150 ${!isVisible(3) ? 'is-hidden !hidden' : expandedQuadrant === 3 ? 'is-expanded !col-span-2 !row-span-2 !z-20' : ''}`}
      >
        <div className="corner-bracket-tl" /><div className="corner-bracket-tr" />
        <div className="corner-bracket-bl" /><div className="corner-bracket-br" />

        {/* 34px Single-Line Top HUD Header */}
        <div className="quad-header">
          <div className="flex items-center gap-2 shrink-0 min-w-0">
            <span className={`w-2 h-2 rounded-[1px] ${is4QuadGridPhase ? 'bg-[#22C55E]' : (isBeforeBlackoutPhase ? 'bg-[#22C55E]' : 'bg-[#EF4444]')}`} />
            <span className="font-bold text-[#F5F5F2] tracking-wider text-[11px] uppercase truncate">
              {is4QuadGridPhase ? 'QUAD 03 // WATERWAYS VECTOR' : 'QUAD 03 // TELECOM & POWER GRID'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className={`px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-bold border max-w-[175px] truncate shrink-0 ${isBeforeBlackoutPhase
              ? 'text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/30'
              : 'text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/30'
              }`}>
              {is4QuadGridPhase
                ? (isRescueConvergedAtShelter ? 'BOAT // DOCKED' : 'BOAT // GEMINI INGRESS')
                : (isSimulating && chapterIdx === 2
                  ? 'SILENT DISTRESS // OVERRIDE'
                  : (isBeforeBlackoutPhase ? 'TELECOM // 100% ONLINE' : 'TELECOM // BLACKOUT'))}
            </span>
            <span className="text-[#9E9E98] text-[9.5px] font-mono hidden md:inline font-bold shrink-0">
              {isSimulating && chapterIdx === 2
                ? 'TOWERS: 0 ONLINE'
                : (isBeforeBlackoutPhase ? 'RSSI: -68 dBm' : 'TOWERS: 0 ONLINE')}
            </span>

            <button
              onClick={() => toggleExpand(3)}
              className="px-1.5 py-0.5 border border-white/20 hover:border-white/50 text-[#9E9E98] hover:text-[#F5F5F2] rounded-[2px] transition tracking-wider text-[10px] font-bold bg-[#111318] shrink-0 whitespace-nowrap"
            >
              {expandedQuadrant === 3 ? '[ RESTORE ]' : '[ EXPAND ]'}
            </button>
          </div>
        </div>

        {/* 2D WebGL Canvas */}
        <div className="flex-1 w-full relative min-h-0 overflow-hidden">
          <div ref={containerRef3} className="w-full h-full absolute inset-0" />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* QUAD 04 // MULTI-MODAL RESCUE ROUTE CASCADE & AIRWAYS CONVERGENCE          */}
      {/* ========================================================================= */}
      <div
        className={`quad-panel transition-all duration-150 ${!isVisible(4) ? 'is-hidden !hidden' : expandedQuadrant === 4 ? 'is-expanded !col-span-2 !row-span-2 !z-20' : ''}`}
      >
        <div className="corner-bracket-tl" /><div className="corner-bracket-tr" />
        <div className="corner-bracket-bl" /><div className="corner-bracket-br" />

        {/* 34px Single-Line Top HUD Header */}
        <div className="quad-header">
          <div className="flex items-center gap-2 shrink-0 min-w-0">
            <span className={`w-2 h-2 rounded-[1px] ${isRoadPermanentlyBlocked ? 'bg-[#EF4444]' : 'bg-[#22C55E]'}`} />
            <span className="font-bold text-[#F5F5F2] tracking-wider text-[11px] uppercase truncate">
              {is4QuadGridPhase ? 'QUAD 04 // AIRWAYS VECTOR' : isSimulating && chapterIdx === 2 ? 'QUAD 04 // RESCUE & TRIAGE GRID' : 'QUAD 04 // MULTI-MODAL RESCUE'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-bold border text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/30 max-w-[175px] truncate shrink-0">
              {is4QuadGridPhase
                ? (isRescueConvergedAtShelter ? 'AIR // HLZ TOUCHDOWN' : 'AIR // MI-17V5 LOCKED')
                : (isSimulating && chapterIdx === 2 ? 'CORRIDORS // MAPPED' : 'CORRIDORS // ACTIVE')}
            </span>
            <div className="hidden lg:flex items-center gap-1 text-[9px] font-mono font-bold shrink-0">
              <span className={isRoadwayConvergentBlocked || isRedBlockedPhase || (isSimulating && chapterIdx === 2) ? 'text-[#EF4444]' : isGreenCountdownPhase ? 'text-[#F59E0B] animate-pulse' : 'text-[#22C55E]'}>
                RD:{isRoadwayConvergentBlocked || isRedBlockedPhase || (isSimulating && chapterIdx === 2) ? '✕' : isGreenCountdownPhase ? `0${roadCountdownSec}s` : isRoadStandbyPhase ? 'STANDBY' : 'OK'}
              </span>
              <span className={isRailwayArrived ? 'text-[#22C55E]' : (isSimulating && chapterIdx === 2) ? 'text-[#F59E0B]' : 'text-[#9E9E98]'}>
                RL:{isRailwayArrived ? 'OK' : (isSimulating && chapterIdx === 2) ? 'STANDBY' : 'OK'}
              </span>
              <span className="text-[#22C55E]">
                BT:OK
              </span>
              <span className="text-[#22C55E]">
                AR:OK
              </span>
            </div>

            <button
              onClick={() => toggleExpand(4)}
              className="px-1.5 py-0.5 border border-white/20 hover:border-white/50 text-[#9E9E98] hover:text-[#F5F5F2] rounded-[2px] transition tracking-wider text-[10px] font-bold bg-[#111318] shrink-0 whitespace-nowrap"
            >
              {expandedQuadrant === 4 ? '[ RESTORE ]' : '[ EXPAND ]'}
            </button>
          </div>
        </div>

        {/* 2D WebGL Canvas */}
        <div className="flex-1 w-full relative min-h-0 overflow-hidden">
          <div ref={containerRef4} className="w-full h-full absolute inset-0" />
          {is4QuadGridPhase && beatIdx >= 3 && (
            <div className="glass-hud-pill absolute bottom-2.5 left-2.5 z-50 pointer-events-none rounded-[4px] border border-[#22C55E]/60 text-[#22C55E] font-mono font-bold tracking-wider flex items-center gap-1.5 shadow-[0_0_12px_rgba(34,197,94,0.3)] bg-[#090A0D]/85 backdrop-blur-md px-2.5 py-1 text-[10px] max-w-[240px]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] calm-pulse shrink-0" />
              <span className="truncate">MISSION LOCKED // AIRWAYS + WATERWAYS → SHELTER</span>
            </div>
          )}
        </div>
      </div>

      {/* Floating Frosted Glass Tactical Map Legend Key (Bottom-Right: bottom: 8px; right: 8px; z-index: 50) */}
      <div
        className="absolute bottom-2 right-2 z-50 pointer-events-none rounded-[4px] border border-white/20 bg-[#090A0D]/90 backdrop-blur-md px-2 py-1 text-[9.5px] font-mono shadow-[0_4px_24px_rgba(0,0,0,0.7)] flex flex-col gap-1 min-w-[190px]"
        style={{ pointerEvents: 'none', bottom: '8px', right: '8px', fontSize: '9.5px', padding: '5px 8px', minWidth: '190px' }}
      >
        <div className="flex items-center justify-between border-b border-white/15 pb-1 mb-0.5">
          <span className="text-[#9E9E98] font-bold tracking-wider text-[9px] uppercase">TACTICAL ROUTE KEY</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] calm-pulse" />
        </div>
        <div className="flex items-center gap-2 font-bold">
          <span className="text-[#22C55E] tracking-tighter text-sm font-black w-6 text-center">━━</span>
          <span className="text-[#F5F5F2] text-[9.5px]">NATIONAL HIGHWAY (NH)</span>
        </div>
        <div className="flex items-center gap-2 font-bold">
          <span className="text-[#F59E0B] tracking-tighter text-xs font-black w-6 text-center">╋╋</span>
          <span className="text-[#F5F5F2] text-[9.5px]">RAILWAY TRACK (CROSS-TIE)</span>
        </div>
        <div className="flex items-center gap-2 font-bold">
          <span className="text-[#06B6D4] tracking-tighter text-xs font-black w-6 text-center">┄┄</span>
          <span className="text-[#F5F5F2] text-[9.5px]">WATERWAY (NDRF BOAT)</span>
        </div>
        <div className="flex items-center gap-2 font-bold">
          <span className="w-6 text-center flex items-center justify-center">
            <span className="w-4 h-4 rounded-full border border-[#4ADE80] text-[#4ADE80] text-[9px] font-black flex items-center justify-center leading-none">
              H
            </span>
          </span>
          <span className="text-[#F5F5F2] text-[9.5px]">AIRWAY & ELEVATED HELIPAD</span>
        </div>
      </div>

      {/* Dedicated High-Visibility Mobile Network Signal & Blackout Animation Engine */}
      <MobileNetworkLayer
        map={mapRef1.current}
        scenarioId={currentScenarioId}
        chapterIdx={chapterIdx}
        beatIdx={beatIdx}
        isSimulating={isSimulating}
        isPaused={isPaused}
        quadrantId={1}
        villages={villages}
      />
      <MobileNetworkLayer
        map={mapRef3.current}
        scenarioId={currentScenarioId}
        chapterIdx={chapterIdx}
        beatIdx={beatIdx}
        isSimulating={isSimulating}
        isPaused={isPaused}
        quadrantId={3}
        villages={villages}
      />

      {/* Dedicated Single-Instance 60fps Rescue Vehicle Marker Layer (Chapters 04, 05, 06) */}
      <VehicleMarkerLayer
        map1={mapRef1.current}
        map2={mapRef2.current}
        map3={mapRef3.current}
        map4={mapRef4.current}
        scenarioData={scenarioData}
        hlzShort={hlzShort}
        chapterIdx={chapterIdx}
        beatIdx={beatIdx}
        isSimulating={isSimulating}
        isPaused={isPaused}
        chapterProgress={chapterProgress}
        roadCountdownSec={roadCountdownSec}
        isRedBlockedPhase={isRedBlockedPhase}
        isRoadPermanentlyBlocked={isRoadPermanentlyBlocked}
        chapter4Phase={chapter4Phase}
        ch5RailDrawStartRef={ch5RailDrawStartRef}
        ch5BoatDrawStartRef={ch5BoatDrawStartRef}
        ch5AirDrawStartRef={ch5AirDrawStartRef}
      />

    </div>
  );
};
