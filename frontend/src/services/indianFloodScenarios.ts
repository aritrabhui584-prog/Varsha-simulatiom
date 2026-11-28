/**
 * Verified Indian Flood Datasets for VARSHA:
 * 1. 01 // TEESTA GLOF FLASH FLOOD (North Bengal / Sikkim - Oct 2023)
 * 2. 02 // BRAHMAPUTRA VALLEY FLOODS (Assam / Majuli - July 2024)
 * 3. 03 // KERALA MONSOON & DAM FLOODS (Ernakulam / Periyar - Aug 2018)
 * 4. 04 // KOSHI EMBANKMENT BREACH (North Bihar - Aug 2008)
 */

import { ScenarioId } from '../types';

export interface IndianScenarioDataset {
  id: ScenarioId;
  code: string;
  name: string;
  title: string;
  region: string;
  state: string;
  event_date: string;
  hazard_type: string;
  official_data_summary: string;
  center: [number, number];
  zoom: number;
  focus_cluster_center: [number, number];
  focus_zoom: number;
  epicenter_name: string;
  epicenter_coords: [number, number];
  
  hydrology: {
    river: string;
    h_base_m: number;
    delta_h_max_m: number;
    h_danger_m: number;
    peak_flow_cumecs: number;
    surge_velocity_kmh: number;
  };

  multi_modal_corridors: {
    road: {
      name: string;
      code: string;
      start_hub: string;
      start_coords: [number, number];
      end_coords: [number, number];
      distance_km: number;
      elevation_m: number;
      submersion_depth_m: number;
      coordinates: [number, number][];
    };
    rail: {
      name: string;
      code: string;
      station_name: string;
      bridge_name: string;
      bridge_coords: [number, number];
      start_coords: [number, number];
      end_coords: [number, number];
      distance_km: number;
      elevation_m: number;
      track_damage_m: number;
      coordinates: [number, number][];
    };
    boat: {
      name: string;
      code: string;
      dock_name: string;
      dock_coords: [number, number];
      dropoff_name: string;
      dropoff_coords: [number, number];
      draft_depth_m: number;
      distance_km: number;
      elevation_m: number;
      coordinates: [number, number][];
      status: string;
    };
    air: {
      name: string;
      code: string;
      airbase_name: string;
      airbase_coords: [number, number];
      valley_hlz_name: string;
      valley_hlz_coords: [number, number];
      ridge_hlz_name: string;
      ridge_hlz_coords: [number, number];
      elevation_clearance_m: number;
      distance_km: number;
      elevation_m: number;
      staging_hub: string;
      hlz_name: string;
      coordinates: [number, number][];
      dispatch_path: [number, number][];
      status: string;
    };
  };

  t24_risk_polygon: [number, number][]; // coordinates for T-24h danger perimeter
  top_target_village: {
    name: string;
    pop: number;
    coords: [number, number];
    priority_score: number;
  };

  isolated_villages: string[];
}

