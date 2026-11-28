/**
 * High-Precision 60fps Map Effects & Micro-Animations Engine for VARSHA
 * (National Disaster Response & Satellite Triage Grid // NDMA · NDRF)
 * 
 * Provides deterministic mathematical calculations for:
 * 1. Animated Flood Wavefront Creeping & Shimmer (Chapter 02)
 * 2. Concentric RF Sonar Radar Rings on Cellular Towers (Chapters 01 & 03)
 * 3. Progressive Laser Route Draw-In & Marching-Ants Trajectory Flow (Chapter 05 & 06)
 * 4. Live Moving Rescue Units with Distance (KM) & ETA Telemetry (Chapter 06 Finale)
 */

export interface WavefrontShimmerState {
  lineOpacity: number;
  lineWidth: number;
  crestColor: string;
  glowBlur: number;
}

export interface ScenarioBreachAndTerrainMeta {
  breachOriginCoords: [number, number]; // [lat, lon]
  breachTitle: string;
  breachCause: string;
  surgeHeightM: number;
  bazaarName: string;
  bazaarCoords: [number, number]; // [lat, lon]
  primaryBridgeName: string;
  primaryBridgeCoords: [number, number]; // [lat, lon]
  secondaryBridgeName?: string;
  secondaryBridgeCoords?: [number, number]; // [lat, lon]
  cliffCutoffLines: [number, number][][]; // array of [lat, lon] lines
  unfloodedHubName: string;
  unfloodedHubCoords: [number, number]; // [lat, lon]
}

export const SCENARIO_POST_FLOOD_DATES: Record<string, string> = {
  teesta: '2023-10-05',
  brahmaputra: '2024-07-26',
  kerala: '2018-08-17',
  koshi: '2008-08-21'
};

export const SCENARIO_BREACH_METADATA: Record<string, ScenarioBreachAndTerrainMeta> = {
  teesta: {
    breachOriginCoords: [27.1200, 88.4100],
    breachTitle: 'SOUTH LHONAK GLOF',
    breachCause: 'Glacial Outburst Flood & Teesta-III Dam Overtopping',
    surgeHeightM: 6.1,
    bazaarName: 'Teesta Bazar',
    bazaarCoords: [27.0675, 88.4272],
    primaryBridgeName: 'Coronation Bridge (NH-10 Sevoke)',
    primaryBridgeCoords: [26.9030, 88.4720],
    secondaryBridgeName: 'Coronation Rail Viaduct #12',
    secondaryBridgeCoords: [26.8824, 88.4758],
    cliffCutoffLines: [
      [[27.0450, 88.4210], [27.0650, 88.4250], [27.0850, 88.4320]],
      [[27.0200, 88.4310], [27.0400, 88.4380]]
    ],
    unfloodedHubName: 'Sevoke Army Transit Base',
    unfloodedHubCoords: [26.8832, 88.4735]
  },
  brahmaputra: {
    breachOriginCoords: [26.9600, 94.2200],
    breachTitle: 'SALMORA EMBANKMENT BREACH',
    breachCause: 'Monsoon Bank Overflow & Braided Avulsion',
    surgeHeightM: 4.2,
    bazaarName: 'Jengraimukh Bazaar',
    bazaarCoords: [27.0185, 94.2650],
    primaryBridgeName: 'Nimati Ghat Ferry Ramp & Causeway',
    primaryBridgeCoords: [26.8588, 94.2485],
    secondaryBridgeName: 'Bhogdoi River Railway Bridge #19',
    secondaryBridgeCoords: [26.7120, 94.2380],
    cliffCutoffLines: [
      [[26.9400, 94.2150], [26.9750, 94.2400], [27.0100, 94.2600]]
    ],
    unfloodedHubName: 'Jorhat Multimodal Staging Hub',
    unfloodedHubCoords: [26.7509, 94.2037]
  },
  kerala: {
    breachOriginCoords: [10.1600, 76.3800],
    breachTitle: '35-DAM SYNCHRONIZED RELEASE',
    breachCause: 'Synchronized Dam Release & Periyar Backwater Inundation',
    surgeHeightM: 5.4,
    bazaarName: 'North Paravur Bazaar',
    bazaarCoords: [10.1456, 76.2285],
    primaryBridgeName: 'NH-544 Aluva Periyar Bridge',
    primaryBridgeCoords: [10.1076, 76.3516],
    secondaryBridgeName: 'Periyar Old Railway Arch Bridge #24',
    secondaryBridgeCoords: [10.1115, 76.3540],
    cliffCutoffLines: [
      [[10.1250, 76.3350], [10.1400, 76.3500], [10.1550, 76.3680]]
    ],
    unfloodedHubName: 'Kochi Naval Staging Command',
    unfloodedHubCoords: [9.9485, 76.2665]
  },
  koshi: {
    breachOriginCoords: [26.5500, 86.9500],
    breachTitle: 'KUSAHA EASTERN AFFLUX BREACH',
    breachCause: 'Catastrophic Afflux Bund Avulsion (129,800 cusecs)',
    surgeHeightM: 4.8,
    bazaarName: 'Pratapganj Bazaar',
    bazaarCoords: [26.3120, 86.9450],
    primaryBridgeName: 'NH-57 Kusaha Avulsion Crossing',
    primaryBridgeCoords: [26.2540, 86.8850],
    secondaryBridgeName: 'Koshi River Railway Viaduct #48',
    secondaryBridgeCoords: [26.2150, 86.8720],
    cliffCutoffLines: [
      [[26.3500, 86.9350], [26.4200, 86.9420], [26.5000, 86.9480]]
    ],
    unfloodedHubName: 'Purnia Emergency Staging Hub',
    unfloodedHubCoords: [25.7595, 87.4125]
  }
};

