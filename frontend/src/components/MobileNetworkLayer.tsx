import React, { useEffect, useRef, useMemo } from 'react';
import mapboxgl from 'mapbox-gl';
import { Village } from '../types';

export interface MobileTowerData {
  id: string;
  name: string;
  coords: [number, number]; // [lat, lon]
}

export interface TelecomSettlementData {
  name: string;
  coords: [number, number]; // [lat, lon]
  isBazaar?: boolean;
}

export interface ScenarioTelecomMeta {
  towers: MobileTowerData[];
  settlements: TelecomSettlementData[];
  silentDistressVillage: {
    name: string;
    coords: [number, number]; // [lat, lon]
    score: number;
    callsText: string;
  };
}

// Canonical Mobile Towers & Linked Settlements across all 4 Indian Flood Scenarios
export const SCENARIO_TELECOM_DATA: Record<string, ScenarioTelecomMeta> = {
  teesta: {
    towers: [
      { id: 'TOWER-01', name: 'Sevoke Ridge', coords: [26.8920, 88.4580] },
      { id: 'TOWER-02', name: 'Teesta Bazar Mast', coords: [27.0680, 88.4310] },
      { id: 'TOWER-03', name: 'Kalijhora Relay', coords: [26.9780, 88.4450] }
    ],
    settlements: [
      { name: 'Teesta Bazar', coords: [27.0675, 88.4272], isBazaar: true },
      { name: 'Melli', coords: [27.0910, 88.4550] },
      { name: 'Singtam', coords: [27.2360, 88.4980] },
      { name: 'Kalijhora', coords: [26.9380, 88.4550] },
      { name: 'Sevoke', coords: [26.8832, 88.4735] }
    ],
    silentDistressVillage: {
      name: 'Teesta Bazar',
      coords: [27.0675, 88.4272],
      score: 98,
      callsText: '0 CALLS // PRIORITY #1 (98/100)'
    }
  },
  sikkim: {
    towers: [
      { id: 'TOWER-01', name: 'Sevoke Ridge', coords: [26.8920, 88.4580] },
      { id: 'TOWER-02', name: 'Teesta Bazar Mast', coords: [27.0680, 88.4310] },
      { id: 'TOWER-03', name: 'Kalijhora Relay', coords: [26.9780, 88.4450] }
    ],
    settlements: [
      { name: 'Teesta Bazar', coords: [27.0675, 88.4272], isBazaar: true },
      { name: 'Melli', coords: [27.0910, 88.4550] },
      { name: 'Singtam', coords: [27.2360, 88.4980] },
      { name: 'Kalijhora', coords: [26.9380, 88.4550] },
      { name: 'Sevoke', coords: [26.8832, 88.4735] }
    ],
    silentDistressVillage: {
      name: 'Teesta Bazar',
      coords: [27.0675, 88.4272],
      score: 98,
      callsText: '0 CALLS // PRIORITY #1 (98/100)'
    }
  },
  brahmaputra: {
    towers: [
      { id: 'TOW-AS-01', name: 'Nimati Tower', coords: [26.8620, 94.2480] },
      { id: 'TOW-AS-02', name: 'Kamalabari Mast', coords: [26.9480, 94.1650] },
      { id: 'TOW-AS-03', name: 'Jengraimukh Relay', coords: [27.0150, 94.2850] }
    ],
    settlements: [
      { name: 'Jengraimukh', coords: [27.0185, 94.2650], isBazaar: true },
      { name: 'Kamalabari', coords: [26.9600, 94.2200] },
      { name: 'Nimati Ghat', coords: [26.8588, 94.2485] },
      { name: 'Salmora', coords: [26.8920, 94.2980] }
    ],
    silentDistressVillage: {
      name: 'Jengraimukh',
      coords: [27.0185, 94.2650],
      score: 96,
      callsText: '0 CALLS // PRIORITY #1 (96/100)'
    }
  },
  assam: {
    towers: [
      { id: 'TOW-AS-01', name: 'Nimati Tower', coords: [26.8620, 94.2480] },
      { id: 'TOW-AS-02', name: 'Kamalabari Mast', coords: [26.9480, 94.1650] },
      { id: 'TOW-AS-03', name: 'Jengraimukh Relay', coords: [27.0150, 94.2850] }
    ],
    settlements: [
      { name: 'Jengraimukh', coords: [27.0185, 94.2650], isBazaar: true },
      { name: 'Kamalabari', coords: [26.9600, 94.2200] },
      { name: 'Nimati Ghat', coords: [26.8588, 94.2485] },
      { name: 'Salmora', coords: [26.8920, 94.2980] }
    ],
    silentDistressVillage: {
      name: 'Jengraimukh',
      coords: [27.0185, 94.2650],
      score: 96,
      callsText: '0 CALLS // PRIORITY #1 (96/100)'
    }
  },
  kerala: {
    towers: [
      { id: 'TOW-KL-01', name: 'Aluva North Tower', coords: [10.1180, 76.3480] },
      { id: 'TOW-KL-02', name: 'North Paravur Mast', coords: [10.1450, 76.2280] },
      { id: 'TOW-KL-03', name: 'Chendamangalam Relay', coords: [10.1680, 76.2350] }
    ],
    settlements: [
      { name: 'North Paravur', coords: [10.1456, 76.2285], isBazaar: true },
      { name: 'Aluva', coords: [10.1076, 76.3516] },
      { name: 'Chendamangalam', coords: [10.1800, 76.2100] },
      { name: 'Eloor', coords: [10.0780, 76.2990] }
    ],
    silentDistressVillage: {
      name: 'North Paravur',
      coords: [10.1456, 76.2285],
      score: 97,
      callsText: '0 CALLS // PRIORITY #1 (97/100)'
    }
  },
  periyar: {
    towers: [
      { id: 'TOW-KL-01', name: 'Aluva North Tower', coords: [10.1180, 76.3480] },
      { id: 'TOW-KL-02', name: 'North Paravur Mast', coords: [10.1450, 76.2280] },
      { id: 'TOW-KL-03', name: 'Chendamangalam Relay', coords: [10.1680, 76.2350] }
    ],
    settlements: [
      { name: 'North Paravur', coords: [10.1456, 76.2285], isBazaar: true },
      { name: 'Aluva', coords: [10.1076, 76.3516] },
      { name: 'Chendamangalam', coords: [10.1800, 76.2100] },
      { name: 'Eloor', coords: [10.0780, 76.2990] }
    ],
    silentDistressVillage: {
      name: 'North Paravur',
      coords: [10.1456, 76.2285],
      score: 97,
      callsText: '0 CALLS // PRIORITY #1 (97/100)'
    }
  },
  koshi: {
    towers: [
      { id: 'TOW-BH-01', name: 'Birpur Barrage Tower', coords: [26.5250, 87.0150] },
      { id: 'TOW-BH-02', name: 'Pratapganj Mast', coords: [26.4750, 86.9350] },
      { id: 'TOW-BH-03', name: 'Simrahi Relay', coords: [26.4150, 86.8550] }
    ],
    settlements: [
      { name: 'Pratapganj', coords: [26.3120, 86.9450], isBazaar: true },
      { name: 'Birpur', coords: [26.5210, 87.0120] },
      { name: 'Simrahi', coords: [26.2540, 86.8850] },
      { name: 'Basantpur', coords: [26.3980, 87.0210] }
    ],
    silentDistressVillage: {
      name: 'Pratapganj',
      coords: [26.3120, 86.9450],
      score: 98,
      callsText: '0 CALLS // PRIORITY #1 (98/100)'
    }
  },
  bihar: {
    towers: [
      { id: 'TOW-BH-01', name: 'Birpur Barrage Tower', coords: [26.5250, 87.0150] },
      { id: 'TOW-BH-02', name: 'Pratapganj Mast', coords: [26.4750, 86.9350] },
      { id: 'TOW-BH-03', name: 'Simrahi Relay', coords: [26.4150, 86.8550] }
    ],
    settlements: [
      { name: 'Pratapganj', coords: [26.3120, 86.9450], isBazaar: true },
      { name: 'Birpur', coords: [26.5210, 87.0120] },
      { name: 'Simrahi', coords: [26.2540, 86.8850] },
      { name: 'Basantpur', coords: [26.3980, 87.0210] }
    ],
    silentDistressVillage: {
      name: 'Pratapganj',
      coords: [26.3120, 86.9450],
      score: 98,
      callsText: '0 CALLS // PRIORITY #1 (98/100)'
    }
  }
};

