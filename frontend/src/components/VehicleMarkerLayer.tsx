import React, { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import { IndianScenarioDataset } from '../services/indianFloodScenarios';
import { Chapter4Phase } from '../services/useCueLockedSimulation';
import {
  interpolateAlongPath,
  getTruckMarkerStyle,
  getTrainMarkerStyle,
  getBoatMarkerStyle,
  getHeliMarkerStyle
} from '../services/VehicleAnimator';

// Coordinate helper to convert [lat, lon] or [lon, lat] reliably to Mapbox [lon, lat]
const toLngLat = (coords: [number, number]): [number, number] => {
  if (!coords || coords.length < 2) return [88.4735, 26.8832];
  const [a, b] = coords;
  if (a > 65 && a < 100 && b > 6 && b < 38) {
    return [a, b];
  }
  return [b, a];
};

function buildTruckBadgeHTML(isHalted: boolean): string {
  const { primaryColor } = getTruckMarkerStyle(isHalted);
  return `
    <div style="position:absolute; top:-3px; right:-3px; width:9px; height:9px; border-radius:50%; background:${primaryColor}; box-shadow:0 0 8px ${primaryColor};" class="${isHalted ? 'tower-shield-dead' : 'calm-pulse'}"></div>
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${primaryColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-label="NDRF Truck">
      <rect x="1" y="3" width="15" height="13" rx="2" ry="2" fill="${primaryColor}" fill-opacity="0.18"/>
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" fill="${primaryColor}" fill-opacity="0.28"/>
      <circle cx="5.5" cy="18.5" r="2.5" fill="#090A0D"/>
      <circle cx="18.5" cy="18.5" r="2.5" fill="#090A0D"/>
      <line x1="8.5" y1="6.8" x2="8.5" y2="12.2" stroke="#FFFFFF" stroke-width="2.2"/>
      <line x1="5.8" y1="9.5" x2="11.2" y2="9.5" stroke="#FFFFFF" stroke-width="2.2"/>
    </svg>
  `;
}

function buildTrainBadgeHTML(isArrived: boolean): string {
  const { primaryColor } = getTrainMarkerStyle(isArrived);
  return `
    <div style="position:absolute; top:-4px; left:50%; transform:translateX(-50%); width:7px; height:7px; border-radius:50%; background:${primaryColor}; box-shadow:0 0 10px ${primaryColor};"></div>
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${primaryColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-label="Relief Train">
      <rect x="4" y="3" width="16" height="16" rx="2" fill="${primaryColor}" fill-opacity="0.16"/>
      <path d="M4 11h16"/>
      <path d="M12 3v8"/>
      <path d="m8 19-2 3"/>
      <path d="m16 19 2 3"/>
      <circle cx="8" cy="15" r="1.5" fill="${primaryColor}"/>
      <circle cx="16" cy="15" r="1.5" fill="${primaryColor}"/>
    </svg>
  `;
}

function buildBoatBadgeHTML(isDocked: boolean): string {
  const { primaryColor } = getBoatMarkerStyle(isDocked);
  return `
    ${!isDocked ? `
      <div style="position:absolute; width:54px; height:54px; border-radius:50%; border:1.5px solid rgba(6,182,212,0.45); animation:rf-signal-expand 1.4s ease-out infinite;"></div>
      <div style="position:absolute; width:64px; height:64px; border-radius:50%; border:1px solid rgba(6,182,212,0.25); animation:rf-signal-expand 1.4s ease-out infinite 0.7s;"></div>
    ` : ''}
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${primaryColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-label="NDRF Motorized Boat">
      <path d="M2 20a2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1 2.4 2.4 0 0 1 2-1 2.4 2.4 0 0 1 2 1 2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1 2.4 2.4 0 0 1 2-1 2.4 2.4 0 0 1 2 1 2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1"/>
      <path d="M4 18 6 9h12l2 9" fill="${primaryColor}" fill-opacity="0.18"/>
      <path d="M12 3v6"/>
      <path d="M9 6h6"/>
    </svg>
  `;
}

function buildHeliBadgeHTML(isTouchdown: boolean): string {
  const { primaryColor } = getHeliMarkerStyle(isTouchdown);
  return `
    <div style="position:absolute; left:2px; top:50%; transform:translateY(-50%); width:5px; height:5px; border-radius:50%; background:#EF4444; box-shadow:0 0 6px #EF4444;"></div>
    <div style="position:absolute; right:2px; top:50%; transform:translateY(-50%); width:5px; height:5px; border-radius:50%; background:#22C55E; box-shadow:0 0 6px #22C55E;"></div>
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${primaryColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="IAF Mi-17V5 Helicopter">
      <g class="heli-rotor-anim" style="transform-origin: 12px 9px;">
        <line x1="2" y1="9" x2="22" y2="9" stroke="${primaryColor}" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="12" cy="9" r="2" fill="${primaryColor}"/>
      </g>
      <path d="M12 9v4"/>
      <path d="M6 13h12a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3H9l-5-2v-2a2 2 0 0 1 2-2z" fill="${primaryColor}" fill-opacity="0.18"/>
      <path d="M4 16H1v-3h1"/>
      <line x1="7" y1="21" x2="17" y2="21" stroke="${primaryColor}" stroke-width="2"/>
      <line x1="9" y1="19" x2="9" y2="21"/>
      <line x1="15" y1="19" x2="15" y2="21"/>
    </svg>
  `;
}

function buildCalloutHTML(tag: string, subtag: string, primaryColor: string, shadowColor: string, isAlertText: boolean): string {
  return `
    <div class="glass-hud-pill" style="background:rgba(9,10,13,0.94); border:1.5px solid ${primaryColor}; color:#F5F5F2; font-family:'IBM Plex Mono',monospace; padding:2px 8px; border-radius:3px; white-space:nowrap; box-shadow:0 0 14px ${shadowColor}; display:flex; flex-direction:column; align-items:center; gap:1px;">
      <span style="font-size:10px; font-weight:900; color:${primaryColor};">${tag}</span>
      <span style="font-size:8.5px; font-weight:700; color:${isAlertText ? '#EF4444' : '#9E9E98'};">${subtag}</span>
    </div>
  `;
}

interface VehicleInstance {
  marker: mapboxgl.Marker;
  map: mapboxgl.Map;
  badge: HTMLDivElement;
  callout: HTMLDivElement;
  stateKey: string;
}

export interface VehicleMarkerLayerProps {
  map1: mapboxgl.Map | null;
  map2: mapboxgl.Map | null;
  map3: mapboxgl.Map | null;
  map4: mapboxgl.Map | null;
  scenarioData: IndianScenarioDataset;
  hlzShort: string;
  chapterIdx: number;
  beatIdx: number;
  isSimulating: boolean;
  isPaused: boolean;
  chapterProgress: number;
  roadCountdownSec: number;
  isRedBlockedPhase: boolean;
  isRoadPermanentlyBlocked: boolean;
  chapter4Phase: Chapter4Phase;
  ch5RailDrawStartRef: React.MutableRefObject<number | null>;
  ch5BoatDrawStartRef: React.MutableRefObject<number | null>;
  ch5AirDrawStartRef: React.MutableRefObject<number | null>;
}

export const VehicleMarkerLayer: React.FC<VehicleMarkerLayerProps> = ({
  map1,
  map2,
  map3,
  map4,
  scenarioData,
  hlzShort,
  chapterIdx,
  beatIdx,
  isSimulating,
  isPaused,
  chapterProgress,
  roadCountdownSec,
  isRedBlockedPhase,
  isRoadPermanentlyBlocked,
  chapter4Phase,
  ch5RailDrawStartRef,
  ch5BoatDrawStartRef,
  ch5AirDrawStartRef
}) => {
  const instancesRef = useRef<Record<string, VehicleInstance>>({});

  // Latest props ref so the 60fps animation loop reads fresh state without re-mounting markers
  const latestRef = useRef({
    map1,
    map2,
    map3,
    map4,
    scenarioData,
    hlzShort,
    chapterIdx,
    beatIdx,
    isSimulating,
    isPaused,
    chapterProgress,
    roadCountdownSec,
    isRedBlockedPhase,
    isRoadPermanentlyBlocked,
    chapter4Phase
  });

  latestRef.current = {
    map1,
    map2,
    map3,
    map4,
    scenarioData,
    hlzShort,
    chapterIdx,
    beatIdx,
    isSimulating,
    isPaused,
    chapterProgress,
    roadCountdownSec,
    isRedBlockedPhase,
    isRoadPermanentlyBlocked,
    chapter4Phase
  };

  const syncVehicles = () => {
    const s = latestRef.current;
    const activeKeys = new Set<string>();
    const nowMs = performance.now();

    const upsert = (
      key: string,
      map: mapboxgl.Map | null,
      lngLat: [number, number],
      primaryColor: string,
      shadowColor: string,
      stateKey: string,
      badgeHTML: string,
      calloutHTML: string
    ) => {
      if (!map) return;
      activeKeys.add(key);

      const existing = instancesRef.current[key];
      if (existing && existing.map === map) {
        // Single-instance lifecycle: only update coordinates via setLngLat
        existing.marker.setLngLat(lngLat);
        if (existing.stateKey !== stateKey) {
          existing.badge.style.borderColor = primaryColor;
          existing.badge.style.boxShadow = `0 4px 16px rgba(0, 0, 0, 0.75), 0 0 12px ${shadowColor}`;
          existing.badge.innerHTML = badgeHTML;
          existing.callout.innerHTML = calloutHTML;
          existing.stateKey = stateKey;
        }
        return;
      }

      if (existing) {
        existing.marker.remove();
        delete instancesRef.current[key];
      }

      // Outer element passed to mapboxgl.Marker — NEVER apply CSS transform/rotate/scale to this node!
      const wrapper = document.createElement('div');
      wrapper.className = 'varsha-vehicle-anchor';
      wrapper.style.width = '48px';
      wrapper.style.height = '48px';
      wrapper.style.pointerEvents = 'none';
      wrapper.style.zIndex = '80';

      // Inner badge receives glow, border, and crisp 24px SVG icon
      const badge = document.createElement('div');
      badge.className = 'varsha-vehicle-badge';
      badge.style.borderColor = primaryColor;
      badge.style.boxShadow = `0 4px 16px rgba(0, 0, 0, 0.75), 0 0 12px ${shadowColor}`;
      badge.innerHTML = badgeHTML;
      wrapper.appendChild(badge);

      // Callout pill positioned below the anchor without shifting center
      const callout = document.createElement('div');
      callout.className = 'varsha-vehicle-callout';
      callout.innerHTML = calloutHTML;
      wrapper.appendChild(callout);

      const marker = new mapboxgl.Marker({ element: wrapper, anchor: 'center', offset: [0, 0] })
        .setLngLat(lngLat)
        .addTo(map);

      instancesRef.current[key] = { marker, map, badge, callout, stateKey };
    };

    const qRoadCoords = s.scenarioData.multi_modal_corridors.road.coordinates.map(c => toLngLat(c));
    const qRailCoords = s.scenarioData.multi_modal_corridors.rail.coordinates.map(c => toLngLat(c));
    const qBoatCoords = s.scenarioData.multi_modal_corridors.boat?.coordinates?.map(c => toLngLat(c)) || [];
    const qAirCoords = s.scenarioData.multi_modal_corridors.air.dispatch_path.map(c => toLngLat(c));

    // CHAPTER 04 (Quad 04): Moving NDRF Convoy Truck
    if (s.isSimulating && s.chapterIdx === 3 && qRoadCoords.length > 1) {
      const isTruckHalted = s.isRedBlockedPhase || s.isRoadPermanentlyBlocked || s.chapter4Phase === 'ROAD_SEVERED' || s.roadCountdownSec <= 0;
      const countdownProgress = isTruckHalted ? 0.55 : Math.max(0.10, Math.min(0.55, 0.10 + ((5 - s.roadCountdownSec) / 5) * 0.45));
      const { coord: truckLngLat } = interpolateAlongPath(qRoadCoords, countdownProgress);
      const { primaryColor, shadowColor } = getTruckMarkerStyle(isTruckHalted);
      const tag = isTruckHalted ? '🛑 CONVOY HALTED' : '🚚 NDRF CONVOY TRUCK';
      const subtag = isTruckHalted ? '✕ ROAD SUBMERGED > 0.8M // REROUTED' : `INGRESS [0${s.roadCountdownSec}s] → SHELTER`;

      upsert(
        '4-truck',
        s.map4,
        truckLngLat,
        primaryColor,
        shadowColor,
        `ch4-truck-${isTruckHalted}-${s.roadCountdownSec}`,
        buildTruckBadgeHTML(isTruckHalted),
        buildCalloutHTML(tag, subtag, primaryColor, shadowColor, isTruckHalted)
      );
    }

    // CHAPTER 05 (Quad 04): Relief Train, NDRF Motorized Boat, and IAF Mi-17V5 Helicopter
    if (s.isSimulating && s.chapterIdx === 4) {
      const ch5RailProgress = ch5RailDrawStartRef.current
        ? Math.min(1.0, Math.max(0.04, (nowMs - ch5RailDrawStartRef.current) / 1400))
        : 1.0;
      const ch5BoatProgress = s.beatIdx < 1
        ? 0
        : ch5BoatDrawStartRef.current
          ? Math.min(1.0, Math.max(0.04, (nowMs - ch5BoatDrawStartRef.current) / 1400))
          : 1.0;
      const ch5AirProgress = s.beatIdx < 2
        ? 0
        : ch5AirDrawStartRef.current
          ? Math.min(1.0, Math.max(0.04, (nowMs - ch5AirDrawStartRef.current) / 1400))
          : 1.0;

      if (qRailCoords.length > 1) {
        const isRailActive = s.beatIdx === 0;
        const trainProgress = isRailActive ? Math.min(1.0, ch5RailProgress) : 1.0;
        const isArrived = !isRailActive || ch5RailProgress >= 0.98;
        const { coord: trainLngLat } = interpolateAlongPath(qRailCoords, trainProgress);
        const { primaryColor, shadowColor } = getTrainMarkerStyle(isArrived);
        const tag = isRailActive ? '🚆 RELIEF TRAIN' : '✓ RAILHEAD ARRIVED';
        const subtag = isRailActive ? 'ACTIVE BYPASS → RAILHEAD' : 'TRANSFER POINT LOCKED';

        upsert(
          '4-train',
          s.map4,
          trainLngLat,
          primaryColor,
          shadowColor,
          `ch5-train-${isRailActive}-${isArrived}`,
          buildTrainBadgeHTML(isArrived),
          buildCalloutHTML(tag, subtag, primaryColor, shadowColor, false)
        );
      }

      if (qBoatCoords.length > 1 && s.beatIdx >= 1) {
        const isBoatActive = s.beatIdx === 1;
        const boatProgress = isBoatActive ? Math.min(1.0, ch5BoatProgress) : 1.0;
        const isDocked = !isBoatActive || ch5BoatProgress >= 0.98;
        const { coord: boatLngLat } = interpolateAlongPath(qBoatCoords, boatProgress);
        const { primaryColor, shadowColor } = getBoatMarkerStyle(isDocked);
        const tag = isBoatActive ? '🚤 NDRF RESCUE BOAT' : '✓ BOAT DOCKED AT SHELTER';
        const subtag = isBoatActive ? 'RIVER INGRESS → SHELTER' : 'SAFE EMBANKMENT LOCKED';

        upsert(
          '4-boat',
          s.map4,
          boatLngLat,
          primaryColor,
          shadowColor,
          `ch5-boat-${isBoatActive}-${isDocked}`,
          buildBoatBadgeHTML(isDocked),
          buildCalloutHTML(tag, subtag, primaryColor, shadowColor, false)
        );
      }

      if (qAirCoords.length > 1 && s.beatIdx >= 2) {
        const heliProgress = Math.min(1.0, ch5AirProgress);
        const isTouchdown = heliProgress >= 0.98;
        const { coord: heliLngLat } = interpolateAlongPath(qAirCoords, heliProgress);
        const { primaryColor, shadowColor } = getHeliMarkerStyle(isTouchdown);
        const tag = isTouchdown ? '✓ TOUCHDOWN // SHELTER LOCKED' : '🚁 IAF MI-17V5 HELICOPTER';
        const subtag = isTouchdown ? 'ELEVATED SAFE HELIPAD (+340M)' : `AIRLIFT → ${s.hlzShort} HLZ`;

        upsert(
          '4-heli',
          s.map4,
          heliLngLat,
          primaryColor,
          shadowColor,
          `ch5-heli-${isTouchdown}-${s.hlzShort}`,
          buildHeliBadgeHTML(isTouchdown),
          buildCalloutHTML(tag, subtag, primaryColor, shadowColor, false)
        );
      }
    }

    // CHAPTER 06 (All 4 Quadrants): Truck (Q1), Relief Train (Q2), Boat (Q3), Helicopter (Q4)
    if (s.isSimulating && s.chapterIdx === 5) {
      if (qRoadCoords.length > 1) {
        const isTruckHalted = s.beatIdx >= 1;
        const truckProgress = isTruckHalted ? 0.55 : Math.min(0.55, Math.max(0.08, s.chapterProgress * 1.8));
        const { coord: truckLngLat } = interpolateAlongPath(qRoadCoords, truckProgress);
        const { primaryColor, shadowColor } = getTruckMarkerStyle(isTruckHalted);
        const tag = isTruckHalted ? '🛑 CONVOY HALTED' : '🚚 NDRF CONVOY TRUCK';
        const subtag = isTruckHalted ? '✕ ROAD SUBMERGED > 0.8M // REROUTED' : 'INGRESS → SHELTER';

        upsert(
          '1-truck',
          s.map1,
          truckLngLat,
          primaryColor,
          shadowColor,
          `ch6-truck-${isTruckHalted}`,
          buildTruckBadgeHTML(isTruckHalted),
          buildCalloutHTML(tag, subtag, primaryColor, shadowColor, isTruckHalted)
        );
      }

      if (qRailCoords.length > 1) {
        const isTrainArrived = s.beatIdx >= 2;
        const trainProgress = isTrainArrived ? 1.0 : Math.min(0.96, Math.max(0.08, (s.chapterProgress / 0.5) * 0.96));
        const { coord: trainLngLat } = interpolateAlongPath(qRailCoords, trainProgress);
        const { primaryColor, shadowColor } = getTrainMarkerStyle(isTrainArrived);
        const tag = isTrainArrived ? '✓ RAILHEAD ARRIVED' : '🚆 RELIEF TRAIN';
        const subtag = isTrainArrived ? 'TRANSFER POINT LOCKED' : 'INGRESS → RAILHEAD';

        upsert(
          '2-train',
          s.map2,
          trainLngLat,
          primaryColor,
          shadowColor,
          `ch6-train-${isTrainArrived}`,
          buildTrainBadgeHTML(isTrainArrived),
          buildCalloutHTML(tag, subtag, primaryColor, shadowColor, false)
        );
      }

      if (qBoatCoords.length > 1) {
        const isBoatDocked = s.beatIdx >= 3;
        const boatProgress = isBoatDocked ? 1.0 : Math.min(0.96, Math.max(0.08, (s.chapterProgress / 0.75) * 0.96));
        const { coord: boatLngLat } = interpolateAlongPath(qBoatCoords, boatProgress);
        const { primaryColor, shadowColor } = getBoatMarkerStyle(isBoatDocked);
        const tag = isBoatDocked ? '✓ BOAT DOCKED AT SHELTER' : '🚤 NDRF RESCUE BOAT';
        const subtag = isBoatDocked ? 'SAFE EMBANKMENT LOCKED' : 'RIVER INGRESS → SHELTER';

        upsert(
          '3-boat',
          s.map3,
          boatLngLat,
          primaryColor,
          shadowColor,
          `ch6-boat-${isBoatDocked}`,
          buildBoatBadgeHTML(isBoatDocked),
          buildCalloutHTML(tag, subtag, primaryColor, shadowColor, false)
        );
      }

      if (qAirCoords.length > 1) {
        const isHeliTouchdown = s.beatIdx >= 3;
        const heliProgress = isHeliTouchdown ? 1.0 : Math.min(0.96, Math.max(0.08, (s.chapterProgress / 0.75) * 0.96));
        const { coord: heliLngLat } = interpolateAlongPath(qAirCoords, heliProgress);
        const { primaryColor, shadowColor } = getHeliMarkerStyle(isHeliTouchdown);
        const tag = isHeliTouchdown ? '✓ TOUCHDOWN // SHELTER LOCKED' : '🚁 IAF MI-17V5 HELICOPTER';
        const subtag = isHeliTouchdown ? 'ELEVATED SAFE HELIPAD (+340M)' : 'AIRLIFT INGRESS → HLZ';

        upsert(
          '4-heli',
          s.map4,
          heliLngLat,
          primaryColor,
          shadowColor,
          `ch6-heli-${isHeliTouchdown}`,
          buildHeliBadgeHTML(isHeliTouchdown),
          buildCalloutHTML(tag, subtag, primaryColor, shadowColor, false)
        );
      }
    }

    // Remove inactive vehicle markers
    Object.keys(instancesRef.current).forEach(key => {
      if (!activeKeys.has(key)) {
        instancesRef.current[key].marker.remove();
        delete instancesRef.current[key];
      }
    });
  };

  // Immediate sync on prop changes (ensures vehicles appear even when paused)
  useEffect(() => {
    syncVehicles();
  }, [
    map1,
    map2,
    map3,
    map4,
    scenarioData,
    hlzShort,
    chapterIdx,
    beatIdx,
    isSimulating,
    chapterProgress,
    roadCountdownSec,
    isRedBlockedPhase,
    isRoadPermanentlyBlocked,
    chapter4Phase
  ]);

  // Smooth 60fps position loop during Chapters 04, 05, 06
  useEffect(() => {
    if (!isSimulating || isPaused || chapterIdx < 3 || chapterIdx > 5) return;

    let rafId = 0;
    const loop = () => {
      syncVehicles();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isSimulating, isPaused, chapterIdx]);

  // Clean up all markers on unmount
  useEffect(() => {
    return () => {
      Object.keys(instancesRef.current).forEach(key => {
        instancesRef.current[key].marker.remove();
      });
      instancesRef.current = {};
    };
  }, []);

  return null;
};
