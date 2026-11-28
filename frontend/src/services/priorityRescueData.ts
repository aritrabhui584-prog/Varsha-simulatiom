/**
 * priorityRescueData.ts
 * Ranked Priority Rescue Queue for VARSHA (NDMA · NDRF Tactical Satellite Grid).
 * Evaluates settlements by composite triage score:
 * P_score = 0.40 * FloodDepth + 0.35 * RoadIsolation + 0.25 * SilentDistressBlackout
 */

export interface PriorityRescueItem {
  rank: 1 | 2 | 3 | 4;
  name: string;
  score: number; // 0 - 100
  coords: [number, number]; // [lat, lng]
  statusTag: string;
  impactDetail: string;
  assignedMode: string;
  modeCategory: 'AIRWAYS' | 'WATERWAYS' | 'HUB';
  callsCount: number;
  viirsDropPct: number;
  surgeDepthM: number;
  isSilentDistress: boolean;
  isSafeHub: boolean;
  triageBreakdown: {
    depthScore: number;      // 0-100
    isolationScore: number;  // 0-100
    blackoutScore: number;   // 0-100
  };
}

export const SCENARIO_PRIORITY_RESCUE_DATA: Record<string, PriorityRescueItem[]> = {
  teesta: [
    {
      rank: 1,
      name: 'TEESTA BAZAR & MELLI GORGE',
      score: 98,
      coords: [27.0675, 88.4272],
      statusTag: 'SILENT DISTRESS (0 CALLS · -92% VIIRS)',
      impactDetail: 'NH-10 & Bridge Severed (+6.1m)',
      assignedMode: 'AIRWAYS (IAF Mi-17V5 → Peshok HLZ)',
      modeCategory: 'AIRWAYS',
      callsCount: 0,
      viirsDropPct: -92,
      surgeDepthM: 6.1,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 99, isolationScore: 98, blackoutScore: 97 }
    },
    {
      rank: 2,
      name: 'SINGTAM LOWER SETTLEMENT',
      score: 91,
      coords: [27.2360, 88.4980],
      statusTag: 'POWER & TOWER BLACKOUT',
      impactDetail: 'Cliff Cut-Off (+5.4m)',
      assignedMode: 'AIRWAYS (Bagdogra Airlift)',
      modeCategory: 'AIRWAYS',
      callsCount: 4,
      viirsDropPct: -86,
      surgeDepthM: 5.4,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 92, isolationScore: 93, blackoutScore: 87 }
    },
    {
      rank: 3,
      name: 'GAJOLDOBA DOWNSTREAM BELT',
      score: 82,
      coords: [26.7540, 88.5830],
      statusTag: 'LOWLAND SHEET FLOOD (+3.8m)',
      impactDetail: 'Approach Road Submerged',
      assignedMode: 'WATERWAYS (NDRF 2nd BN Boats)',
      modeCategory: 'WATERWAYS',
      callsCount: 28,
      viirsDropPct: -68,
      surgeDepthM: 3.8,
      isSilentDistress: false,
      isSafeHub: false,
      triageBreakdown: { depthScore: 84, isolationScore: 86, blackoutScore: 74 }
    },
    {
      rank: 4,
      name: 'KALIMPONG RIDGE PERIMETER',
      score: 44,
      coords: [27.0667, 88.4680],
      statusTag: '142 ACTIVE CALLS · GRID PARTIAL',
      impactDetail: 'Elevated Safe Zone',
      assignedMode: 'STAGING & RECEIVING HUB',
      modeCategory: 'HUB',
      callsCount: 142,
      viirsDropPct: -18,
      surgeDepthM: 0.0,
      isSilentDistress: false,
      isSafeHub: true,
      triageBreakdown: { depthScore: 10, isolationScore: 15, blackoutScore: 20 }
    }
  ],
  sikkim: [
    {
      rank: 1,
      name: 'TEESTA BAZAR & MELLI GORGE',
      score: 98,
      coords: [27.0675, 88.4272],
      statusTag: 'SILENT DISTRESS (0 CALLS · -92% VIIRS)',
      impactDetail: 'NH-10 & Bridge Severed (+6.1m)',
      assignedMode: 'AIRWAYS (IAF Mi-17V5 → Peshok HLZ)',
      modeCategory: 'AIRWAYS',
      callsCount: 0,
      viirsDropPct: -92,
      surgeDepthM: 6.1,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 99, isolationScore: 98, blackoutScore: 97 }
    },
    {
      rank: 2,
      name: 'SINGTAM LOWER SETTLEMENT',
      score: 91,
      coords: [27.2360, 88.4980],
      statusTag: 'POWER & TOWER BLACKOUT',
      impactDetail: 'Cliff Cut-Off (+5.4m)',
      assignedMode: 'AIRWAYS (Bagdogra Airlift)',
      modeCategory: 'AIRWAYS',
      callsCount: 4,
      viirsDropPct: -86,
      surgeDepthM: 5.4,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 92, isolationScore: 93, blackoutScore: 87 }
    },
    {
      rank: 3,
      name: 'GAJOLDOBA DOWNSTREAM BELT',
      score: 82,
      coords: [26.7540, 88.5830],
      statusTag: 'LOWLAND SHEET FLOOD (+3.8m)',
      impactDetail: 'Approach Road Submerged',
      assignedMode: 'WATERWAYS (NDRF 2nd BN Boats)',
      modeCategory: 'WATERWAYS',
      callsCount: 28,
      viirsDropPct: -68,
      surgeDepthM: 3.8,
      isSilentDistress: false,
      isSafeHub: false,
      triageBreakdown: { depthScore: 84, isolationScore: 86, blackoutScore: 74 }
    },
    {
      rank: 4,
      name: 'KALIMPONG RIDGE PERIMETER',
      score: 44,
      coords: [27.0667, 88.4680],
      statusTag: '142 ACTIVE CALLS · GRID PARTIAL',
      impactDetail: 'Elevated Safe Zone',
      assignedMode: 'STAGING & RECEIVING HUB',
      modeCategory: 'HUB',
      callsCount: 142,
      viirsDropPct: -18,
      surgeDepthM: 0.0,
      isSilentDistress: false,
      isSafeHub: true,
      triageBreakdown: { depthScore: 10, isolationScore: 15, blackoutScore: 20 }
    }
  ],
  brahmaputra: [
    {
      rank: 1,
      name: 'SALMORA & JENGRAIMUKH ISLANDS',
      score: 97,
      coords: [27.0185, 94.2650],
      statusTag: 'SILENT DISTRESS (0 CALLS · -89% VIIRS)',
      impactDetail: '340+ Villages Cut Off (+4.2m)',
      assignedMode: 'WATERWAYS (NDRF Shallow-Draft Boats)',
      modeCategory: 'WATERWAYS',
      callsCount: 0,
      viirsDropPct: -89,
      surgeDepthM: 4.2,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 97, isolationScore: 98, blackoutScore: 95 }
    },
    {
      rank: 2,
      name: 'NIMATI–KAMALABARI FERRY SECTOR',
      score: 89,
      coords: [26.9600, 94.2200],
      statusTag: 'APPROACH ROAD SUBMERGED',
      impactDetail: 'Swift Current (+3.9m)',
      assignedMode: 'WATERWAYS (SDRF Boat Armada)',
      modeCategory: 'WATERWAYS',
      callsCount: 12,
      viirsDropPct: -82,
      surgeDepthM: 3.9,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 90, isolationScore: 91, blackoutScore: 84 }
    },
    {
      rank: 3,
      name: 'GARMUR SATRA LOWLAND',
      score: 79,
      coords: [26.9850, 94.2000],
      statusTag: 'EMBANKMENT BREACH (+3.4m)',
      impactDetail: 'Medical Evac Required',
      assignedMode: 'AIRWAYS (Jorhat AFS → Garmur HLZ)',
      modeCategory: 'AIRWAYS',
      callsCount: 36,
      viirsDropPct: -64,
      surgeDepthM: 3.4,
      isSilentDistress: false,
      isSafeHub: false,
      triageBreakdown: { depthScore: 81, isolationScore: 83, blackoutScore: 71 }
    },
    {
      rank: 4,
      name: 'JORHAT SOUTH RAILHEAD',
      score: 39,
      coords: [26.7509, 94.2037],
      statusTag: '168 ACTIVE CALLS · GRID LIT',
      impactDetail: 'Dry High Ground',
      assignedMode: 'STAGING & RECEIVING HUB',
      modeCategory: 'HUB',
      callsCount: 168,
      viirsDropPct: -12,
      surgeDepthM: 0.0,
      isSilentDistress: false,
      isSafeHub: true,
      triageBreakdown: { depthScore: 8, isolationScore: 12, blackoutScore: 16 }
    }
  ],
  assam: [
    {
      rank: 1,
      name: 'SALMORA & JENGRAIMUKH ISLANDS',
      score: 97,
      coords: [27.0185, 94.2650],
      statusTag: 'SILENT DISTRESS (0 CALLS · -89% VIIRS)',
      impactDetail: '340+ Villages Cut Off (+4.2m)',
      assignedMode: 'WATERWAYS (NDRF Shallow-Draft Boats)',
      modeCategory: 'WATERWAYS',
      callsCount: 0,
      viirsDropPct: -89,
      surgeDepthM: 4.2,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 97, isolationScore: 98, blackoutScore: 95 }
    },
    {
      rank: 2,
      name: 'NIMATI–KAMALABARI FERRY SECTOR',
      score: 89,
      coords: [26.9600, 94.2200],
      statusTag: 'APPROACH ROAD SUBMERGED',
      impactDetail: 'Swift Current (+3.9m)',
      assignedMode: 'WATERWAYS (SDRF Boat Armada)',
      modeCategory: 'WATERWAYS',
      callsCount: 12,
      viirsDropPct: -82,
      surgeDepthM: 3.9,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 90, isolationScore: 91, blackoutScore: 84 }
    },
    {
      rank: 3,
      name: 'GARMUR SATRA LOWLAND',
      score: 79,
      coords: [26.9850, 94.2000],
      statusTag: 'EMBANKMENT BREACH (+3.4m)',
      impactDetail: 'Medical Evac Required',
      assignedMode: 'AIRWAYS (Jorhat AFS → Garmur HLZ)',
      modeCategory: 'AIRWAYS',
      callsCount: 36,
      viirsDropPct: -64,
      surgeDepthM: 3.4,
      isSilentDistress: false,
      isSafeHub: false,
      triageBreakdown: { depthScore: 81, isolationScore: 83, blackoutScore: 71 }
    },
    {
      rank: 4,
      name: 'JORHAT SOUTH RAILHEAD',
      score: 39,
      coords: [26.7509, 94.2037],
      statusTag: '168 ACTIVE CALLS · GRID LIT',
      impactDetail: 'Dry High Ground',
      assignedMode: 'STAGING & RECEIVING HUB',
      modeCategory: 'HUB',
      callsCount: 168,
      viirsDropPct: -12,
      surgeDepthM: 0.0,
      isSilentDistress: false,
      isSafeHub: true,
      triageBreakdown: { depthScore: 8, isolationScore: 12, blackoutScore: 16 }
    }
  ],
  periyar: [
    {
      rank: 1,
      name: 'NORTH PARAVUR & CHENDAMANGALAM',
      score: 96,
      coords: [10.1456, 76.2285],
      statusTag: 'SILENT DISTRESS (0 CALLS · -91% VIIRS)',
      impactDetail: '35-Dam Surge (+5.4m)',
      assignedMode: 'WATERWAYS (Naval Gemini & Fishermen Boats)',
      modeCategory: 'WATERWAYS',
      callsCount: 0,
      viirsDropPct: -91,
      surgeDepthM: 5.4,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 98, isolationScore: 96, blackoutScore: 94 }
    },
    {
      rank: 2,
      name: 'ALUVA PERIYAR RIVERFRONT',
      score: 90,
      coords: [10.1076, 76.3516],
      statusTag: 'NH-544 BRIDGE SUBMERGED',
      impactDetail: 'High Urban Density (+4.9m)',
      assignedMode: 'AIRWAYS (INS Garuda → UC College HLZ)',
      modeCategory: 'AIRWAYS',
      callsCount: 18,
      viirsDropPct: -84,
      surgeDepthM: 4.9,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 91, isolationScore: 93, blackoutScore: 85 }
    },
    {
      rank: 3,
      name: 'ELANTHIKKARA ISLAND CLUSTER',
      score: 83,
      coords: [10.1800, 76.2100],
      statusTag: 'BACKWATER ENCIRCLEMENT (+4.3m)',
      impactDetail: 'Road Access Zero',
      assignedMode: 'WATERWAYS (Munambam Boat Column)',
      modeCategory: 'WATERWAYS',
      callsCount: 22,
      viirsDropPct: -72,
      surgeDepthM: 4.3,
      isSilentDistress: false,
      isSafeHub: false,
      triageBreakdown: { depthScore: 85, isolationScore: 87, blackoutScore: 75 }
    },
    {
      rank: 4,
      name: 'KALAMASSERY RIDGE CAMPUS',
      score: 41,
      coords: [10.0540, 76.3190],
      statusTag: '195 ACTIVE CALLS · GRID ACTIVE',
      impactDetail: 'Elevated Safe Ground',
      assignedMode: 'STAGING & RECEIVING HUB',
      modeCategory: 'HUB',
      callsCount: 195,
      viirsDropPct: -14,
      surgeDepthM: 0.0,
      isSilentDistress: false,
      isSafeHub: true,
      triageBreakdown: { depthScore: 9, isolationScore: 11, blackoutScore: 18 }
    }
  ],
  kerala: [
    {
      rank: 1,
      name: 'NORTH PARAVUR & CHENDAMANGALAM',
      score: 96,
      coords: [10.1456, 76.2285],
      statusTag: 'SILENT DISTRESS (0 CALLS · -91% VIIRS)',
      impactDetail: '35-Dam Surge (+5.4m)',
      assignedMode: 'WATERWAYS (Naval Gemini & Fishermen Boats)',
      modeCategory: 'WATERWAYS',
      callsCount: 0,
      viirsDropPct: -91,
      surgeDepthM: 5.4,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 98, isolationScore: 96, blackoutScore: 94 }
    },
    {
      rank: 2,
      name: 'ALUVA PERIYAR RIVERFRONT',
      score: 90,
      coords: [10.1076, 76.3516],
      statusTag: 'NH-544 BRIDGE SUBMERGED',
      impactDetail: 'High Urban Density (+4.9m)',
      assignedMode: 'AIRWAYS (INS Garuda → UC College HLZ)',
      modeCategory: 'AIRWAYS',
      callsCount: 18,
      viirsDropPct: -84,
      surgeDepthM: 4.9,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 91, isolationScore: 93, blackoutScore: 85 }
    },
    {
      rank: 3,
      name: 'ELANTHIKKARA ISLAND CLUSTER',
      score: 83,
      coords: [10.1800, 76.2100],
      statusTag: 'BACKWATER ENCIRCLEMENT (+4.3m)',
      impactDetail: 'Road Access Zero',
      assignedMode: 'WATERWAYS (Munambam Boat Column)',
      modeCategory: 'WATERWAYS',
      callsCount: 22,
      viirsDropPct: -72,
      surgeDepthM: 4.3,
      isSilentDistress: false,
      isSafeHub: false,
      triageBreakdown: { depthScore: 85, isolationScore: 87, blackoutScore: 75 }
    },
    {
      rank: 4,
      name: 'KALAMASSERY RIDGE CAMPUS',
      score: 41,
      coords: [10.0540, 76.3190],
      statusTag: '195 ACTIVE CALLS · GRID ACTIVE',
      impactDetail: 'Elevated Safe Ground',
      assignedMode: 'STAGING & RECEIVING HUB',
      modeCategory: 'HUB',
      callsCount: 195,
      viirsDropPct: -14,
      surgeDepthM: 0.0,
      isSilentDistress: false,
      isSafeHub: true,
      triageBreakdown: { depthScore: 9, isolationScore: 11, blackoutScore: 18 }
    }
  ],
  koshi: [
    {
      rank: 1,
      name: 'KUSAHA & PRATAPGANJ AVULSION ZONE',
      score: 99,
      coords: [26.3120, 86.9450],
      statusTag: 'SILENT DISTRESS (0 CALLS · -94% VIIRS)',
      impactDetail: '129,800 Cusecs Breach (+4.8m)',
      assignedMode: 'WATERWAYS (NDRF Boat Column via Birpur)',
      modeCategory: 'WATERWAYS',
      callsCount: 0,
      viirsDropPct: -94,
      surgeDepthM: 4.8,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 100, isolationScore: 99, blackoutScore: 98 }
    },
    {
      rank: 2,
      name: 'SIMRAHI–BHAPTIAHI NH-57 CORRIDOR',
      score: 92,
      coords: [26.2540, 86.8850],
      statusTag: 'NH-57 & RAIL EMBANKMENT WASHED OUT',
      impactDetail: 'Sheet Flood (+4.3m)',
      assignedMode: 'AIRWAYS (Purnia IAF → Birpur Bund HLZ)',
      modeCategory: 'AIRWAYS',
      callsCount: 14,
      viirsDropPct: -88,
      surgeDepthM: 4.3,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 93, isolationScore: 94, blackoutScore: 88 }
    },
    {
      rank: 3,
      name: 'CHHATAPUR RURAL POCKET',
      score: 84,
      coords: [26.2200, 87.0150],
      statusTag: 'TOWER BLACKOUT (+3.7m)',
      impactDetail: 'Stranded Agrarian Cluster',
      assignedMode: 'WATERWAYS (Motorized Boat Flotilla)',
      modeCategory: 'WATERWAYS',
      callsCount: 31,
      viirsDropPct: -76,
      surgeDepthM: 3.7,
      isSilentDistress: false,
      isSafeHub: false,
      triageBreakdown: { depthScore: 86, isolationScore: 88, blackoutScore: 76 }
    },
    {
      rank: 4,
      name: 'BIRPUR HIGH AFFLUX EMBANKMENT',
      score: 42,
      coords: [26.5210, 87.0120],
      statusTag: '154 ACTIVE CALLS · GRID LIT',
      impactDetail: 'Elevated Safe Bund',
      assignedMode: 'STAGING & RECEIVING HUB',
      modeCategory: 'HUB',
      callsCount: 154,
      viirsDropPct: -16,
      surgeDepthM: 0.0,
      isSilentDistress: false,
      isSafeHub: true,
      triageBreakdown: { depthScore: 10, isolationScore: 12, blackoutScore: 18 }
    }
  ],
  bihar: [
    {
      rank: 1,
      name: 'KUSAHA & PRATAPGANJ AVULSION ZONE',
      score: 99,
      coords: [26.3120, 86.9450],
      statusTag: 'SILENT DISTRESS (0 CALLS · -94% VIIRS)',
      impactDetail: '129,800 Cusecs Breach (+4.8m)',
      assignedMode: 'WATERWAYS (NDRF Boat Column via Birpur)',
      modeCategory: 'WATERWAYS',
      callsCount: 0,
      viirsDropPct: -94,
      surgeDepthM: 4.8,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 100, isolationScore: 99, blackoutScore: 98 }
    },
    {
      rank: 2,
      name: 'SIMRAHI–BHAPTIAHI NH-57 CORRIDOR',
      score: 92,
      coords: [26.2540, 86.8850],
      statusTag: 'NH-57 & RAIL EMBANKMENT WASHED OUT',
      impactDetail: 'Sheet Flood (+4.3m)',
      assignedMode: 'AIRWAYS (Purnia IAF → Birpur Bund HLZ)',
      modeCategory: 'AIRWAYS',
      callsCount: 14,
      viirsDropPct: -88,
      surgeDepthM: 4.3,
      isSilentDistress: true,
      isSafeHub: false,
      triageBreakdown: { depthScore: 93, isolationScore: 94, blackoutScore: 88 }
    },
    {
      rank: 3,
      name: 'CHHATAPUR RURAL POCKET',
      score: 84,
      coords: [26.2200, 87.0150],
      statusTag: 'TOWER BLACKOUT (+3.7m)',
      impactDetail: 'Stranded Agrarian Cluster',
      assignedMode: 'WATERWAYS (Motorized Boat Flotilla)',
      modeCategory: 'WATERWAYS',
      callsCount: 31,
      viirsDropPct: -76,
      surgeDepthM: 3.7,
      isSilentDistress: false,
      isSafeHub: false,
      triageBreakdown: { depthScore: 86, isolationScore: 88, blackoutScore: 76 }
    },
    {
      rank: 4,
      name: 'BIRPUR HIGH AFFLUX EMBANKMENT',
      score: 42,
      coords: [26.5210, 87.0120],
      statusTag: '154 ACTIVE CALLS · GRID LIT',
      impactDetail: 'Elevated Safe Bund',
      assignedMode: 'STAGING & RECEIVING HUB',
      modeCategory: 'HUB',
      callsCount: 154,
      viirsDropPct: -16,
      surgeDepthM: 0.0,
      isSilentDistress: false,
      isSafeHub: true,
      triageBreakdown: { depthScore: 10, isolationScore: 12, blackoutScore: 18 }
    }
  ]
};