export interface VehicleTelemetryData {
  currentCoord: [number, number];
  distKm: number;
  etaSec: number;
  isCompleted: boolean;
  statusBadge: string;
}

export class MapEffectsEngine {
  /**
   * 1. Animated Flood Wavefront Shimmer & Crest Creep (Chapter 02)
   * Produces a slow, calm 3.6s sinusoidal shimmer effect across the advancing flood wave boundary (opacity 0.65 - 1.0).
   */
  public static getWavefrontShimmer(now: number): WavefrontShimmerState {
    // 3.6s period: omega = 2 * PI / 3600 ms ~= 0.001745 rad/ms
    const pulse1 = Math.sin(now * 0.001745);
    const pulse2 = Math.cos(now * 0.001745);
    const lineOpacity = Math.max(0.65, Math.min(1.0, 0.825 + 0.175 * pulse1));
    const lineWidth = Math.max(3.8, Math.min(6.0, 4.8 + 1.0 * pulse2));
    const glowBlur = Math.max(5, Math.min(11, 8 + 3 * pulse1));
    const crestColor = pulse1 > 0 ? '#93C5FD' : '#7DD3FC';

    return {
      lineOpacity,
      lineWidth,
      crestColor,
      glowBlur
    };
  }

  /**
   * 2. Marching-Ants 60fps Dash Array Phase Calculation
   * Throttled to 1.2 dash units per second (speedMs = 250ms per step)
   */
  public static getMarchingDashArray(now: number, speedMs: number = 250): number[] {
    const phase = Math.floor((now / speedMs) % 4);
    const frames = [
      [4, 2],
      [3, 2, 1, 0],
      [2, 2, 2, 0],
      [1, 2, 3, 0]
    ];
    return frames[phase] || [4, 2];
  }

  /**
   * 3. Progressive Laser Route Draw-In Coordinate Interpolation
   */
  public static interpolateProgressiveRoute(
    coords: [number, number][],
    drawProgress: number
  ): [number, number][] {
    if (!coords || coords.length === 0) return [];
    if (coords.length === 1 || drawProgress <= 0) return [coords[0], coords[0]];
    if (drawProgress >= 1.0) return coords;

    const clamped = Math.max(0, Math.min(1.0, drawProgress));
    const totalSegments = coords.length - 1;
    const targetFloat = clamped * totalSegments;
    const wholeIndex = Math.floor(targetFloat);
    const remainder = targetFloat - wholeIndex;

    const sliced = coords.slice(0, wholeIndex + 1);
    if (remainder > 0 && wholeIndex + 1 < coords.length) {
      const p1 = coords[wholeIndex];
      const p2 = coords[wholeIndex + 1];
      const interp: [number, number] = [
        p1[0] + remainder * (p2[0] - p1[0]),
        p1[1] + remainder * (p2[1] - p1[1])
      ];
      sliced.push(interp);
    }
    return sliced;
  }

  /**
   * 4. Live Vehicle Distance & ETA Calculation for Chapter 06
   */
  public static calculateVehicleTelemetry(
    coords: [number, number][],
    fraction: number, // 0.0 to 1.0
    initialDistKm: number,
    initialEtaSec: number,
    completedThreshold: number = 0.95
  ): VehicleTelemetryData {
    if (!coords || coords.length === 0) {
      return {
        currentCoord: [0, 0],
        distKm: 0,
        etaSec: 0,
        isCompleted: true,
        statusBadge: 'COMPLETED'
      };
    }

    const clampedFrac = Math.max(0, Math.min(1.0, fraction));
    const isCompleted = clampedFrac >= completedThreshold;
    const currentCoord = isCompleted
      ? coords[coords.length - 1]
      : this.interpolateProgressiveRoute(coords, clampedFrac).slice(-1)[0] || coords[0];

    const distKm = isCompleted ? 0 : Math.max(0, parseFloat((initialDistKm * (1.0 - clampedFrac)).toFixed(1)));
    const etaSec = isCompleted ? 0 : Math.max(0, Math.round(initialEtaSec * (1.0 - clampedFrac)));

    let statusBadge = 'ACTIVE INGRESS';
    if (isCompleted) {
      statusBadge = 'ARRIVED // SECURED';
    } else if (distKm < 2.0) {
      statusBadge = 'APPROACHING FINAL PERIMETER';
    }

    return {
      currentCoord,
      distKm,
      etaSec,
      isCompleted,
      statusBadge
    };
  }

  /**
   * 5. Concentric Sonar Radar Rings SVG HTML for Telecom Towers (Chapter 01)
   */
  public static renderTowerSonarRingsHTML(): string {
    return `
      <div class="tower-sonar-container" style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:12px; height:12px; pointer-events:none; z-index:18;">
        <div class="tower-sonar-ring ring-1"></div>
        <div class="tower-sonar-ring ring-2"></div>
        <div class="tower-sonar-ring ring-3"></div>
      </div>
    `;
  }