export const INDIAN_FLOOD_SCENARIOS: Record<ScenarioId, IndianScenarioDataset> = {
  teesta: {
    id: 'teesta',
    code: '01',
    name: '01 // TEESTA (N. BENGAL)',
    title: 'Teesta GLOF Flash Flood (North Bengal / Sikkim — Oct 2023)',
    region: 'Sevoke – Teesta Bazar – Jalpaiguri',
    state: 'Sikkim & West Bengal',
    event_date: 'October 2023',
    hazard_type: 'Glacial Lake Outburst Flood (GLOF) & Teesta-III Dam Overtopping',
    official_data_summary: 'South Lhonak lake outburst + Teesta III dam breach; +6.1m downstream surge (+19m at Sangkalang); 15 bridges destroyed; NH-10 severed; NJP–Sevoke Rail cut; Bagdogra/Sevoke HLZ activated.',
    center: [26.8832, 88.4735],
    zoom: 10,
    focus_cluster_center: [27.0675, 88.4272],
    focus_zoom: 12,
    epicenter_name: 'Sevoke–Teesta Bazar Gorge Corridor',
    epicenter_coords: [27.0675, 88.4272],

    hydrology: {
      river: 'Teesta River Basin',
      h_base_m: 3.2,
      delta_h_max_m: 6.1,
      h_danger_m: 5.5,
      peak_flow_cumecs: 14200,
      surge_velocity_kmh: 48
    },

    multi_modal_corridors: {
      road: {
        name: 'NH-10 (Sevoke–Teesta Bazar Corridor)',
        code: 'NH-10',
        start_hub: 'Sevoke Army Transit Base',
        start_coords: [26.8832, 88.4735],
        end_coords: [27.0675, 88.4272],
        distance_km: 19.4,
        elevation_m: 180,
        submersion_depth_m: 3.8,
        coordinates: [
          [26.8832, 88.4735], [26.9030, 88.4710], [26.9320, 88.4520], [26.9630, 88.4310], [26.9920, 88.4290], [27.0180, 88.4280], [27.0450, 88.4300], [27.0620, 88.4320], [27.0675, 88.4272]
        ]
      },
      rail: {
        name: 'Northeast Frontier Railway (NJP–Sevoke Line)',
        code: 'NFR-SEVOKE',
        station_name: 'Sevoke Junction (SVQ)',
        bridge_name: 'Coronation Rail Viaduct #12',
        bridge_coords: [26.8824, 88.4758],
        start_coords: [26.7200, 88.4400],
        end_coords: [26.8832, 88.4735],
        distance_km: 22.8,
        elevation_m: 165,
        track_damage_m: 420,
        coordinates: [
          [26.7200, 88.4400], [26.7550, 88.4100], [26.7915, 88.3582], [26.8200, 88.3850], [26.8450, 88.4100], [26.8680, 88.4450], [26.8824, 88.4758], [26.8832, 88.4735]
        ]
      },
      boat: {
        name: 'NDRF 2nd BN Teesta River Rescue IRB Flotilla',
        code: 'NDRF-BOAT-01',
        dock_name: 'Gajoldoba Teesta Barrage Dock',
        dock_coords: [26.7562, 88.5825],
        dropoff_name: 'Teesta Low Basin Drop Point',
        dropoff_coords: [26.7210, 88.6340],
        draft_depth_m: 1.8,
        distance_km: 14.6,
        elevation_m: 115,
        coordinates: [
          [26.7562, 88.5825], [26.7490, 88.5920], [26.7420, 88.6010], [26.7360, 88.6100], [26.7310, 88.6180], [26.7210, 88.6340]
        ],
        status: 'ACTIVE BYPASS'
      },
      air: {
        name: 'IAF Mi-17 V5 High-Altitude Ridge Airlift',
        code: 'IAF-AIRLIFT',
        airbase_name: 'Bagdogra Air Force Station (AFS)',
        airbase_coords: [26.6812, 88.3286],
        valley_hlz_name: 'Sevoke Forward Valley Helipad',
        valley_hlz_coords: [26.8832, 88.4735],
        ridge_hlz_name: 'Peshok Ridge Military HLZ',
        ridge_hlz_coords: [27.0580, 88.4190],
        elevation_clearance_m: 340,
        distance_km: 44.2,
        elevation_m: 1450,
        hlz_name: 'Bagdogra AFS / Peshok Ridge HLZ',
        staging_hub: 'Sevoke Army Transit Base',
        coordinates: [
          [26.6812, 88.3286], [26.7915, 88.3582], [26.8832, 88.4735], [27.0580, 88.4190]
        ],
        dispatch_path: [
          [26.6812, 88.3286], [26.8832, 88.4735], [27.0580, 88.4190], [27.0675, 88.4272]
        ],
        status: 'SAFE ROUTE VERIFIED'
      }
    },

    t24_risk_polygon: [
      [27.1200, 88.3900], [27.1400, 88.4800], [27.0300, 88.5100],
      [26.9800, 88.4400], [27.0200, 88.3800], [27.1200, 88.3900]
    ],

    top_target_village: {
      name: 'TEESTA BAZAR',
      pop: 4200,
      coords: [27.0675, 88.4272],
      priority_score: 98
    },

    isolated_villages: ['Teesta Bazar', 'Melli', 'Tarkhola', 'Gajoldoba', 'Singtam Lower Bazar', 'Chungthang']
  },

  brahmaputra: {
    id: 'brahmaputra',
    code: '02',
    name: '02 // BRAHMAPUTRA (ASSAM)',
    title: 'Brahmaputra Valley Floods (Assam / Majuli — July 2024)',
    region: 'Majuli Island – Nimati Ghat – Jorhat',
    state: 'Assam',
    event_date: 'July 2024',
    hazard_type: 'Embankment Breaches across Braided Alluvial Island Encirclement',
    official_data_summary: '340 villages & 6,393 ha inundated across braided channels; Kamalabari–Nimati Ferry Link cut; Jorhat–Mariani Rail Spur waterlogged; Jorhat Airbase HLZ activated.',
    center: [26.7509, 94.2037],
    zoom: 10,
    focus_cluster_center: [27.0185, 94.2650],
    focus_zoom: 12,
    epicenter_name: 'Nimati Ghat & Jengraimukh Basin',
    epicenter_coords: [27.0185, 94.2650],

    hydrology: {
      river: 'Brahmaputra & Subansiri River Systems',
      h_base_m: 4.1,
      delta_h_max_m: 5.4,
      h_danger_m: 6.8,
      peak_flow_cumecs: 38200,
      surge_velocity_kmh: 24
    },

    multi_modal_corridors: {
      road: {
        name: 'NH-715 & Nimati–Kamalabari Road',
        code: 'NH-715',
        start_hub: 'Jorhat Multimodal Staging Hub',
        start_coords: [26.835, 94.225],
        end_coords: [26.952, 94.155],
        distance_km: 16.2,
        elevation_m: 84,
        submersion_depth_m: 2.6,
        coordinates: [
          [26.835, 94.225], [26.862, 94.242], [26.915, 94.185], [26.952, 94.155]
        ]
      },
      rail: {
        name: 'Jorhat–Mariani Rail Spur',
        code: 'NFR-JORHAT',
        station_name: 'Jorhat Town Station (JTTN)',
        bridge_name: 'Bhogdoi River Railway Bridge #19',
        bridge_coords: [26.835, 94.218],
        start_coords: [26.795, 94.205],
        end_coords: [26.858, 94.235],
        distance_km: 18.5,
        elevation_m: 87,
        track_damage_m: 650,
        coordinates: [
          [26.795, 94.205], [26.835, 94.218], [26.858, 94.235]
        ]
      },
      boat: {
        name: 'NDRF Shallow-Draft Boat Channel (Nimati Ghat → Jengraimukh)',
        code: 'SDRF-BOAT-02',
        dock_name: 'Nimati Ghat Boat Launch',
        dock_coords: [26.860, 94.245],
        dropoff_name: 'Jengraimukh Landing Point',
        dropoff_coords: [27.018, 94.290],
        draft_depth_m: 2.4,
        distance_km: 11.8,
        elevation_m: 82,
        coordinates: [
          [26.860, 94.245], [26.910, 94.220], [26.975, 94.265], [27.018, 94.290]
        ],
        status: 'ACTIVE BYPASS'
      },
      air: {
        name: 'Jorhat AFS → Garmur Satra HLZ (+110m)',
        code: 'IAF-ROWRIAH',
        airbase_name: 'Jorhat Air Force Station (Rowriah)',
        airbase_coords: [26.732, 94.175],
        valley_hlz_name: 'Kamalabari Lowlands Helipad',
        valley_hlz_coords: [26.938, 94.168],
        ridge_hlz_name: 'Garmur Satra Elevated HLZ',
        ridge_hlz_coords: [26.958, 94.168],
        elevation_clearance_m: 110,
        distance_km: 28.5,
        elevation_m: 102,
        hlz_name: 'Jorhat AFS / Garmur Satra HLZ',
        staging_hub: 'Jorhat Multimodal Staging Hub',
        coordinates: [
          [26.732, 94.175], [26.845, 94.172], [26.958, 94.168]
        ],
        dispatch_path: [
          [26.732, 94.175], [26.845, 94.172], [26.958, 94.168]
        ],
        status: 'SAFE ROUTE VERIFIED'
      }
    },

    t24_risk_polygon: [
      [26.9600, 94.2200], [26.9500, 94.3600], [26.8600, 94.3400],
      [26.8500, 94.2300], [26.9600, 94.2200]
    ],

    top_target_village: {
      name: 'JENGRAIMUKH',
      pop: 3400,
      coords: [27.0185, 94.2650],
      priority_score: 96
    },

    isolated_villages: ['Jengraimukh', 'Salmora', 'Dakhinpat', 'Kamalabari Riverfront', 'Auniati Satra']
  },

  kerala: {
    id: 'kerala',
    code: '03',
    name: '03 // KERALA (ERNAKULAM)',
    title: 'Kerala Monsoon & Dam Floods (Ernakulam / Periyar — Aug 2018)',
    region: 'Aluva – Paravur – Kochi Airport Corridor',
    state: 'Kerala',
    event_date: 'August 2018',
    hazard_type: 'Dam Shutter Surge, Periyar Backwater Inundation & Landslide Isolation',
    official_data_summary: '414mm 3-day storm + 35 dams opened simultaneously; Periyar crest 14.8m; NH-544 Aluva Bridge submerged; Ernakulam–Thrissur Rail Line halted; INS Garuda Naval Air Station activated.',
    center: [9.9485, 76.2665],
    zoom: 10,
    focus_cluster_center: [10.1456, 76.2285],
    focus_zoom: 12,
    epicenter_name: 'North Paravur & Aluva Basin',
    epicenter_coords: [10.1456, 76.2285],

    hydrology: {
      river: 'Periyar River Basin',
      h_base_m: 2.8,
      delta_h_max_m: 11.2,
      h_danger_m: 12.0,
      peak_flow_cumecs: 8400,
      surge_velocity_kmh: 32
    },

    multi_modal_corridors: {
      road: {
        name: 'NH-544 & Aluva Periyar Bridge Corridor',
        code: 'NH-544',
        start_hub: 'Kochi Naval Staging Command',
        start_coords: [10.055, 76.342],
        end_coords: [10.175, 76.362],
        distance_km: 14.8,
        elevation_m: 12,
        submersion_depth_m: 3.2,
        coordinates: [
          [10.055, 76.342], [10.108, 76.348], [10.148, 76.355], [10.175, 76.362]
        ]
      },
      rail: {
        name: 'Ernakulam–Aluva–Thrissur Mainline',
        code: 'SR-ALUVA',
        station_name: 'Aluva Railway Station (AWY)',
        bridge_name: 'Periyar Old Railway Arch Bridge #24',
        bridge_coords: [10.106, 76.341],
        start_coords: [10.052, 76.332],
        end_coords: [10.178, 76.356],
        distance_km: 21.2,
        elevation_m: 9,
        track_damage_m: 890,
        coordinates: [
          [10.052, 76.332], [10.106, 76.341], [10.152, 76.349], [10.178, 76.356]
        ]
      },
      boat: {
        name: 'Naval Gemini & Fishermen Fleet (Munambam → North Paravur)',
        code: 'NAVY-BOAT-03',
        dock_name: 'Munambam Boat Staging Jetty',
        dock_coords: [10.175, 76.178],
        dropoff_name: 'North Paravur Evacuation Point',
        dropoff_coords: [10.132, 76.252],
        draft_depth_m: 2.1,
        distance_km: 9.4,
        elevation_m: 6,
        coordinates: [
          [10.175, 76.178], [10.158, 76.205], [10.145, 76.228], [10.132, 76.252]
        ],
        status: 'ACTIVE BYPASS'
      },
      air: {
        name: 'INS Garuda Naval Airlift → UC College Ridge HLZ',
        code: 'NAVY-AIRLIFT',
        airbase_name: 'INS Garuda Naval Air Station (Kochi)',
        airbase_coords: [9.945, 76.272],
        valley_hlz_name: 'Aluva Manappuram Ground Helipad',
        valley_hlz_coords: [10.108, 76.348],
        ridge_hlz_name: 'UC College Ridge HLZ',
        ridge_hlz_coords: [10.126, 76.334],
        elevation_clearance_m: 210,
        distance_km: 18.2,
        elevation_m: 48,
        hlz_name: 'INS Garuda / UC College Ridge HLZ',
        staging_hub: 'Kochi Naval Staging Command',
        coordinates: [
          [9.945, 76.272], [10.045, 76.305], [10.126, 76.334]
        ],
        dispatch_path: [
          [9.945, 76.272], [10.045, 76.305], [10.126, 76.334]
        ],
        status: 'SAFE ROUTE VERIFIED'
      }
    },

    t24_risk_polygon: [
      [10.1400, 76.2700], [10.1500, 76.3800], [10.0600, 76.3600],
      [10.0400, 76.2600], [10.1400, 76.2700]
    ],

    top_target_village: {
      name: 'NORTH PARAVUR',
      pop: 6200,
      coords: [10.1456, 76.2285],
      priority_score: 97
    },

    isolated_villages: ['North Paravur', 'Chengamanad', 'Kalady Temple Basin', 'Eloor Industrial Island', 'Aluva Manappuram']
  },

  koshi: {
    id: 'koshi',
    code: '04',
    name: '04 // KOSHI (N. BIHAR)',
    title: 'Koshi Embankment Breach (North Bihar — Aug 2008)',
    region: 'Kusaha – Supaul – Saharsa – Madhepura',
    state: 'Bihar',
    event_date: 'August 2008',
    hazard_type: 'Catastrophic Afflux Bund Avulsion & Sheet Flood',
    official_data_summary: 'Eastern Koshi afflux bund breach (129,800 cusecs / 3,675 m³/s), river avulsion 120 km eastward; NH-57 breached; Saharsa–Forbesganj Rail washed out; Purnia Airbase HLZ activated.',
    center: [25.7595, 87.4125],
    zoom: 10,
    focus_cluster_center: [26.3120, 86.9450],
    focus_zoom: 12,
    epicenter_name: 'Kusaha Breach Zone & Pratapganj Fan',
    epicenter_coords: [26.3120, 86.9450],

    hydrology: {
      river: 'Koshi River (The Sorrow of Bihar)',
      h_base_m: 3.5,
      delta_h_max_m: 5.8,
      h_danger_m: 7.2,
      peak_flow_cumecs: 18900,
      surge_velocity_kmh: 22
    },

    multi_modal_corridors: {
      road: {
        name: 'NH-57 East-West Corridor (Simrahi–Bhaptiahi)',
        code: 'NH-57',
        start_hub: 'Purnia Emergency Staging Hub',
        start_coords: [26.395, 86.825],
        end_coords: [26.498, 86.995],
        distance_km: 52.4,
        elevation_m: 49,
        submersion_depth_m: 3.4,
        coordinates: [
          [26.395, 86.825], [26.425, 86.875], [26.462, 86.935], [26.498, 86.995]
        ]
      },
      rail: {
        name: 'Saharsa–Supaul–Forbesganj Rail Line',
        code: 'ECR-SAHARSA',
        station_name: 'Raghopur Railway Station (RGPR)',
        bridge_name: 'Koshi River Railway Viaduct #48',
        bridge_coords: [26.482, 86.948],
        start_coords: [26.385, 86.845],
        end_coords: [26.528, 87.005],
        distance_km: 48.6,
        elevation_m: 46,
        track_damage_m: 1450,
        coordinates: [
          [26.385, 86.845], [26.435, 86.895], [26.482, 86.948], [26.528, 87.005]
        ]
      },
      boat: {
        name: 'NDRF Boat Column (Birpur Canal → Pratapganj Avulsion Zone)',
        code: 'NDRF-BOAT-04',
        dock_name: 'Birpur Canal Boat Launch',
        dock_coords: [26.535, 87.018],
        dropoff_name: 'Pratapganj Avulsion Zone',
        dropoff_coords: [26.445, 86.905],
        draft_depth_m: 1.9,
        distance_km: 16.8,
        elevation_m: 52,
        coordinates: [
          [26.535, 87.018], [26.505, 86.982], [26.475, 86.942], [26.445, 86.905]
        ],
        status: 'ACTIVE BYPASS'
      },
      air: {
        name: 'Purnia IAF Airlift → Birpur High Afflux Bund HLZ',
        code: 'IAF-PURNIA',
        airbase_name: 'Purnia Air Force Station (AFS)',
        airbase_coords: [25.760, 87.410],
        valley_hlz_name: 'Pratapganj Lowlands Helipad',
        valley_hlz_coords: [26.475, 86.935],
        ridge_hlz_name: 'Birpur High Afflux Bund HLZ',
        ridge_hlz_coords: [26.522, 87.015],
        elevation_clearance_m: 260,
        distance_km: 68.0,
        elevation_m: 62,
        hlz_name: 'Purnia AFS / Birpur High Afflux Bund HLZ',
        staging_hub: 'Purnia Emergency Staging Hub',
        coordinates: [
          [25.760, 87.410], [26.180, 87.185], [26.522, 87.015]
        ],
        dispatch_path: [
          [25.760, 87.410], [26.180, 87.185], [26.522, 87.015]
        ],
        status: 'SAFE ROUTE VERIFIED'
      }
    },

    t24_risk_polygon: [
      [26.5500, 86.9500], [26.5200, 87.0700], [26.3200, 87.0600],
      [26.2500, 86.8800], [26.5500, 86.9500]
    ],

    top_target_village: {
      name: 'KUSAHA / PRATAPGANJ',
      pop: 5900,
      coords: [26.3120, 86.9450],
      priority_score: 98
    },

    isolated_villages: ['Kusaha', 'Pratapganj', 'Triveniganj', 'Murliganj', 'Basantpur Lowlands', 'Birpur Barrage Sector']
  }
};