export function getPriorityRescueQueue(scenarioId: string): PriorityRescueItem[] {
  const normKey = scenarioId ? scenarioId.toLowerCase() : 'teesta';
  return SCENARIO_PRIORITY_RESCUE_DATA[normKey] || SCENARIO_PRIORITY_RESCUE_DATA.teesta;
}

/**
 * High-visibility tactical reticle marker for Ranked Priority Rescue settlements (z-index: 46)
 */
export function renderPriorityRankMarkerHTML(item: PriorityRescueItem, isActive: boolean): string {
  const color = item.rank <= 2 ? '#EF4444' : item.rank === 3 ? '#F59E0B' : '#22C55E';
  return `
    <div class="priority-target-container" style="position:relative; display:flex; flex-direction:column; align-items:center; pointer-events:none; z-index:${isActive ? 46 : 38};">
      <!-- 44px Concentric Target Reticle with Crosshairs -->
      <div style="position:relative; width:44px; height:44px; border-radius:50%; border:2.5px solid ${color}; display:flex; align-items:center; justify-content:center; box-shadow:0 0 ${isActive ? '22px' : '10px'} ${color}; background:rgba(9,10,13,0.85);">
        <!-- Crosshair ticks -->
        <div style="position:absolute; top:-5px; left:50%; transform:translateX(-50%); width:2px; height:6px; background:${color};"></div>
        <div style="position:absolute; bottom:-5px; left:50%; transform:translateX(-50%); width:2px; height:6px; background:${color};"></div>
        <div style="position:absolute; left:-5px; top:50%; transform:translateY(-50%); height:2px; width:6px; background:${color};"></div>
        <div style="position:absolute; right:-5px; top:50%; transform:translateY(-50%); height:2px; width:6px; background:${color};"></div>

        <!-- Center Rank Badge -->
        <span style="font-family:'IBM Plex Mono',monospace; font-size:11px; font-weight:900; color:${color};">[ #${item.rank} ]</span>

        <!-- Active radar pulse ring -->
        ${isActive ? `<div style="position:absolute; width:58px; height:58px; border-radius:50%; border:1.5px solid ${color}; animation:rf-signal-expand 1.6s ease-out infinite;"></div>` : ''}
      </div>

      <!-- Tactical Callout Badge -->
      <div class="glass-hud-pill" style="margin-top:4px; background:rgba(9,10,13,0.95); border:1.5px solid ${color}; color:#F5F5F2; font-family:'IBM Plex Mono',monospace; padding:2px 7px; border-radius:3px; white-space:nowrap; box-shadow:0 0 12px ${color}; display:flex; flex-direction:column; align-items:center; gap:1px;">
        <span style="font-size:9.5px; font-weight:900; color:${color};">#${item.rank} ${item.name} // ${item.score}/100</span>
        <span style="font-size:8px; font-weight:700; color:${item.isSilentDistress ? '#EF4444' : '#9E9E98'};">${item.statusTag}</span>
      </div>
    </div>
  `;
}