  /**
   * 6. High-Precision Target Lock Reticle Crosshair HTML for Silent Distress #1 (Chapter 03)
   */
  public static renderTargetLockCrosshairHTML(villageName: string, score: number | string = '98/100'): string {
    return `
      <div class="target-lock-reticle-wrapper" style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); pointer-events:none; z-index:29;">
        <div class="target-lock-box" style="width:42px; height:42px; position:relative; border:1px solid rgba(239,68,68,0.45); box-shadow:0 0 16px rgba(239,68,68,0.35);">
          <!-- 4 Corner Brackets -->
          <div style="position:absolute; top:-2px; left:-2px; width:7px; height:7px; border-top:2px solid #EF4444; border-left:2px solid #EF4444;"></div>
          <div style="position:absolute; top:-2px; right:-2px; width:7px; height:7px; border-top:2px solid #EF4444; border-right:2px solid #EF4444;"></div>
          <div style="position:absolute; bottom:-2px; left:-2px; width:7px; height:7px; border-bottom:2px solid #EF4444; border-left:2px solid #EF4444;"></div>
          <div style="position:absolute; bottom:-2px; right:-2px; width:7px; height:7px; border-bottom:2px solid #EF4444; border-right:2px solid #EF4444;"></div>
          
          <!-- Center Reticle Cross -->
          <div style="position:absolute; top:50%; left:50%; width:8px; height:8px; transform:translate(-50%,-50%);">
            <div style="position:absolute; top:3.5px; left:0; width:8px; height:1px; background:#EF4444;"></div>
            <div style="position:absolute; top:0; left:3.5px; width:1px; height:8px; background:#EF4444;"></div>
          </div>
        </div>

        <!-- Target Label Banner -->
        <div style="position:absolute; top:46px; left:50%; transform:translateX(-50%); background:#090A0D; border:1px solid #EF4444; color:#EF4444; font-family:'IBM Plex Mono',monospace; font-size:8.5px; font-weight:900; padding:1px 5px; border-radius:2px; white-space:nowrap; box-shadow:0 0 10px rgba(239,68,68,0.5);">
          <span>[ + ] PRIORITY #1 // ${villageName.toUpperCase()} (P:${score})</span>
        </div>
      </div>
    `;
  }