// Coordinate helper to convert [lat, lon] or [lon, lat] reliably to Mapbox [lon, lat]
// Asserts lng > 65 && lng < 100 and lat > 6 && lat < 38 for Indian valley bounds
const toLngLat = (coords: [number, number]): [number, number] => {
  if (!coords || coords.length < 2) return [88.4580, 26.8920];
  const [a, b] = coords;
  const [lng, lat] = (a > 65 && a < 100 && b > 6 && b < 38) ? [a, b] : [b, a];
  if (!(lng > 65 && lng < 100 && lat > 6 && lat < 38)) {
    console.warn(`[MobileNetworkLayer] Coordinate out of India bounds: [${lng}, ${lat}]`);
  }
  return [lng, lat];
};

// Generates a subtle curved line arc between two points for fluid telecom mesh beams
function createArcLine(start: [number, number], end: [number, number], steps = 12): [number, number][] {
  const points: [number, number][] = [];
  const [lng1, lat1] = start;
  const [lng2, lat2] = end;

  // Midpoint with a subtle perpendicular offset
  const midLng = (lng1 + lng2) / 2;
  const midLat = (lat1 + lat2) / 2;
  const dx = lng2 - lng1;
  const dy = lat2 - lat1;
  const dist = Math.hypot(dx, dy);
  const curvature = 0.08 * dist;
  const controlLng = midLng - dy * (curvature / (dist || 1));
  const controlLat = midLat + dx * (curvature / (dist || 1));

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const invT = 1 - t;
    const lng = invT * invT * lng1 + 2 * invT * t * controlLng + t * t * lng2;
    const lat = invT * invT * lat1 + 2 * invT * t * controlLat + t * t * lat2;
    points.push([lng, lat]);
  }
  return points;
}

