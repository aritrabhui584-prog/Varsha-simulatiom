/**
 * VehicleAnimator.ts
 * High-precision vehicle animation engine for VARSHA (NDMA · NDRF Tactical Satellite Grid).
 * Features:
 * - Distance-weighted geodesic path interpolation for smooth 60fps movement
 * - Heading/bearing angle calculation along LineString segments
 * - High-visibility 38px x 38px tactical SVG markers with glassmorphism HUD callouts
 * - Strict synchronization with active chapter/beat phases
 */

export interface VehicleCoord {
  coord: [number, number]; // [lng, lat]
  bearing: number; // 0-360 degrees
}

/**
 * Calculates equirectangular approximation distance between two [lng, lat] points
 */
export function calculateDistance(p1: [number, number], p2: [number, number]): number {
  const dx = (p2[0] - p1[0]) * Math.cos(((p1[1] + p2[1]) * Math.PI) / 360);
  const dy = p2[1] - p1[1];
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calculates bearing angle in degrees [0, 360) from start [lng, lat] to end [lng, lat]
 */
export function calculateBearing(start: [number, number], end: [number, number]): number {
  const dLng = ((end[0] - start[0]) * Math.PI) / 180;
  const lat1 = (start[1] * Math.PI) / 180;
  const lat2 = (end[1] * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  const brng = (Math.atan2(y, x) * 180) / Math.PI;
  return (brng + 360) % 360;
}

/**
 * Interpolates smooth [lng, lat] coordinate and forward bearing along a LineString
 * weighted by cumulative segment distance.
 */
export function interpolateAlongPath(coords: [number, number][], progress: number): VehicleCoord {
  if (!coords || coords.length === 0) {
    return { coord: [0, 0], bearing: 0 };
  }
  if (coords.length === 1 || progress <= 0) {
    const bearing = coords.length > 1 ? calculateBearing(coords[0], coords[1]) : 0;
    return { coord: coords[0], bearing };
  }
  if (progress >= 1.0) {
    const lastIdx = coords.length - 1;
    const bearing = coords.length > 1 ? calculateBearing(coords[lastIdx - 1], coords[lastIdx]) : 0;
    return { coord: coords[lastIdx], bearing };
  }

  let totalDist = 0;
  const dists: number[] = [0];
  for (let i = 0; i < coords.length - 1; i++) {
    const d = calculateDistance(coords[i], coords[i + 1]);
    totalDist += d;
    dists.push(totalDist);
  }

  if (totalDist === 0) {
    return { coord: coords[0], bearing: 0 };
  }

  const targetDist = totalDist * Math.max(0, Math.min(1, progress));
  for (let i = 0; i < dists.length - 1; i++) {
    if (targetDist <= dists[i + 1]) {
      const segLen = dists[i + 1] - dists[i];
      const segT = segLen > 0 ? (targetDist - dists[i]) / segLen : 0;
      const p1 = coords[i];
      const p2 = coords[i + 1];
      const lng = p1[0] + (p2[0] - p1[0]) * segT;
      const lat = p1[1] + (p2[1] - p1[1]) * segT;
      const bearing = calculateBearing(p1, p2);
      return { coord: [lng, lat], bearing };
    }
  }

  return { coord: coords[coords.length - 1], bearing: 0 };
}

// ============================================================================
// 44px x 44px TACTICAL VEHICLE SVG MARKER TEMPLATES (z-index: 60)
// ============================================================================

export interface TruckMarkerOptions {
  isHalted?: boolean;
  tag?: string;
  subtag?: string;
  bearing?: number;
}

export function getTruckMarkerStyle(isHalted: boolean) {
  const primaryColor = isHalted ? '#EF4444' : '#22C55E';
  const shadowColor = isHalted ? 'rgba(239, 68, 68, 0.55)' : 'rgba(34, 197, 94, 0.45)';
  return { primaryColor, shadowColor };
}

export function renderTruckMarkerInnerHTML(options: TruckMarkerOptions = {}): string {
  const {
    isHalted = false,
    tag = isHalted ? '🛑 CONVOY HALTED' : '🚚 NDRF CONVOY TRUCK',
    subtag = isHalted ? '✕ ROAD SUBMERGED > 0.8M' : 'INGRESS → SHELTER'
  } = options;

  const { primaryColor, shadowColor } = getTruckMarkerStyle(isHalted);

  return `
    <!-- Flashing Beacon / Strobe -->
    <div style="position:absolute; top:-3px; right:-3px; width:9px; height:9px; border-radius:50%; background:${primaryColor}; box-shadow:0 0 8px ${primaryColor};" class="${isHalted ? 'tower-shield-dead' : 'calm-pulse'}"></div>

    <!-- 24px NDRF 4x4 Rescue Truck SVG -->
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${primaryColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-label="NDRF Truck">
      <rect x="1" y="3" width="15" height="13" rx="2" ry="2" fill="${primaryColor}" fill-opacity="0.18"/>
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" fill="${primaryColor}" fill-opacity="0.28"/>
      <circle cx="5.5" cy="18.5" r="2.5" fill="#090A0D"/>
      <circle cx="18.5" cy="18.5" r="2.5" fill="#090A0D"/>
      <line x1="8.5" y1="6.8" x2="8.5" y2="12.2" stroke="#FFFFFF" stroke-width="2.2"/>
      <line x1="5.8" y1="9.5" x2="11.2" y2="9.5" stroke="#FFFFFF" stroke-width="2.2"/>
    </svg>

    <!-- Tactical Glassmorphism Callout Badge -->
    <div class="rescue-vehicle-callout glass-hud-pill" style="background:rgba(9,10,13,0.94); border:1.5px solid ${primaryColor}; color:#F5F5F2; font-family:'IBM Plex Mono',monospace; padding:2px 8px; border-radius:3px; white-space:nowrap; box-shadow:0 0 14px ${shadowColor}; display:flex; flex-direction:column; align-items:center; gap:1px;">
      <span style="font-size:10px; font-weight:900; color:${primaryColor};">${tag}</span>
      <span style="font-size:8.5px; font-weight:700; color:${isHalted ? '#EF4444' : '#9E9E98'};">${subtag}</span>
    </div>
  `;
}

export function renderTruckMarkerHTML(options: TruckMarkerOptions = {}): string {
  const { primaryColor, shadowColor } = getTruckMarkerStyle(Boolean(options.isHalted));
  return `<div class="rescue-vehicle-marker road-vehicle-marker" style="border-color:${primaryColor}; box-shadow:0 4px 16px rgba(0,0,0,0.75), 0 0 12px ${shadowColor};">${renderTruckMarkerInnerHTML(options)}</div>`;
}

export interface TrainMarkerOptions {
  isArrived?: boolean;
  isHalted?: boolean;
  tag?: string;
  subtag?: string;
  bearing?: number;
}

export function getTrainMarkerStyle(isArrived: boolean) {
  const primaryColor = isArrived ? '#22C55E' : '#F59E0B';
  const shadowColor = isArrived ? 'rgba(34, 197, 94, 0.5)' : 'rgba(245, 158, 11, 0.5)';
  return { primaryColor, shadowColor };
}

export function renderTrainMarkerInnerHTML(options: TrainMarkerOptions = {}): string {
  const {
    isArrived = false,
    tag = isArrived ? '✓ RAILHEAD ARRIVED' : '🚆 RELIEF TRAIN',
    subtag = isArrived ? 'TRANSFER POINT LOCKED' : 'ACTIVE BYPASS → RAILHEAD'
  } = options;

  const { primaryColor, shadowColor } = getTrainMarkerStyle(isArrived);

  return `
    <!-- Forward Headlight Glow Beam -->
    <div style="position:absolute; top:-4px; left:50%; transform:translateX(-50%); width:7px; height:7px; border-radius:50%; background:${primaryColor}; box-shadow:0 0 10px ${primaryColor};"></div>

    <!-- 24px Locomotive Silhouette SVG -->
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${primaryColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-label="Relief Train">
      <rect x="4" y="3" width="16" height="16" rx="2" fill="${primaryColor}" fill-opacity="0.16"/>
      <path d="M4 11h16"/>
      <path d="M12 3v8"/>
      <path d="m8 19-2 3"/>
      <path d="m16 19 2 3"/>
      <circle cx="8" cy="15" r="1.5" fill="${primaryColor}"/>
      <circle cx="16" cy="15" r="1.5" fill="${primaryColor}"/>
    </svg>

    <!-- Tactical Glassmorphism Callout Badge -->
    <div class="rescue-vehicle-callout glass-hud-pill" style="background:rgba(9,10,13,0.94); border:1.5px solid ${primaryColor}; color:#F5F5F2; font-family:'IBM Plex Mono',monospace; padding:2px 8px; border-radius:3px; white-space:nowrap; box-shadow:0 0 14px ${shadowColor}; display:flex; flex-direction:column; align-items:center; gap:1px;">
      <span style="font-size:10px; font-weight:900; color:${primaryColor};">${tag}</span>
      <span style="font-size:8.5px; font-weight:700; color:${isArrived ? '#22C55E' : '#9E9E98'};">${subtag}</span>
    </div>
  `;
}

export function renderTrainMarkerHTML(options: TrainMarkerOptions = {}): string {
  const { primaryColor, shadowColor } = getTrainMarkerStyle(Boolean(options.isArrived));
  return `<div class="rescue-vehicle-marker rail-vehicle-marker" style="border-color:${primaryColor}; box-shadow:0 4px 16px rgba(0,0,0,0.75), 0 0 12px ${shadowColor};">${renderTrainMarkerInnerHTML(options)}</div>`;
}

export interface BoatMarkerOptions {
  isDocked?: boolean;
  tag?: string;
  subtag?: string;
  bearing?: number;
}

export function getBoatMarkerStyle(isDocked: boolean) {
  const primaryColor = isDocked ? '#22C55E' : '#06B6D4';
  const shadowColor = isDocked ? 'rgba(34, 197, 94, 0.5)' : 'rgba(6, 182, 212, 0.55)';
  return { primaryColor, shadowColor };
}

export function renderBoatMarkerInnerHTML(options: BoatMarkerOptions = {}): string {
  const {
    isDocked = false,
    tag = isDocked ? '✓ BOAT DOCKED AT SHELTER' : '🚤 NDRF RESCUE BOAT',
    subtag = isDocked ? 'SAFE EMBANKMENT LOCKED' : 'RIVER INGRESS → SHELTER'
  } = options;

  const { primaryColor, shadowColor } = getBoatMarkerStyle(isDocked);

  return `
    <!-- Trailing V-Wake Ripple Rings if moving -->
    ${!isDocked ? `
      <div style="position:absolute; width:54px; height:54px; border-radius:50%; border:1.5px solid rgba(6,182,212,0.45); animation:rf-signal-expand 1.4s ease-out infinite;"></div>
      <div style="position:absolute; width:64px; height:64px; border-radius:50%; border:1px solid rgba(6,182,212,0.25); animation:rf-signal-expand 1.4s ease-out infinite 0.7s;"></div>
    ` : ''}

    <!-- 24px Motorized Gemini Rescue Boat SVG -->
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${primaryColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-label="NDRF Motorized Boat">
      <path d="M2 20a2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1 2.4 2.4 0 0 1 2-1 2.4 2.4 0 0 1 2 1 2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1 2.4 2.4 0 0 1 2-1 2.4 2.4 0 0 1 2 1 2.4 2.4 0 0 0 2 1 2.4 2.4 0 0 0 2-1"/>
      <path d="M4 18 6 9h12l2 9" fill="${primaryColor}" fill-opacity="0.18"/>
      <path d="M12 3v6"/>
      <path d="M9 6h6"/>
    </svg>

    <!-- Tactical Glassmorphism Callout Badge -->
    <div class="rescue-vehicle-callout glass-hud-pill" style="background:rgba(9,10,13,0.94); border:1.5px solid ${primaryColor}; color:#F5F5F2; font-family:'IBM Plex Mono',monospace; padding:2px 8px; border-radius:3px; white-space:nowrap; box-shadow:0 0 14px ${shadowColor}; display:flex; flex-direction:column; align-items:center; gap:1px;">
      <span style="font-size:10px; font-weight:900; color:${primaryColor};">${tag}</span>
      <span style="font-size:8.5px; font-weight:700; color:${isDocked ? '#22C55E' : '#9E9E98'};">${subtag}</span>
    </div>
  `;
}

export function renderBoatMarkerHTML(options: BoatMarkerOptions = {}): string {
  const { primaryColor, shadowColor } = getBoatMarkerStyle(Boolean(options.isDocked));
  return `<div class="rescue-vehicle-marker boat-vehicle-marker" style="border-color:${primaryColor}; box-shadow:0 4px 16px rgba(0,0,0,0.75), 0 0 12px ${shadowColor};">${renderBoatMarkerInnerHTML(options)}</div>`;
}

export interface HeliMarkerOptions {
  isTouchdown?: boolean;
  tag?: string;
  subtag?: string;
  bearing?: number;
}

export function getHeliMarkerStyle(isTouchdown: boolean) {
  const primaryColor = isTouchdown ? '#22C55E' : '#4ADE80';
  const shadowColor = isTouchdown ? 'rgba(34, 197, 94, 0.55)' : 'rgba(74, 222, 128, 0.5)';
  return { primaryColor, shadowColor };
}

export function renderHeliMarkerInnerHTML(options: HeliMarkerOptions = {}): string {
  const {
    isTouchdown = false,
    tag = isTouchdown ? '✓ TOUCHDOWN // SHELTER LOCKED' : '🚁 IAF MI-17V5 HELICOPTER',
    subtag = isTouchdown ? 'ELEVATED SAFE HELIPAD (+340M)' : 'AIRLIFT INGRESS → HLZ'
  } = options;

  const { primaryColor, shadowColor } = getHeliMarkerStyle(isTouchdown);

  return `
    <!-- Navigation Lights (Port Red, Starboard Green) -->
    <div style="position:absolute; left:2px; top:50%; transform:translateY(-50%); width:5px; height:5px; border-radius:50%; background:#EF4444; box-shadow:0 0 6px #EF4444;"></div>
    <div style="position:absolute; right:2px; top:50%; transform:translateY(-50%); width:5px; height:5px; border-radius:50%; background:#22C55E; box-shadow:0 0 6px #22C55E;"></div>

    <!-- 24px IAF Twin-Rotor Helicopter SVG with Rotating Rotor Blades -->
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

    <!-- Tactical Glassmorphism Callout Badge -->
    <div class="rescue-vehicle-callout glass-hud-pill" style="background:rgba(9,10,13,0.94); border:1.5px solid ${primaryColor}; color:#F5F5F2; font-family:'IBM Plex Mono',monospace; padding:2px 8px; border-radius:3px; white-space:nowrap; box-shadow:0 0 14px ${shadowColor}; display:flex; flex-direction:column; align-items:center; gap:1px;">
      <span style="font-size:10px; font-weight:900; color:${primaryColor};">${tag}</span>
      <span style="font-size:8.5px; font-weight:700; color:${isTouchdown ? '#22C55E' : '#9E9E98'};">${subtag}</span>
    </div>
  `;
}

export function renderHeliMarkerHTML(options: HeliMarkerOptions = {}): string {
  const { primaryColor, shadowColor } = getHeliMarkerStyle(Boolean(options.isTouchdown));
  return `<div class="rescue-vehicle-marker heli-vehicle-marker" style="border-color:${primaryColor}; box-shadow:0 4px 16px rgba(0,0,0,0.75), 0 0 12px ${shadowColor};">${renderHeliMarkerInnerHTML(options)}</div>`;
}