  /**
   * 7. Live Vehicle Telemetry Badge HTML with Dynamic Distance (KM) & ETA
   */
  public static renderVehicleTelemetryBadgeHTML({
    iconSvg,
    title,
    distKm,
    etaSec,
    statusText,
    borderColor = '#22C55E',
    isLandedOrDocked = false,
    glowColor
  }: {
    iconSvg: string;
    title: string;
    distKm?: number;
    etaSec?: number;
    statusText?: string;
    borderColor?: string;
    isLandedOrDocked?: boolean;
    glowColor?: string;
  }): string {
    const effectiveGlow = glowColor || (isLandedOrDocked ? 'rgba(34,197,94,0.65)' : 'rgba(34,197,94,0.4)');
    const etaFormatted = typeof etaSec === 'number'
      ? etaSec <= 0 ? '00:00' : `${Math.floor(etaSec / 60)}m ${etaSec % 60}s`
      : null;

    return `
      <div class="vehicle-telemetry-pin ${!isLandedOrDocked ? 'calm-pulse' : ''}" style="display:flex; flex-direction:column; align-items:center; pointer-events:auto; cursor:pointer; z-index:50;">
        <div style="width:38px; height:38px; border-radius:50%; background:#090A0D; border:2.5px solid ${borderColor}; display:flex; align-items:center; justify-content:center; box-shadow:0 0 18px ${effectiveGlow};">
          ${iconSvg}
        </div>

        <div class="glass-hud-pill" style="margin-top:4px; border:1px solid ${borderColor}; color:#F5F5F2; font-size:9px; font-weight:800; padding:3px 7px; white-space:nowrap; text-align:center;">
          <div style="color:${borderColor}; font-weight:900;">${title}</div>
          ${!isLandedOrDocked && distKm !== undefined ? `
            <div style="color:#9E9E98; font-size:8px; display:flex; align-items:center; justify-content:center; gap:6px; border-top:1px solid rgba(255,255,255,0.12); padding-top:2px; margin-top:2px;">
              <span>DIST: <b style="color:#F5F5F2;">${distKm.toFixed(1)} KM</b></span>
              ${etaFormatted ? `<span>| ETA: <b style="color:${borderColor};">${etaFormatted}</b></span>` : ''}
            </div>
          ` : ''}
          ${statusText ? `
            <div style="color:${borderColor}; font-size:8px; font-weight:700; border-top:1px solid rgba(255,255,255,0.12); padding-top:2px; margin-top:2px;">
              ${statusText}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  /**
   * 8. Upstream Breach Origin Alert Marker (Chapter 02)
   */
  public static renderBreachOriginHTML(meta: {
    title: string;
    cause: string;
    surgeHeightM: number;
  }): string {
    return `
      <div class="breach-origin-pin" style="display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:50;">
        <div style="width:28px; height:28px; border-radius:50%; background:rgba(239,68,68,0.25); border:2.5px solid #EF4444; display:flex; align-items:center; justify-content:center; box-shadow:0 0 22px rgba(239,68,68,0.85);">
          <div style="width:10px; height:10px; border-radius:50%; background:#EF4444;"></div>
        </div>
        <div class="glass-hud-pill" style="margin-top:4px; border:1.5px solid #EF4444; color:#F5F5F2; font-size:9.5px; font-weight:900; padding:3px 7px; white-space:nowrap;">
          <div style="color:#EF4444; display:flex; align-items:center; gap:5px;">
            <span>⚠ BREACH ORIGIN</span>
            <span style="color:#F5F5F2;">// ${meta.title}</span>
          </div>
          <div style="color:#9E9E98; font-size:8px; border-top:1px solid rgba(255,255,255,0.14); padding-top:2px; margin-top:2px;">
            ${meta.cause} | <b style="color:#EF4444;">+${meta.surgeHeightM.toFixed(1)}M SURGE</b>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * 8b. Authentic Locomotive Front-View SVG
   */
  public static getLocomotiveSvg(color: string = '#E2E8F0'): string {
    return `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="3" width="16" height="15" rx="3" stroke="${color}" stroke-width="2" fill="#090A0D"/>
        <rect x="6.5" y="5.5" width="4.5" height="4" rx="0.8" fill="${color}" fill-opacity="0.9"/>
        <rect x="13" y="5.5" width="4.5" height="4" rx="0.8" fill="${color}" fill-opacity="0.9"/>
        <circle cx="12" cy="12.5" r="1.5" fill="${color}"/>
        <line x1="3" y1="18" x2="21" y2="18" stroke="${color}" stroke-width="2"/>
        <line x1="6" y1="18" x2="5" y2="21" stroke="${color}" stroke-width="1.8"/>
        <line x1="18" y1="18" x2="19" y2="21" stroke="${color}" stroke-width="1.8"/>
        <line x1="12" y1="18" x2="12" y2="21" stroke="${color}" stroke-width="1.8"/>
        <circle cx="6" cy="20.5" r="1" fill="${color}"/>
        <circle cx="18" cy="20.5" r="1" fill="${color}"/>
      </svg>
    `;
  }

  /**
   * 8c. Authentic Indian National Highway Shield SVG
   */
  public static getHighwayShieldSvg(shieldText: string = 'NH-10', color: string = '#22C55E'): string {
    return `
      <svg width="22" height="22" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 2 L28 6 V16 C28 23 16 29 16 29 C16 29 4 23 4 16 V6 Z" fill="#090A0D" stroke="${color}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M5.5 10.5 H26.5" stroke="${color}" stroke-width="1.2" opacity="0.6"/>
        <text x="16" y="9" font-family="'IBM Plex Mono', monospace" font-size="6" font-weight="900" fill="${color}" text-anchor="middle">INDIA</text>
        <text x="16" y="21" font-family="'IBM Plex Mono', monospace" font-size="8" font-weight="900" fill="#F5F5F2" text-anchor="middle">${shieldText}</text>
      </svg>
    `;
  }

  /**
   * 8d. Structural Truss-Bridge SVG
   */
  public static getTrussBridgeSvg(color: string = '#22C55E'): string {
    return `
      <svg width="24" height="15" viewBox="0 0 28 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="1" y1="13" x2="27" y2="13" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="5" y1="3" x2="23" y2="3" stroke="${color}" stroke-width="1.8"/>
        <line x1="1" y1="13" x2="5" y2="3" stroke="${color}" stroke-width="1.5"/>
        <line x1="5" y1="3" x2="10" y2="13" stroke="${color}" stroke-width="1.5"/>
        <line x1="10" y1="13" x2="14" y2="3" stroke="${color}" stroke-width="1.5"/>
        <line x1="14" y1="3" x2="18" y2="13" stroke="${color}" stroke-width="1.5"/>
        <line x1="18" y1="13" x2="23" y2="3" stroke="${color}" stroke-width="1.5"/>
        <line x1="23" y1="3" x2="27" y2="13" stroke="${color}" stroke-width="1.5"/>
        <line x1="4" y1="13" x2="4" y2="16" stroke="${color}" stroke-width="2"/>
        <line x1="24" y1="13" x2="24" y2="16" stroke="${color}" stroke-width="2"/>
      </svg>
    `;
  }

  /**
   * 8e. Locomotive Railway Corridor Badge
   */
  public static renderLocomotiveBadgeHTML(meta: {
    railName: string;
    isOperational: boolean;
  }): string {
    const color = meta.isOperational ? '#F59E0B' : '#EF4444';
    const statusText = meta.isOperational ? 'OPERATIONAL' : 'TRACK WASHOUT';
    return `
      <div class="locomotive-rail-badge" style="display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:50;">
        <div class="glass-hud-pill frosted-glass-hud" style="border:1.5px solid ${color}; color:#F5F5F2; font-size:9px; font-weight:800; padding:3px 8px; display:flex; align-items:center; gap:6px; white-space:nowrap; box-shadow:0 0 14px ${color}40;">
          ${MapEffectsEngine.getLocomotiveSvg(color)}
          <span style="color:#F5F5F2; font-family:'IBM Plex Mono',monospace; font-weight:900;">${meta.railName.toUpperCase()}</span>
          <span style="color:${color}; font-size:8px; border-left:1px solid rgba(255,255,255,0.2); padding-left:5px;">// ${statusText}</span>
        </div>
      </div>
    `;
  }

  /**
   * 8f. Highway Corridor Shield Badge
   */
  public static renderHighwayShieldBadgeHTML(meta: {
    highwayName: string;
    isOperational: boolean;
  }): string {
    const color = meta.isOperational ? '#22C55E' : '#EF4444';
    const statusText = meta.isOperational ? 'OPEN 100%' : 'SEVERED / BLOCKED';
    return `
      <div class="highway-corridor-badge" style="display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:50;">
        <div class="glass-hud-pill frosted-glass-hud" style="border:1.5px solid ${color}; color:#F5F5F2; font-size:9px; font-weight:800; padding:3px 8px; display:flex; align-items:center; gap:6px; white-space:nowrap; box-shadow:0 0 14px ${color}40;">
          ${MapEffectsEngine.getHighwayShieldSvg(meta.highwayName, color)}
          <span style="color:#F5F5F2; font-family:'IBM Plex Mono',monospace; font-weight:900;">${meta.highwayName} CORRIDOR</span>
          <span style="color:${color}; font-size:8px; border-left:1px solid rgba(255,255,255,0.2); padding-left:5px;">// ${statusText}</span>
        </div>
      </div>
    `;
  }

  /**
   * 8g. Authentic Indian National Highway Milestone Shield (Yellow Arched Top + White Body + NH Number)
   */
  public static renderIndianHighwayMilestoneShieldHTML(meta: {
    nhNumber: string;
    nhLabel: string;
    isBlocked: boolean;
    isDimmed?: boolean;
  }): string {
    const color = meta.isBlocked ? '#EF4444' : '#22C55E';
    const statusText = meta.isBlocked ? 'BLOCKED' : 'OPEN';
    const opacity = meta.isDimmed ? 0.35 : 1.0;

    return `
      <div class="indian-highway-milestone" style="opacity:${opacity}; display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:46;">
        <!-- Indian Milestone Shape: Arched Yellow Cap + White Body -->
        <div style="width:32px; height:40px; border-radius:14px 14px 3px 3px; background:#FFFFFF; border:1.8px solid #090A0D; box-shadow:0 0 12px rgba(0,0,0,0.85); overflow:hidden; display:flex; flex-direction:column;">
          <!-- Top Yellow Cap -->
          <div style="height:15px; background:#FACC15; display:flex; align-items:center; justify-content:center; border-bottom:1.5px solid #090A0D;">
            <span style="font-family:'IBM Plex Mono',sans-serif; font-size:8px; font-weight:900; color:#090A0D; letter-spacing:0.04em;">NH</span>
          </div>
          <!-- White Body with Route Number -->
          <div style="flex:1; display:flex; align-items:center; justify-content:center;">
            <span style="font-family:'IBM Plex Mono',sans-serif; font-size:10px; font-weight:900; color:#090A0D; letter-spacing:-0.03em;">${meta.nhNumber}</span>
          </div>
        </div>
        <!-- Compact Route Tag Below -->
        <div class="glass-hud-pill frosted-glass-hud" style="margin-top:3px; border:1.2px solid ${color}; background:rgba(9,10,13,0.92); color:#F5F5F2; font-family:'IBM Plex Mono',monospace; font-size:8px; font-weight:800; padding:1.5px 5px; border-radius:3px; white-space:nowrap; box-shadow:0 0 10px rgba(0,0,0,0.6);">
          <span>🛣 ${meta.nhLabel} // ${statusText}</span>
        </div>
      </div>
    `;
  }

  /**
   * 8h. Google Maps Railway Station / Landmark Pin
   */
  public static renderRailStationPinHTML(meta: {
    stationName: string;
    isBlocked: boolean;
    isDimmed?: boolean;
  }): string {
    const color = meta.isBlocked ? '#EF4444' : '#F59E0B';
    const statusText = meta.isBlocked ? 'WASHED OUT' : 'ACTIVE';
    const opacity = meta.isDimmed ? 0.35 : 1.0;

    return `
      <div class="rail-station-pin" style="opacity:${opacity}; display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:46;">
        <div style="background:#090A0D; border:1.8px solid ${color}; border-radius:4px; padding:2px 4px; display:flex; align-items:center; justify-content:center; box-shadow:0 0 12px ${color}50;">
          ${MapEffectsEngine.getLocomotiveSvg(color)}
        </div>
        <div class="glass-hud-pill frosted-glass-hud" style="margin-top:2px; border:1.2px solid ${color}; background:rgba(9,10,13,0.92); color:#F5F5F2; font-family:'IBM Plex Mono',monospace; font-size:8px; font-weight:800; padding:1.5px 5px; border-radius:3px; white-space:nowrap;">
          <span>🚆 ${meta.stationName.toUpperCase()} // ${statusText}</span>
        </div>
      </div>
    `;
  }

  /**
   * 9. River Crossing Structural Truss Bridge Status Marker (Chapter 01 Pre-Flood OK vs Chapter 02+ Washed Out)
   */
  public static renderBridgeStatusHTML(meta: {
    bridgeName: string;
    isWashedOut: boolean;
  }): string {
    const color = meta.isWashedOut ? '#EF4444' : '#22C55E';
    const tag = meta.isWashedOut ? '✕ BRIDGE WASHED OUT' : 'BRIDGE SPAN INTACT';
    return `
      <div class="bridge-status-pin ${!meta.isWashedOut ? 'calm-pulse' : ''}" style="display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:50;">
        <div style="background:#090A0D; border:1.8px solid ${color}; border-radius:3px; padding:3px 5px; display:flex; align-items:center; justify-content:center; box-shadow:0 0 14px ${color}60;">
          ${MapEffectsEngine.getTrussBridgeSvg(color)}
        </div>
        <div class="glass-hud-pill" style="margin-top:3px; border:1px solid ${color}; color:#F5F5F2; font-size:8.5px; font-weight:800; padding:2px 6px; white-space:nowrap;">
          <span style="color:${color}; font-weight:900;">[= ${tag} =]</span>
          <span style="color:#9E9E98; font-size:8px;">// ${meta.bridgeName}</span>
        </div>
      </div>
    `;
  }

  /**
   * 10. Town Bazaar Submerged Glassmorphism Card (Chapter 02)
   */
  public static renderBazaarSubmergedHTML(meta: {
    bazaarName: string;
    surgeHeightM: number;
  }): string {
    return `
      <div class="bazaar-submerged-pin calm-pulse" style="display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:50;">
        <div class="glass-hud-pill" style="border:1.5px solid #EF4444; color:#F5F5F2; font-size:10px; font-weight:900; padding:4px 9px; white-space:nowrap; display:flex; align-items:center; gap:6px;">
          <span style="color:#EF4444; font-size:12px;">⚠</span>
          <span style="color:#EF4444;">${meta.bazaarName.toUpperCase()} SUBMERGED</span>
          <span style="color:#F5F5F2; background:rgba(239,68,68,0.22); border:1px solid rgba(239,68,68,0.45); padding:1px 4px; border-radius:2px; font-size:9px;">+${meta.surgeHeightM.toFixed(1)}M</span>
        </div>
      </div>
    `;
  }

  /**
   * 10b. Town Bazaar Normal Activity Card (Chapter 01 Pre-Flood Stop 3)
   */
  public static renderBazaarNormalHTML(bazaarName: string): string {
    return `
      <div class="bazaar-normal-pin" style="display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:50;">
        <div class="glass-hud-pill" style="border:1px solid #22C55E; color:#F5F5F2; font-size:9.5px; font-weight:800; padding:3px 8px; white-space:nowrap; display:flex; align-items:center; gap:5px;">
          <span style="color:#22C55E; font-size:10px;">■</span>
          <span style="color:#F5F5F2;">${bazaarName.toUpperCase()} BAZAAR</span>
          <span style="color:#22C55E; font-size:8.5px; border-left:1px solid rgba(34,197,94,0.4); padding-left:4px;">NORMAL ACTIVITY</span>
        </div>
      </div>
    `;
  }

  /**
   * 11. Warm Golden City Lights for QUAD 02 Night Blackout (Chapter 03)
   */
  public static renderCityLightHTML(meta: {
    isExtinguished: boolean;
    villageName: string;
  }): string {
    if (meta.isExtinguished) {
      return `
        <div class="city-light-blackout-void" style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:15;">
          <div style="width:26px; height:26px; border-radius:50%; background:rgba(9,10,13,0.85); border:1.5px dashed rgba(239,68,68,0.7); box-shadow:0 0 10px rgba(0,0,0,0.9); display:flex; align-items:center; justify-content:center;">
            <div style="width:6px; height:6px; border-radius:50%; background:#EF4444; opacity:0.8;"></div>
          </div>
          <div class="glass-hud-pill" style="margin-top:2px; border:1px solid rgba(239,68,68,0.6); background:rgba(9,10,13,0.88); color:#EF4444; font-size:7.5px; font-weight:800; padding:1px 5px; white-space:nowrap;">
            RADIANCE -88%
          </div>
        </div>
      `;
    }
    return `
      <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:22px; height:22px; border-radius:50%; background:radial-gradient(circle, rgba(253,230,138,0.95) 0%, rgba(245,158,11,0.5) 60%, transparent 100%); box-shadow:0 0 12px rgba(245,158,11,0.6); pointer-events:none; z-index:15;"></div>
    `;
  }

  /**
   * 12. Downstream River Current Dashed Stream Phase (Chapter 01 Pre-Flood Animation)
   * Advances [3, 6] dash array throttled to 1.2 units/sec smoothly without discrete jumps or black casing flicker
   */
  public static getDownstreamCurrentDashArray(elapsedSec: number): number[] {
    const cycle = 9; // 3 + 6
    const phase = (elapsedSec * 1.2) % cycle;
    if (phase < 3) {
      const d1 = Math.max(0.01, 3 - phase);
      const g1 = 6;
      const d2 = Math.max(0.01, phase);
      const g2 = 0.01;
      return [Number(d1.toFixed(2)), g1, Number(d2.toFixed(2)), g2];
    } else {
      const g1 = Math.max(0.01, 9 - phase);
      const d1 = 3;
      const g2 = Math.max(0.01, phase - 3);
      return [0.01, Number(g1.toFixed(2)), d1, Number(g2.toFixed(2))];
    }
  }

  /**
   * 13. Submerged Riverbed Bridge Tactical Badge (Chapter 02 Line 3)
   */
  public static renderSubmergedBridgeBadgeHTML(bridgeName: string): string {
    return `
      <div class="bridge-status-pin calm-pulse" style="display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:55;">
        <div style="background:#090A0D; border:2px solid #EF4444; border-radius:3px; padding:3px 6px; display:flex; align-items:center; justify-content:center; box-shadow:0 0 16px rgba(239,68,68,0.7);">
          ${MapEffectsEngine.getTrussBridgeSvg('#EF4444')}
        </div>
        <div class="glass-hud-pill" style="margin-top:3px; border:1.5px solid #EF4444; background:rgba(9,10,13,0.92); color:#F5F5F2; font-size:9.5px; font-weight:900; padding:2px 7px; white-space:nowrap; box-shadow:0 0 12px rgba(239,68,68,0.5);">
          <span style="color:#EF4444; font-weight:900;">✕ BRIDGE SUBMERGED</span>
          <span style="color:#9E9E98; font-size:8px;">// ${bridgeName}</span>
        </div>
      </div>
    `;
  }

  /**
   * 14. Cliff / Landslide Cut-Off Danger Badge (Chapter 02 Line 3)
   */
  public static renderCliffDangerBadgeHTML(): string {
    return `
      <div class="glass-hud-pill calm-pulse" style="border:1.5px solid #EF4444; background:rgba(9,10,13,0.92); color:#F5F5F2; font-size:9.5px; font-weight:900; padding:3px 8px; white-space:nowrap; display:flex; align-items:center; gap:5px; box-shadow:0 0 14px rgba(239,68,68,0.6); pointer-events:none; z-index:50;">
        <span style="color:#EF4444; font-size:12px;">⚠</span>
        <span style="color:#EF4444;">CLIFF SLIDE // ROAD CUT-OFF</span>
      </div>
    `;
  }

  /**
   * 15. Isolated Town Bazaar Callout (Chapter 02 Line 3)
   */
  public static renderBazaarIsolatedCalloutHTML(meta: {
    bazaarName: string;
    surgeHeightM: number;
  }): string {
    return `
      <div class="glass-hud-pill calm-pulse" style="border:2px solid #EF4444; background:rgba(9,10,13,0.94); color:#F5F5F2; font-size:10.5px; font-weight:900; padding:4px 10px; white-space:nowrap; display:flex; align-items:center; gap:6px; box-shadow:0 0 20px rgba(239,68,68,0.7); pointer-events:none; z-index:55;">
        <span style="color:#EF4444; font-size:13px; font-weight:900;">✕</span>
        <span style="color:#EF4444; font-weight:900;">${meta.bazaarName.toUpperCase()} ISOLATED</span>
        <span style="color:#F5F5F2; background:rgba(239,68,68,0.25); border:1px solid #EF4444; padding:1px 5px; border-radius:2px; font-size:9.5px;">+${meta.surgeHeightM.toFixed(1)}M INUNDATION</span>
      </div>
    `;
  }

  /**
   * 16. Multi-Bend Expanded River Corridor Polygon Generator (3.5x channel width across valley floor)
   */
  public static generateExpandedRiverPolygon(
    riverCoords: [number, number][],
    widthDeg = 0.012
  ): [number, number][][] {
    if (!riverCoords || riverCoords.length < 2) return [];
    const leftSide: [number, number][] = [];
    const rightSide: [number, number][] = [];

    for (let i = 0; i < riverCoords.length; i++) {
      const p = riverCoords[i];
      let dx = 0;
      let dy = 0;
      if (i < riverCoords.length - 1) {
        dx += riverCoords[i + 1][0] - p[0];
        dy += riverCoords[i + 1][1] - p[1];
      }
      if (i > 0) {
        dx += p[0] - riverCoords[i - 1][0];
        dy += p[1] - riverCoords[i - 1][1];
      }
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = (-dy / len) * widthDeg;
      const ny = (dx / len) * widthDeg;

      // riverCoords are [lat, lon] -> convert to Mapbox [lon, lat]
      leftSide.push([p[1] - ny, p[0] - nx]);
      rightSide.push([p[1] + ny, p[0] + nx]);
    }

    rightSide.reverse();
    const ring = [...leftSide, ...rightSide, leftSide[0]];
    return [ring];
  }

  /**
   * 17. Bazaar Containment Ring Circle Polygon Generator
   */
  public static generateCirclePolygon(
    center: [number, number], // [lon, lat]
    radiusDeg = 0.005,
    points = 24
  ): [number, number][][] {
    const ring: [number, number][] = [];
    for (let i = 0; i < points; i++) {
      const angle = (i / points) * (2 * Math.PI);
      ring.push([
        center[0] + radiusDeg * Math.cos(angle),
        center[1] + (radiusDeg * 0.85) * Math.sin(angle)
      ]);
    }
    ring.push(ring[0]);
    return [ring];
  }

  /**
   * 18. Cliff Hazard Danger Buffer Polygon Generator
   */
  public static generateLineBufferPolygon(
    lineCoords: [number, number][],
    widthDeg = 0.0032
  ): [number, number][][] {
    if (!lineCoords || lineCoords.length < 2) return [];
    const left: [number, number][] = [];
    const right: [number, number][] = [];
    for (let i = 0; i < lineCoords.length; i++) {
      const p = lineCoords[i];
      let dx = 0;
      let dy = 0;
      if (i < lineCoords.length - 1) {
        dx += lineCoords[i + 1][0] - p[0];
        dy += lineCoords[i + 1][1] - p[1];
      }
      if (i > 0) {
        dx += p[0] - lineCoords[i - 1][0];
        dy += p[1] - lineCoords[i - 1][1];
      }
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = (-dy / len) * widthDeg;
      const ny = (dx / len) * widthDeg;
      left.push([p[1] - ny, p[0] - nx]);
      right.push([p[1] + ny, p[0] + nx]);
    }
    right.reverse();
    const ring = [...left, ...right, left[0]];
    return [ring];
  }

  /**
   * 19. Direct Mid-Route Callout Shield (Frosted Glassmorphism // High Clarity)
   */
  public static renderMidRouteShieldHTML(meta: {
    type: 'road' | 'rail' | 'boat' | 'air';
    label: string;
    status: string;
    isHighlighted?: boolean;
    isDimmed?: boolean;
  }): string {
    const isRoad = meta.type === 'road';
    const isRail = meta.type === 'rail';
    const isBoat = meta.type === 'boat';

    let color = '#22C55E';
    let icon = '🛣';
    if (isRoad) {
      color = meta.status.includes('BLOCK') || meta.status.includes('CUT') ? '#EF4444' : '#22C55E';
      icon = '🛣';
    } else if (isRail) {
      color = meta.status.includes('WASH') || meta.status.includes('STOP') ? '#EF4444' : '#F59E0B';
      icon = '🚆';
    } else if (isBoat) {
      color = '#06B6D4';
      icon = '🚤';
    } else {
      color = '#4ADE80';
      icon = '🚁';
    }

    const opacity = meta.isDimmed ? 0.35 : 1.0;
    const pulseClass = meta.isHighlighted ? 'calm-pulse' : '';
    const glow = meta.isHighlighted ? `box-shadow: 0 0 16px ${color}70;` : `box-shadow: 0 0 10px rgba(0,0,0,0.6);`;

    return `
      <div class="frosted-glass-hud ${pulseClass}" style="opacity: ${opacity}; background: rgba(9, 10, 13, 0.88); backdrop-filter: blur(12px); border: 1.5px solid ${color}; color: #F5F5F2; font-family: 'IBM Plex Mono', monospace; font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 4px; display: flex; align-items: center; gap: 6px; white-space: nowrap; ${glow} pointer-events: none; z-index: 45;">
        <span style="font-size: 12px;">${icon}</span>
        <span style="color: #F5F5F2; letter-spacing: 0.04em;">${meta.label}</span>
        <span style="color: ${color}; font-size: 8.5px; border-left: 1px solid rgba(255,255,255,0.2); padding-left: 5px;">// ${meta.status}</span>
      </div>
    `;
  }

  /**
   * 20. Single-Ring 42px x 42px Circular Helipad (H) Marker with Clean Non-Overlapping Label Offset Below
   */
  public static renderHelipadMarkerHTML(hlzName: string): string {
    return `
      <div style="position:relative; display:flex; flex-direction:column; align-items:center; pointer-events:auto; cursor:pointer; z-index:48;">
        <!-- ONE single, crisp 42px x 42px circular Helipad badge -->
        <div style="width:42px; height:42px; border-radius:50%; background:#090A0D; border:2.5px solid #22C55E; display:flex; align-items:center; justify-content:center; box-shadow:0 0 10px rgba(34,197,94,0.35);">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M5 4v16M19 4v16M5 12h14" stroke="#22C55E" stroke-width="3" stroke-linecap="round"/>
          </svg>
        </div>
        <!-- Single non-overlapping label offset cleanly below (offset: [0, 28]) -->
        <div class="glass-hud-pill" style="margin-top:6px; background:rgba(9,10,13,0.92); border:1.5px solid #22C55E; color:#22C55E; font-family:'IBM Plex Mono',monospace; font-size:9px; font-weight:800; padding:2px 7px; border-radius:3px; white-space:nowrap; box-shadow:0 0 10px rgba(34,197,94,0.35);">
          <span>Ⓗ ${hlzName.toUpperCase()} HLZ (+340M)</span>
        </div>
      </div>
    `;
  }

  /**
   * 21. Animated 32px NDRF Boat Icon with Directional Waves
   */
  public static renderAnimatedBoatMarkerHTML(isDimmed = false): string {
    const opacity = isDimmed ? 0.35 : 1.0;
    return `
      <div style="opacity:${opacity}; display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:46;">
        <div style="width:34px; height:34px; border-radius:50%; background:#090A0D; border:2px solid #06B6D4; display:flex; align-items:center; justify-content:center; box-shadow:0 0 14px rgba(6,182,212,0.6);">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06B6D4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 13l2.5 4h13l2.5-4H3z" fill="#06B6D4" fill-opacity="0.25" />
            <path d="M10 7v6M10 7l4 2.5-4 2.5" stroke-width="2" />
            <path d="M2 20c2.2 0 3.3-1 5-1s2.8 1 5 1 2.8-1 5-1 2.8 1 5 1" stroke-width="1.8" />
          </svg>
        </div>
      </div>
    `;
  }

  /**
   * 22. Animated 34px Rescue Helicopter Icon with Rotor Motion
   */
  public static renderAnimatedHelicopterMarkerHTML(isDimmed = false): string {
    const opacity = isDimmed ? 0.35 : 1.0;
    return `
      <div style="opacity:${opacity}; display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:47;">
        <div style="width:36px; height:36px; border-radius:50%; background:#090A0D; border:2px solid #4ADE80; display:flex; align-items:center; justify-content:center; box-shadow:0 0 16px rgba(74,222,128,0.65);" class="calm-pulse">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="4" y1="5" x2="21" y2="5" stroke-width="2.2" />
            <line x1="12" y1="5" x2="12" y2="7.5" stroke-width="2" />
            <path d="M7 11a4 4 0 0 1 4-4h3a4 4 0 0 1 4 4v1.5a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill="#4ADE80" fill-opacity="0.25" />
            <path d="M15 8.5h2a1.5 1.5 0 0 1 1.5 1.5V11H15z" fill="#4ADE80" fill-opacity="0.4" />
            <line x1="7" y1="11" x2="2" y2="11" stroke-width="2" />
            <line x1="2" y1="8" x2="2" y2="14" stroke-width="2" />
            <line x1="6" y1="18" x2="18" y2="18" stroke-width="2" />
            <line x1="9" y1="14.5" x2="9" y2="18" stroke-width="1.5" />
            <line x1="15" y1="14.5" x2="15" y2="18" stroke-width="1.5" />
          </svg>
        </div>
      </div>
    `;
  }

  /**
   * 23. Airbase Origin Badge
   */
  public static renderAirbaseOriginBadgeHTML(airbaseName: string): string {
    return `
      <div class="glass-hud-pill" style="background:rgba(9,10,13,0.92); border:1.5px solid #4ADE80; color:#4ADE80; font-family:'IBM Plex Mono',monospace; font-size:9.5px; font-weight:800; padding:2px 7px; border-radius:3px; white-space:nowrap; box-shadow:0 0 12px rgba(74,222,128,0.4); pointer-events:none; z-index:45;">
        <span>✈ AIRBASE: ${airbaseName.toUpperCase()}</span>
      </div>
    `;
  }

  /**
   * 24. Animated 32px Relief Train Icon with Warm Amber Glow
   */
  public static renderAnimatedTrainMarkerHTML(isDimmed = false): string {
    const opacity = isDimmed ? 0.35 : 1.0;
    return `
      <div style="opacity:${opacity}; display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:46;">
        <div style="width:34px; height:34px; border-radius:50%; background:#090A0D; border:2px solid #F59E0B; display:flex; align-items:center; justify-content:center; box-shadow:0 0 14px rgba(245,158,11,0.6);" class="calm-pulse">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="3" width="16" height="16" rx="2" fill="#F59E0B" fill-opacity="0.25" />
            <path d="M4 11h16" />
            <path d="M12 3v8" />
            <circle cx="8" cy="15" r="1.5" fill="#F59E0B" />
            <circle cx="16" cy="15" r="1.5" fill="#F59E0B" />
            <path d="M8 19l-2 3" />
            <path d="M16 19l2 3" />
          </svg>
        </div>
      </div>
    `;
  }
}