// Custom Symmetrical Cellular Tower SVG Marker (42px × 42px, z-index: 60) Inner HTML Generator
export function renderMobileTowerSVGInnerHTML(name: string, isOnline: boolean): string {
  const statusColor = isOnline ? '#22C55E' : '#EF4444';

  return `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${statusColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="${name}">
      <!-- Lattice Mast & Symmetrical Crossbars -->
      <line x1="12" y1="2" x2="12" y2="22" />
      <path d="M6.5 22L12 4L17.5 22" />
      <line x1="8" y1="17.5" x2="16" y2="17.5" />
      <line x1="9.5" y1="12.5" x2="14.5" y2="12.5" />
      <line x1="10.8" y1="7.5" x2="13.2" y2="7.5" />
      <circle cx="12" cy="3" r="1.5" fill="${statusColor}" />
      ${isOnline ? `
        <path d="M4 6a12 12 0 0 1 16 0" stroke="${statusColor}" stroke-width="1.6" opacity="0.85" />
        <path d="M7 9a7 7 0 0 1 10 0" stroke="${statusColor}" stroke-width="1.6" opacity="0.95" />
      ` : `
        <line x1="4" y1="4" x2="20" y2="20" stroke="#EF4444" stroke-width="2.6" />
      `}
    </svg>
    <div class="tower-status-pill ${isOnline ? 'online' : 'dead'}">
      <span>${isOnline ? `📡 ${name.toUpperCase()} // 4G/5G` : '✕ TOWER DEAD // 0 SIGNAL'}</span>
    </div>
  `;
}

// Static Dotted Crimson Circle for Silent Distress Village Target
export function renderSilentDistressTargetHTML(name: string, callsText: string): string {
  return `
    <div style="position: relative; display: flex; flex-direction: column; align-items: center; pointer-events: none; z-index: 36;">
      <div class="distress-dotted-ring" style="width: 48px; height: 48px; border-color: #EF4444;"></div>
      <div class="glass-hud-pill" style="position: absolute; top: calc(100% + 14px); left: 50%; transform: translateX(-50%); background: rgba(9, 10, 13, 0.94); border: 1.5px solid #EF4444; color: #EF4444; font-family: 'IBM Plex Mono', monospace; font-size: 9px; font-weight: 800; padding: 2px 7px; border-radius: 3px; white-space: nowrap; box-shadow: 0 0 14px rgba(239, 68, 68, 0.6); display: flex; align-items: center; gap: 4px;">
        <span style="color: #EF4444; font-size: 11px;">▲</span>
        <span>#1 ${name.toUpperCase()} // ${callsText}</span>
      </div>
    </div>
  `;
}

export interface MobileNetworkLayerProps {
  map: mapboxgl.Map | null;
  scenarioId: string;
  chapterIdx: number;
  beatIdx: number;
  isSimulating: boolean;
  isPaused?: boolean;
  quadrantId: 1 | 2 | 3 | 4;
  villages?: Village[];
}

export const MobileNetworkLayer: React.FC<MobileNetworkLayerProps> = ({
  map,
  scenarioId,
  chapterIdx,
  beatIdx,
  isSimulating,
  isPaused = false,
  quadrantId
}) => {
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const cycleStartTimeRef = useRef<number>(performance.now());
  const blackoutAnimStartTimeRef = useRef<number | null>(null);

  // Normalized scenario telecom metadata
  const telecomData = useMemo(() => {
    return SCENARIO_TELECOM_DATA[scenarioId] || SCENARIO_TELECOM_DATA.teesta;
  }, [scenarioId]);

  // Determine Layer Visibility and Operational Status based on Chapter & Beat
  // 1. Chapter 01 (Pre-Flood Baseline):
  //    Hidden during Beats 0-3 (opacity: 0).
  //    Fades and expands in on Beat 4 (beatIdx >= 4) when Swara speaks "100% cellular signal and electrical grid online".
  // 2. Chapter 03 (4-Quadrant Night Blackout):
  //    In QUAD 03: starts ONLINE (0.0s -> 1.5s / beatIdx < 2).
  //    On Beat 3 (beatIdx >= 2) when Swara speaks "cellular towers collapse into signal silence",
  //    animates signal collapse: beams break (opacity 0), rings collapse (58px -> 0px), towers flip to DEAD.
  const isCh1Active = isSimulating && chapterIdx === 0 && beatIdx >= 4;
  const isCh3Quad3 = isSimulating && chapterIdx === 2 && quadrantId === 3;
  const isCh3BlackoutTriggered = isCh3Quad3 && beatIdx >= 2;

  // Overall visibility of the network layer on this map
  const isLayerVisible = !isSimulating || isCh1Active || isCh3Quad3;
  const isOnline = !isSimulating || isCh1Active || (isCh3Quad3 && !isCh3BlackoutTriggered);

  // Track blackout collapse transition start time
  useEffect(() => {
    if (isCh3BlackoutTriggered) {
      if (!blackoutAnimStartTimeRef.current) {
        blackoutAnimStartTimeRef.current = performance.now();
      }
    } else {
      blackoutAnimStartTimeRef.current = null;
    }
  }, [isCh3BlackoutTriggered]);

  // Generate GeoJSON for Towers (Points) and Inter-Settlement Links (LineStrings)
  const { towerPointsGeoJSON, meshLinesGeoJSON } = useMemo(() => {
    const towerPoints: GeoJSON.FeatureCollection<GeoJSON.Point> = {
      type: 'FeatureCollection',
      features: telecomData.towers.map(t => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: toLngLat(t.coords)
        },
        properties: {
          id: t.id,
          name: t.name
        }
      }))
    };

    // Mesh lines connecting each tower to nearby settlements
    const linkFeatures: GeoJSON.Feature<GeoJSON.LineString>[] = [];
    telecomData.towers.forEach(t => {
      const towerLngLat = toLngLat(t.coords);
      telecomData.settlements.forEach(s => {
        const sLngLat = toLngLat(s.coords);
        // Only connect if distance is reasonable (within ~0.25 degrees)
        const dist = Math.hypot(towerLngLat[0] - sLngLat[0], towerLngLat[1] - sLngLat[1]);
        if (dist > 0.001 && dist < 0.28) {
          const arcCoords = createArcLine(towerLngLat, sLngLat, 12);
          linkFeatures.push({
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: arcCoords
            },
            properties: {
              towerId: t.id,
              settlement: s.name,
              isBazaar: Boolean(s.isBazaar)
            }
          });
        }
      });
    });

    const meshLines: GeoJSON.FeatureCollection<GeoJSON.LineString> = {
      type: 'FeatureCollection',
      features: linkFeatures
    };

    return { towerPointsGeoJSON: towerPoints, meshLinesGeoJSON: meshLines };
  }, [telecomData]);

  // Mapbox WebGL Layer Setup & Cleanup
  useEffect(() => {
    if (!map) return;

    const sourcePrefix = `mobile-telecom-${quadrantId}`;
    const ringsSourceId = `${sourcePrefix}-rings-src`;
    const ring1LayerId = `${sourcePrefix}-rf-ring-1`;
    const ring2LayerId = `${sourcePrefix}-rf-ring-2`;
    const meshSourceId = `${sourcePrefix}-mesh-src`;
    const meshCasingId = `${sourcePrefix}-mesh-casing`;
    const meshLineId = `${sourcePrefix}-mesh-line`;

    const setupLayers = () => {
      // 1. RF Signal Rings Point Source
      if (!map.getSource(ringsSourceId)) {
        map.addSource(ringsSourceId, {
          type: 'geojson',
          data: isLayerVisible ? towerPointsGeoJSON : { type: 'FeatureCollection', features: [] }
        });
      } else {
        (map.getSource(ringsSourceId) as mapboxgl.GeoJSONSource).setData(
          isLayerVisible ? towerPointsGeoJSON : { type: 'FeatureCollection', features: [] }
        );
      }

      // Ring Layer 1 (Expanding wave 1)
      if (!map.getLayer(ring1LayerId)) {
        map.addLayer({
          id: ring1LayerId,
          type: 'circle',
          source: ringsSourceId,
          paint: {
            'circle-radius': 12,
            'circle-color': '#22C55E',
            'circle-opacity': 0.0,
            'circle-stroke-color': '#22C55E',
            'circle-stroke-width': 2,
            'circle-stroke-opacity': isLayerVisible && isOnline ? 0.75 : 0.0,
            'circle-pitch-alignment': 'map'
          }
        });
      }

      // Ring Layer 2 (Staggered expanding wave 2)
      if (!map.getLayer(ring2LayerId)) {
        map.addLayer({
          id: ring2LayerId,
          type: 'circle',
          source: ringsSourceId,
          paint: {
            'circle-radius': 35,
            'circle-color': '#22C55E',
            'circle-opacity': 0.0,
            'circle-stroke-color': '#22C55E',
            'circle-stroke-width': 2,
            'circle-stroke-opacity': isLayerVisible && isOnline ? 0.45 : 0.0,
            'circle-pitch-alignment': 'map'
          }
        });
      }

      // 2. Telecom Mesh Link Beams Source
      if (!map.getSource(meshSourceId)) {
        map.addSource(meshSourceId, {
          type: 'geojson',
          data: isLayerVisible && isOnline ? meshLinesGeoJSON : { type: 'FeatureCollection', features: [] }
        });
      } else {
        (map.getSource(meshSourceId) as mapboxgl.GeoJSONSource).setData(
          isLayerVisible && isOnline ? meshLinesGeoJSON : { type: 'FeatureCollection', features: [] }
        );
      }

      // Dark Casing under Glowing Beams
      if (!map.getLayer(meshCasingId)) {
        map.addLayer({
          id: meshCasingId,
          type: 'line',
          source: meshSourceId,
          paint: {
            'line-color': '#090A0D',
            'line-width': 4.5,
            'line-opacity': isLayerVisible && isOnline ? 0.8 : 0.0
          }
        });
      }

      // Glowing Emerald Dashed Transmission Line
      if (!map.getLayer(meshLineId)) {
        map.addLayer({
          id: meshLineId,
          type: 'line',
          source: meshSourceId,
          paint: {
            'line-color': '#4ADE80',
            'line-width': 2.0,
            'line-dasharray': [2, 3],
            'line-opacity': isLayerVisible && isOnline ? 0.95 : 0.0
          }
        });
      }
    };

    if (map.isStyleLoaded()) {
      setupLayers();
    } else {
      map.once('style.load', setupLayers);
    }

    return () => {
      map.off('style.load', setupLayers);
      try {
        if (map.getLayer(meshLineId)) map.removeLayer(meshLineId);
        if (map.getLayer(meshCasingId)) map.removeLayer(meshCasingId);
        if (map.getSource(meshSourceId)) map.removeSource(meshSourceId);
        if (map.getLayer(ring2LayerId)) map.removeLayer(ring2LayerId);
        if (map.getLayer(ring1LayerId)) map.removeLayer(ring1LayerId);
        if (map.getSource(ringsSourceId)) map.removeSource(ringsSourceId);
      } catch (err) {
        // Map might have been disposed
      }
    };
  }, [map, quadrantId, isLayerVisible, isOnline, towerPointsGeoJSON, meshLinesGeoJSON]);

  // Synchronize Markers (42px x 42px Native DOM mapboxgl.Marker Towers and Silent Distress Target)
  useEffect(() => {
    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    if (!map || !isLayerVisible) return;

    // Render 3 Canonical Cellular Tower SVG Markers (z-index: 60)
    telecomData.towers.forEach(t => {
      const lngLat = toLngLat(t.coords);
      const el = document.createElement('div');
      el.className = `telecom-tower-marker ${isOnline ? 'online' : 'dead'}`;
      el.innerHTML = renderMobileTowerSVGInnerHTML(t.name, isOnline);

      const marker = new mapboxgl.Marker({
        element: el,
        anchor: 'center',
        offset: [0, 0]
      })
        .setLngLat(lngLat)
        .addTo(map);

      markersRef.current.push(marker);
    });

    // Render Silent Distress Target Ring if Blackout is Triggered in Chapter 03
    if (isCh3BlackoutTriggered) {
      const sd = telecomData.silentDistressVillage;
      const sdEl = document.createElement('div');
      sdEl.innerHTML = renderSilentDistressTargetHTML(sd.name, sd.callsText);

      const sdMarker = new mapboxgl.Marker({
        element: sdEl,
        anchor: 'center',
        offset: [0, 0]
      })
        .setLngLat(toLngLat(sd.coords))
        .addTo(map);

      markersRef.current.push(sdMarker);
    }

    return () => {
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];
    };
  }, [map, isLayerVisible, isOnline, isCh3BlackoutTriggered, telecomData]);

  // Smooth 60fps WebGL Concentric Signal Wave & Inter-Village Mesh Animation Loop
  useEffect(() => {
    if (!map || !isLayerVisible) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      return;
    }

    const sourcePrefix = `mobile-telecom-${quadrantId}`;
    const ring1LayerId = `${sourcePrefix}-rf-ring-1`;
    const ring2LayerId = `${sourcePrefix}-rf-ring-2`;
    const meshCasingId = `${sourcePrefix}-mesh-casing`;
    const meshLineId = `${sourcePrefix}-mesh-line`;

    let lastFrameTime = performance.now();

    const animateLoop = (now: number) => {
      const deltaTime = now - lastFrameTime;
      if (deltaTime < 16) {
        animFrameRef.current = requestAnimationFrame(animateLoop);
        return;
      }
      lastFrameTime = now;

      if (!isPaused && map.isStyleLoaded()) {
        const cycleDurationMs = 3200; // Calm 3.2s cycle

        if (isOnline) {
          // ONLINE STATE: 2 Staggered Expanding Circular Waves (12px -> 58px)
          const elapsed = (now - cycleStartTimeRef.current) % cycleDurationMs;
          const p1 = elapsed / cycleDurationMs;
          const p2 = (p1 + 0.5) % 1.0;

          const r1 = 12 + p1 * (58 - 12);
          const op1 = Math.max(0, 0.75 * (1.0 - p1));

          const r2 = 12 + p2 * (58 - 12);
          const op2 = Math.max(0, 0.75 * (1.0 - p2));

          if (map.getLayer(ring1LayerId)) {
            map.setPaintProperty(ring1LayerId, 'circle-radius', r1);
            map.setPaintProperty(ring1LayerId, 'circle-stroke-opacity', op1);
          }
          if (map.getLayer(ring2LayerId)) {
            map.setPaintProperty(ring2LayerId, 'circle-radius', r2);
            map.setPaintProperty(ring2LayerId, 'circle-stroke-opacity', op2);
          }

          // Subtle signal beam pulse & flow
          if (map.getLayer(meshLineId)) {
            const beamPulse = 0.75 + 0.25 * Math.sin((now / 1000) * 2.5);
            map.setPaintProperty(meshLineId, 'line-opacity', 0.95 * beamPulse);
            map.setPaintProperty(meshCasingId, 'line-opacity', 0.8);
          }
        } else {
          // BLACKOUT COLLAPSE STATE: Inward shrinking waves (58px -> 0px) and beam breakage
          const collapseElapsed = blackoutAnimStartTimeRef.current
            ? Math.min(800, now - blackoutAnimStartTimeRef.current)
            : 800;
          const collapseProgress = collapseElapsed / 800; // 0 to 1 over 800ms

          const shrinkRadius = Math.max(0, 58 * (1.0 - collapseProgress));
          const shrinkOpacity = Math.max(0, 0.75 * (1.0 - collapseProgress));

          if (map.getLayer(ring1LayerId)) {
            map.setPaintProperty(ring1LayerId, 'circle-radius', shrinkRadius);
            map.setPaintProperty(ring1LayerId, 'circle-stroke-opacity', shrinkOpacity);
          }
          if (map.getLayer(ring2LayerId)) {
            map.setPaintProperty(ring2LayerId, 'circle-radius', Math.max(0, shrinkRadius * 0.5));
            map.setPaintProperty(ring2LayerId, 'circle-stroke-opacity', shrinkOpacity);
          }

          // Emerald signal beams snap/break mid-air
          if (map.getLayer(meshLineId)) {
            map.setPaintProperty(meshLineId, 'line-opacity', 0.0);
          }
          if (map.getLayer(meshCasingId)) {
            map.setPaintProperty(meshCasingId, 'line-opacity', 0.0);
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(animateLoop);
    };

    animFrameRef.current = requestAnimationFrame(animateLoop);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [map, isLayerVisible, isOnline, isPaused, quadrantId]);

  return null;
};