/**
 * Pre-warm Tile Cache on Scenario Select:
 * Silently pre-loads tiles around the epicenter at zoom levels 10, 14, 15, and 16
 * so zoom animations render immediately with zero grey tiles and crystal clarity.
 */
export function preloadScenarioTiles(coords: [number, number], zooms: number[] = [10, 14, 15, 16]) {
  try {
    if (typeof window === 'undefined') return;
    const [lat, lon] = coords;
    const latRad = (lat * Math.PI) / 180;
    
    zooms.forEach(z => {
      const n = Math.pow(2, z);
      const centerX = Math.floor(((lon + 180) / 360) * n);
      const centerY = Math.floor(
        ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
      );

      // Preload 3x3 neighborhood around epicenter
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const x = centerX + dx;
          const y = centerY + dy;
          if (x >= 0 && x < n && y >= 0 && y < n) {
            // 1. Google Maps Hybrid Satellite (lyrs=y)
            const imgGoogle = new Image();
            imgGoogle.src = `https://mt0.google.com/vt/lyrs=y&hl=en&x=${x}&y=${y}&z=${z}`;

            // 2. Google Maps Pure Satellite (lyrs=s)
            const imgGoogleSat = new Image();
            imgGoogleSat.src = `https://mt0.google.com/vt/lyrs=s&hl=en&x=${x}&y=${y}&z=${z}`;
          }
        }
      }
    });
  } catch (err) {
    console.debug('Tile cache prewarm handled:', err);
  }
}

