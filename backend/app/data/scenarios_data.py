"""
Complete multi-scenario geospatial database for VARSHA:
1. Teesta Flash Flood (North Bengal / Sikkim)
2. Brahmaputra Plain Flood (Assam / Majuli)
3. Kerala Dam-Release Flood (Ernakulam / Wayanad)
4. Koshi Embankment Breach (North Bihar)
"""

import json
from pathlib import Path
from typing import Dict, Any, List, Optional

DATA_DIR = Path(__file__).resolve().parent

SCENARIO_METADATA = {
    "teesta": {
        "id": "teesta",
        "name": "Teesta Flash Flood (North Bengal / Sikkim)",
        "subtitle": "Steep valley + bridge washouts + sudden telecom blackout",
        "region": "Sikkim & North Bengal",
        "center": [27.35, 88.55],
        "zoom": 10,
        "river": "Teesta River",
        "hazard_type": "Glacial Lake Outburst Flood (GLOF) & Dam Breach"
    },
    "brahmaputra": {
        "id": "brahmaputra",
        "name": "Brahmaputra Plain Flood (Assam / Majuli)",
        "subtitle": "Braided river island encirclement + embankment breaches",
        "region": "Majuli, Jorhat & Dhemaji, Assam",
        "center": [26.96, 94.22],
        "zoom": 10,
        "river": "Brahmaputra & Subansiri Rivers",
        "hazard_type": "Embankment Breaches & River Island Inundation"
    },
    "kerala": {
        "id": "kerala",
        "name": "Kerala Dam-Release Flood (Ernakulam / Wayanad)",
        "subtitle": "Backwater surge + landslide roadblocks + hub rerouting",
        "region": "Ernakulam Periyar Basin & Wayanad Foothills, Kerala",
        "center": [10.12, 76.38],
        "zoom": 10,
        "river": "Periyar River & Backwater Estuaries",
        "hazard_type": "Hydropower Dam Spillway Release & Flash Inundation"
    },
    "koshi": {
        "id": "koshi",
        "name": "Koshi Embankment Breach (North Bihar)",
        "subtitle": "Wide alluvial plain inundation + massive rural isolation",
        "region": "Supaul, Madhepura & Saharsa, North Bihar",
        "center": [26.15, 86.95],
        "zoom": 10,
        "river": "Koshi River (The Sorrow of Bihar)",
        "hazard_type": "Catastrophic Afflux Bund & Embankment Avulsion"
    }
}

# -------------------------------------------------------------------------
# TEESTA BASELINE EXTENSION (Towers, SAR Polygons, Broken Bridges)
# -------------------------------------------------------------------------
TEESTA_BROKEN_BRIDGES = [
    {"id": "BRG-T-01", "name": "Chungthang Dam Barrage Bridge", "coords": [27.6039, 88.6464], "status": "WASHED OUT", "river": "Teesta-III Dam"},
    {"id": "BRG-T-02", "name": "Indreni Suspension Bridge (Singtam)", "coords": [27.2360, 88.4980], "status": "COLLAPSED", "river": "Teesta River"},
    {"id": "BRG-T-03", "name": "Teesta Bazaar NH-10 Crossing", "coords": [27.0620, 88.4320], "status": "SUBMERGED / CUT", "river": "Teesta Gorge"},
    {"id": "BRG-T-04", "name": "Dikchu Hydel Access Bridge", "coords": [27.4012, 88.5240], "status": "STRUCTURAL FAILURE", "river": "Dikchu River"},
    {"id": "BRG-T-05", "name": "Melli Riverfront Bailey Bridge", "coords": [27.0910, 88.4550], "status": "FOUNDATION ERODED", "river": "Teesta River"}
]

TEESTA_CELL_TOWERS = [
    {"id": "TOW-T-01", "name": "Chungthang Base Tower", "coords": [27.6039, 88.6464], "radius_m": 7000, "status": "OFFLINE", "channel": "4G/5G Microwave Link"},
    {"id": "TOW-T-02", "name": "Lachen Valley Mast", "coords": [27.7167, 88.5500], "radius_m": 8500, "status": "OFFLINE", "channel": "Fiber Trunk Severed"},
    {"id": "TOW-T-03", "name": "Lachung Gorge Tower", "coords": [27.6891, 88.7432], "radius_m": 8000, "status": "OFFLINE", "channel": "Power Line Cut"},
    {"id": "TOW-T-04", "name": "Dikchu Hydel Repeater", "coords": [27.4012, 88.5240], "radius_m": 7500, "status": "OFFLINE", "channel": "Submerged Substation"},
    {"id": "TOW-T-05", "name": "Singtam Hilltop Node", "coords": [27.2360, 88.4980], "radius_m": 6000, "status": "OFFLINE", "channel": "Flooded Base Station"},
    {"id": "TOW-T-06", "name": "Mangan District Headquarters Tower", "coords": [27.5050, 88.5330], "radius_m": 9000, "status": "ACTIVE", "channel": "Emergency Solar Backup"},
    {"id": "TOW-T-07", "name": "Gangtok State Command Tower", "coords": [27.3314, 88.6138], "radius_m": 12000, "status": "ACTIVE", "channel": "Main Grid Connected"},
    {"id": "TOW-T-08", "name": "Sevoke Army Garrison Relay", "coords": [26.8850, 88.4720], "radius_m": 11000, "status": "ACTIVE", "channel": "Military Satellite Uplink"}
]

TEESTA_SAR_POLYGONS = [
    {
        "id": "SAR-T-01",
        "name": "Chungthang Reservoir Overtopping & Surge Corridor",
        "confidence": 98.4,
        "depth_m": 8.5,
        "color": "#06B6D4",
        "coordinates": [
            [27.6250, 88.6250], [27.6180, 88.6490], [27.5950, 88.6520],
            [27.5850, 88.6380], [27.6020, 88.6210], [27.6250, 88.6250]
        ]
    },
    {
        "id": "SAR-T-02",
        "name": "Dikchu - Singtam Inundation Floodway",
        "confidence": 99.1,
        "depth_m": 6.8,
        "color": "#3B82F6",
        "coordinates": [
            [27.4200, 88.5150], [27.4050, 88.5380], [27.3100, 88.5200],
            [27.2250, 88.5120], [27.2200, 88.4850], [27.3200, 88.4950],
            [27.4200, 88.5150]
        ]
    },
    {
        "id": "SAR-T-03",
        "name": "Singtam - Rangpo Industrial Valley Flood Extent",
        "confidence": 97.8,
        "depth_m": 5.4,
        "color": "#06B6D4",
        "coordinates": [
            [27.2450, 88.5100], [27.2280, 88.5250], [27.1650, 88.5450],
            [27.1600, 88.5150], [27.2200, 88.4780], [27.2450, 88.5100]
        ]
    },
    {
        "id": "SAR-T-04",
        "name": "Teesta Bazaar Bottleneck & NH-10 Gorge Inundation",
        "confidence": 99.5,
        "depth_m": 9.2,
        "color": "#2563EB",
        "coordinates": [
            [27.0850, 88.4480], [27.0720, 88.4550], [27.0450, 88.4420],
            [27.0050, 88.4350], [27.0080, 88.4120], [27.0580, 88.4180],
            [27.0850, 88.4480]
        ]
    },
    {
        "id": "SAR-T-05",
        "name": "Domohani / Jalpaiguri Embankment Breach Spread",
        "confidence": 96.2,
        "depth_m": 3.1,
        "color": "#06B6D4",
        "coordinates": [
            [26.6800, 88.7100], [26.6750, 88.7900], [26.5400, 88.8200],
            [26.5300, 88.7200], [26.6100, 88.6900], [26.6800, 88.7100]
        ]
    }
]

# -------------------------------------------------------------------------
# SCENARIO 2: BRAHMAPUTRA PLAIN FLOOD (ASSAM / MAJULI)
# -------------------------------------------------------------------------
BRAHMAPUTRA_RELIEF_CENTERS = [
    {
        "id": "RC-AS-01",
        "name": "Nimati Ghat NDRF Amphibious Staging Base",
        "district": "Jorhat",
        "state": "Assam",
        "latitude": 26.8580,
        "longitude": 94.2480,
        "elevation_m": 89,
        "capacity_persons": 6500,
        "current_occupancy": 3200,
        "medical_team_available": True,
        "emergency_food_days": 12,
        "clean_water_status": "RO Filtration Operational",
        "satellite_comms_active": True,
        "helipad_accessible": True,
        "contact_callsign": "NDRF-BRAHMA-ONE",
        "status": "Operational",
        "is_simulated": True
    },
    {
        "id": "RC-AS-02",
        "name": "Jorhat Police Reserve Logistics Depot",
        "district": "Jorhat",
        "state": "Assam",
        "latitude": 26.7510,
        "longitude": 94.2040,
        "elevation_m": 92,
        "capacity_persons": 9000,
        "current_occupancy": 4100,
        "medical_team_available": True,
        "emergency_food_days": 18,
        "clean_water_status": "Municipal Storage Safe",
        "satellite_comms_active": True,
        "helipad_accessible": True,
        "contact_callsign": "JORHAT-COMMAND",
        "status": "Operational",
        "is_simulated": True
    },
    {
        "id": "RC-AS-03",
        "name": "Garmur Sub-divisional Civil Protection Center",
        "district": "Majuli",
        "state": "Assam",
        "latitude": 26.9940,
        "longitude": 94.2580,
        "elevation_m": 87,
        "capacity_persons": 3500,
        "current_occupancy": 3400,
        "medical_team_available": True,
        "emergency_food_days": 4,
        "clean_water_status": "Chlorine Tablets Only",
        "satellite_comms_active": False,
        "helipad_accessible": False,
        "contact_callsign": "MAJULI-GARMUR-CAMP",
        "status": "Crowded / Critical Supply",
        "is_simulated": True
    },
    {
        "id": "RC-AS-04",
        "name": "Dhemaji District Stadium Shelter",
        "district": "Dhemaji",
        "state": "Assam",
        "latitude": 27.4820,
        "longitude": 94.5810,
        "elevation_m": 95,
        "capacity_persons": 5500,
        "current_occupancy": 1900,
        "medical_team_available": True,
        "emergency_food_days": 10,
        "clean_water_status": "Operational",
        "satellite_comms_active": True,
        "helipad_accessible": True,
        "contact_callsign": "DHEMAJI-SDRF-HQ",
        "status": "Operational",
        "is_simulated": True
    }
]

BRAHMAPUTRA_VILLAGES = [
    {
        "id": "VIL-AS-01",
        "name": "Kamalabari Riverfront",
        "district": "Majuli",
        "state": "Assam",
        "latitude": 26.9380,
        "longitude": 94.1680,
        "population": 4800,
        "elevation_m": 85,
        "baseline_night_light": 58.0,
        "post_flood_night_light": 3.2,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-AS-01",
        "nearest_relief_center_name": "Nimati Ghat NDRF Amphibious Staging Base",
        "distance_to_relief_km": 12.8,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 14,
        "primary_hazard_note": "Kamalabari ferry ghat flooded; ring embankment overtopped by 1.8m surge.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-02",
        "name": "Garmur Satra",
        "district": "Majuli",
        "state": "Assam",
        "latitude": 26.9980,
        "longitude": 94.2620,
        "population": 3900,
        "elevation_m": 87,
        "baseline_night_light": 46.5,
        "post_flood_night_light": 4.1,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-AS-03",
        "nearest_relief_center_name": "Garmur Sub-divisional Civil Protection Center",
        "distance_to_relief_km": 0.8,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 10,
        "primary_hazard_note": "Kherkatia Suti overflow severed arterial connection to southern ghats.",
        "evacuation_urgency": "Emergency Inundation",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-03",
        "name": "Auniati Satra",
        "district": "Majuli",
        "state": "Assam",
        "latitude": 26.9210,
        "longitude": 94.1020,
        "population": 2650,
        "elevation_m": 82,
        "baseline_night_light": 34.0,
        "post_flood_night_light": 1.9,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-AS-01",
        "nearest_relief_center_name": "Nimati Ghat NDRF Amphibious Staging Base",
        "distance_to_relief_km": 16.5,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 16,
        "primary_hazard_note": "Completely encircled by Brahmaputra floodwaters; cultural heritage satra on islanded mound.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-04",
        "name": "Salmora Geo-Dyke Colony",
        "district": "Majuli",
        "state": "Assam",
        "latitude": 26.8920,
        "longitude": 94.2980,
        "population": 3100,
        "elevation_m": 79,
        "baseline_night_light": 32.2,
        "post_flood_night_light": 1.2,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-AS-01",
        "nearest_relief_center_name": "Nimati Ghat NDRF Amphibious Staging Base",
        "distance_to_relief_km": 7.4,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 20,
        "primary_hazard_note": "Severe riverbank erosion; 400m geo-bag embankment washed into main channel.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-05",
        "name": "Jengraimukh Tribal Belt",
        "district": "Majuli",
        "state": "Assam",
        "latitude": 27.0850,
        "longitude": 94.3980,
        "population": 4200,
        "elevation_m": 88,
        "baseline_night_light": 39.0,
        "post_flood_night_light": 2.5,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-AS-03",
        "nearest_relief_center_name": "Garmur Sub-divisional Civil Protection Center",
        "distance_to_relief_km": 17.6,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 18,
        "primary_hazard_note": "Subansiri backflow inundated bridge abutment; Mishing stilt settlements marooned.",
        "evacuation_urgency": "Immediate Airborne",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-06",
        "name": "Bongaon Central",
        "district": "Majuli",
        "state": "Assam",
        "latitude": 27.0250,
        "longitude": 94.3410,
        "population": 2900,
        "elevation_m": 86,
        "baseline_night_light": 29.5,
        "post_flood_night_light": 5.2,
        "flood_exposure": "High",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-AS-03",
        "nearest_relief_center_name": "Garmur Sub-divisional Civil Protection Center",
        "distance_to_relief_km": 9.2,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 12,
        "primary_hazard_note": "Internal spine road inundated under 1.2m water.",
        "evacuation_urgency": "NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-07",
        "name": "Rawanapar Diara",
        "district": "Majuli",
        "state": "Assam",
        "latitude": 26.9540,
        "longitude": 94.2150,
        "population": 1750,
        "elevation_m": 81,
        "baseline_night_light": 22.0,
        "post_flood_night_light": 1.1,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-AS-01",
        "nearest_relief_center_name": "Nimati Ghat NDRF Amphibious Staging Base",
        "distance_to_relief_km": 11.2,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 15,
        "primary_hazard_note": "Lowland sandbars submerged; population evacuated to stilt platforms.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-08",
        "name": "Samaguri Satra",
        "district": "Majuli",
        "state": "Assam",
        "latitude": 26.9740,
        "longitude": 94.3210,
        "population": 2100,
        "elevation_m": 85,
        "baseline_night_light": 31.0,
        "post_flood_night_light": 14.5,
        "flood_exposure": "Moderate",
        "road_connectivity": "Partially Compromised",
        "nearest_relief_center_id": "RC-AS-03",
        "nearest_relief_center_name": "Garmur Sub-divisional Civil Protection Center",
        "distance_to_relief_km": 7.1,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "Mask-crafting center on elevated earthen plinth; road passable for high-clearance tractors.",
        "evacuation_urgency": "Precautionary",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-09",
        "name": "Nimati Ferry Port",
        "district": "Jorhat",
        "state": "Assam",
        "latitude": 26.8580,
        "longitude": 94.2480,
        "population": 3500,
        "elevation_m": 89,
        "baseline_night_light": 62.0,
        "post_flood_night_light": 42.0,
        "flood_exposure": "High",
        "road_connectivity": "Normal Access",
        "nearest_relief_center_id": "RC-AS-01",
        "nearest_relief_center_name": "Nimati Ghat NDRF Amphibious Staging Base",
        "distance_to_relief_km": 0.2,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "Main rescue launch staging; ferry operations suspended across main channel due to turbulent flow.",
        "evacuation_urgency": "Staging Operation",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-10",
        "name": "Jorhat North Periphery",
        "district": "Jorhat",
        "state": "Assam",
        "latitude": 26.7850,
        "longitude": 94.2150,
        "population": 8500,
        "elevation_m": 92,
        "baseline_night_light": 78.5,
        "post_flood_night_light": 72.0,
        "flood_exposure": "Low",
        "road_connectivity": "Normal Access",
        "nearest_relief_center_id": "RC-AS-02",
        "nearest_relief_center_name": "Jorhat Police Reserve Logistics Depot",
        "distance_to_relief_km": 4.1,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "Mainland safe zone housing regional relief depots and hospital infrastructure.",
        "evacuation_urgency": "Nominal",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-11",
        "name": "Dhakuakhana",
        "district": "Lakhimpur",
        "state": "Assam",
        "latitude": 27.2420,
        "longitude": 94.4450,
        "population": 5200,
        "elevation_m": 90,
        "baseline_night_light": 45.0,
        "post_flood_night_light": 32.0,
        "flood_exposure": "Moderate",
        "road_connectivity": "Normal Access",
        "nearest_relief_center_id": "RC-AS-04",
        "nearest_relief_center_name": "Dhemaji District Stadium Shelter",
        "distance_to_relief_km": 28.5,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "Water entering agricultural lowlands; northern state highway operational.",
        "evacuation_urgency": "Advisory",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-12",
        "name": "Sissiborgaon",
        "district": "Dhemaji",
        "state": "Assam",
        "latitude": 27.3820,
        "longitude": 94.6120,
        "population": 3400,
        "elevation_m": 94,
        "baseline_night_light": 36.0,
        "post_flood_night_light": 8.0,
        "flood_exposure": "High",
        "road_connectivity": "Blocked by Landslide",
        "nearest_relief_center_id": "RC-AS-04",
        "nearest_relief_center_name": "Dhemaji District Stadium Shelter",
        "distance_to_relief_km": 11.8,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 9,
        "primary_hazard_note": "Flash torrent from foothills breached culvert on NH-515 bypass.",
        "evacuation_urgency": "4x4 Clearance",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-13",
        "name": "Silapathar Town",
        "district": "Dhemaji",
        "state": "Assam",
        "latitude": 27.5890,
        "longitude": 94.7210,
        "population": 6800,
        "elevation_m": 98,
        "baseline_night_light": 59.0,
        "post_flood_night_light": 54.0,
        "flood_exposure": "Low",
        "road_connectivity": "Normal Access",
        "nearest_relief_center_id": "RC-AS-04",
        "nearest_relief_center_name": "Dhemaji District Stadium Shelter",
        "distance_to_relief_km": 18.2,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "Sub-Himalayan foothill junction safe from inundation; supply staging base.",
        "evacuation_urgency": "Nominal",
        "is_simulated": True
    },
    {
        "id": "VIL-AS-14",
        "name": "Dakhinpat Satra",
        "district": "Majuli",
        "state": "Assam",
        "latitude": 26.9050,
        "longitude": 94.3350,
        "population": 2200,
        "elevation_m": 81,
        "baseline_night_light": 28.0,
        "post_flood_night_light": 2.1,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-AS-01",
        "nearest_relief_center_name": "Nimati Ghat NDRF Amphibious Staging Base",
        "distance_to_relief_km": 10.4,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 18,
        "primary_hazard_note": "Eastern bund breached; deep water surrounding ancient Vaishnavite temple complex.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    }
]

BRAHMAPUTRA_ROADS = [
    {
        "id": "ROAD-AS-01",
        "properties": {
            "road_id": "RD-AS-001",
            "road_name": "Kamalabari - Garmur Arterial Road",
            "highway_code": "Majuli Spine Highway",
            "segment": "Kamalabari to Garmur",
            "status": "Severed / Inundated",
            "damage_level": "Critical",
            "surface_condition": "Embankment collapsed into channel; 3 breaches over 800m",
            "clearance_time_est_days": 14,
            "traffic_status": "Closed to All Traffic",
            "priority_for_restoration": 1,
            "color": "#ef4444",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [94.1680, 26.9380], [94.1920, 26.9550], [94.2250, 26.9780], [94.2620, 26.9980]
            ]
        }
    },
    {
        "id": "ROAD-AS-02",
        "properties": {
            "road_id": "RD-AS-002",
            "road_name": "Salmora Ring Bund Road",
            "highway_code": "Southern Flood Bund Route",
            "segment": "Kamalabari to Salmora",
            "status": "Severed / Inundated",
            "damage_level": "Critical",
            "surface_condition": "Geo-tube dyke breached; river flowing over roadway",
            "clearance_time_est_days": 20,
            "traffic_status": "Closed to All Traffic",
            "priority_for_restoration": 1,
            "color": "#ef4444",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [94.1680, 26.9380], [94.2150, 26.9120], [94.2580, 26.9010], [94.2980, 26.8920]
            ]
        }
    },
    {
        "id": "ROAD-AS-03",
        "properties": {
            "road_id": "RD-AS-003",
            "road_name": "Nimati Ghat Waterway Rescue Corridor",
            "highway_code": "NDRF Amphibious Route",
            "segment": "Nimati Ghat to Kamalabari / Salmora",
            "status": "Rescue Boat / Air Corridor",
            "damage_level": "Operational Riverway",
            "surface_condition": "Navigable by motor inflatable rescue boats (IRBs)",
            "clearance_time_est_days": 0,
            "traffic_status": "Priority Rescue Boats Only",
            "priority_for_restoration": 2,
            "color": "#f59e0b",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [94.2480, 26.8580], [94.2150, 26.8950], [94.1680, 26.9380]
            ]
        }
    },
    {
        "id": "ROAD-AS-04",
        "properties": {
            "road_id": "RD-AS-004",
            "road_name": "Jorhat - Nimati Ghat Highway",
            "highway_code": "SH-32 Extended",
            "segment": "Jorhat Town to Nimati Ghat",
            "status": "Passable / Operational",
            "damage_level": "None",
            "surface_condition": "Clear elevated bitumen highway",
            "clearance_time_est_days": 0,
            "traffic_status": "Open to Emergency Convoys",
            "priority_for_restoration": 5,
            "color": "#10b981",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [94.2040, 26.7510], [94.2150, 26.7850], [94.2320, 26.8220], [94.2480, 26.8580]
            ]
        }
    },
    {
        "id": "ROAD-AS-05",
        "properties": {
            "road_id": "RD-AS-005",
            "road_name": "Garmur - Jengraimukh Northern Link",
            "highway_code": "North Majuli Road",
            "segment": "Garmur to Jengraimukh",
            "status": "Severed / Inundated",
            "damage_level": "Critical",
            "surface_condition": "Kherkatia Suti bridge approach washed out",
            "clearance_time_est_days": 18,
            "traffic_status": "Closed to All Traffic",
            "priority_for_restoration": 2,
            "color": "#ef4444",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [94.2620, 26.9980], [94.3050, 27.0320], [94.3520, 27.0580], [94.3980, 27.0850]
            ]
        }
    },
    {
        "id": "ROAD-AS-06",
        "properties": {
            "road_id": "RD-AS-006",
            "road_name": "Auniati Satra Embankment Trail",
            "highway_code": "West Majuli Trail",
            "segment": "Kamalabari to Auniati",
            "status": "Severed / Inundated",
            "damage_level": "Critical",
            "surface_condition": "Overwashed by flood stream; completely impassable",
            "clearance_time_est_days": 16,
            "traffic_status": "Closed to All Traffic",
            "priority_for_restoration": 2,
            "color": "#ef4444",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [94.1680, 26.9380], [94.1350, 26.9280], [94.1020, 26.9210]
            ]
        }
    },
    {
        "id": "ROAD-AS-07",
        "properties": {
            "road_id": "RD-AS-007",
            "road_name": "Dhemaji - Silapathar Highway",
            "highway_code": "NH-515 Arterial",
            "segment": "Dhemaji to Silapathar",
            "status": "Passable / Operational",
            "damage_level": "None",
            "surface_condition": "Clear national highway corridor",
            "clearance_time_est_days": 0,
            "traffic_status": "Open to All Traffic",
            "priority_for_restoration": 5,
            "color": "#10b981",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [94.5810, 27.4820], [94.6450, 27.5320], [94.7210, 27.5890]
            ]
        }
    }
]

BRAHMAPUTRA_BROKEN_BRIDGES = [
    {"id": "BRG-AS-01", "name": "Salmora Geo-Tube Dykes Breach Point", "coords": [26.8920, 94.2980], "status": "BREACHED / WASHED OUT", "river": "Brahmaputra South Bank"},
    {"id": "BRG-AS-02", "name": "Kherkatia Suti Wooden Bridge", "coords": [27.0320, 94.3050], "status": "SUBMERGED / DESTROYED", "river": "Kherkatia Spillway"},
    {"id": "BRG-AS-03", "name": "Kamalabari Ferry Ghat Ramp", "coords": [26.9380, 94.1680], "status": "UNDERWATER", "river": "Brahmaputra Channel"}
]

BRAHMAPUTRA_CELL_TOWERS = [
    {"id": "TOW-AS-01", "name": "Kamalabari Satra Tower", "coords": [26.9380, 94.1680], "radius_m": 7500, "status": "OFFLINE", "channel": "Grid Power Failure"},
    {"id": "TOW-AS-02", "name": "Salmora Riverbank Mast", "coords": [26.8920, 94.2980], "radius_m": 6000, "status": "OFFLINE", "channel": "Erosion Threat"},
    {"id": "TOW-AS-03", "name": "Jengraimukh Tribal Mast", "coords": [27.0850, 94.3980], "radius_m": 8000, "status": "OFFLINE", "channel": "Repeater Cut"},
    {"id": "TOW-AS-04", "name": "Jorhat Command Telemetry", "coords": [26.7510, 94.2040], "radius_m": 14000, "status": "ACTIVE", "channel": "State Backbone Primary"},
    {"id": "TOW-AS-05", "name": "Dhemaji District Tower", "coords": [27.4820, 94.5810], "radius_m": 12000, "status": "ACTIVE", "channel": "BSNL Optical Ring"}
]

BRAHMAPUTRA_SAR_POLYGONS = [
    {
        "id": "SAR-AS-01",
        "name": "Brahmaputra Braided Inundation Zone (South Bank)",
        "confidence": 99.2,
        "depth_m": 4.5,
        "color": "#06B6D4",
        "coordinates": [
            [26.9450, 94.1400], [26.9150, 94.1800], [26.8850, 94.3200],
            [26.8600, 94.2800], [26.9000, 94.1200], [26.9450, 94.1400]
        ]
    },
    {
        "id": "SAR-AS-02",
        "name": "Salmora - Dakhinpat Embankment Breach Sheet Flood",
        "confidence": 98.7,
        "depth_m": 3.8,
        "color": "#2563EB",
        "coordinates": [
            [26.9200, 94.2700], [26.9100, 94.3600], [26.8800, 94.3400],
            [26.8750, 94.2800], [26.9200, 94.2700]
        ]
    },
    {
        "id": "SAR-AS-03",
        "name": "Kherkatia Suti & North Majuli Inundation Belt",
        "confidence": 97.4,
        "depth_m": 3.2,
        "color": "#06B6D4",
        "coordinates": [
            [27.0500, 94.2400], [27.1000, 94.3800], [27.0700, 94.4200],
            [27.0100, 94.3000], [27.0500, 94.2400]
        ]
    }
]

# -------------------------------------------------------------------------
# SCENARIO 3: KERALA DAM-RELEASE FLOOD (ERNAKULAM / WAYANAD)
# -------------------------------------------------------------------------
KERALA_RELIEF_CENTERS = [
    {
        "id": "RC-KL-01",
        "name": "Kochi Naval Base INS Garuda Air Logistics Command",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 9.9520,
        "longitude": 76.2750,
        "elevation_m": 4,
        "capacity_persons": 12000,
        "current_occupancy": 4500,
        "medical_team_available": True,
        "emergency_food_days": 25,
        "clean_water_status": "Desalination & RO Operational",
        "satellite_comms_active": True,
        "helipad_accessible": True,
        "contact_callsign": "GARUDA-AIR-OPS",
        "status": "Operational",
        "is_simulated": True
    },
    {
        "id": "RC-KL-02",
        "name": "Aluva UC College Regional Emergency Center",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.1140,
        "longitude": 76.3560,
        "elevation_m": 14,
        "capacity_persons": 5000,
        "current_occupancy": 4850,
        "medical_team_available": True,
        "emergency_food_days": 5,
        "clean_water_status": "Tanker Delivery Only",
        "satellite_comms_active": True,
        "helipad_accessible": False,
        "contact_callsign": "ALUVA-TRIAGE-HUB",
        "status": "Crowded / Critical Supply",
        "is_simulated": True
    },
    {
        "id": "RC-KL-03",
        "name": "Angamaly Inland Multimodal Staging Base",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.1980,
        "longitude": 76.3890,
        "elevation_m": 15,
        "capacity_persons": 8000,
        "current_occupancy": 3100,
        "medical_team_available": True,
        "emergency_food_days": 15,
        "clean_water_status": "High Capacity Storage Safe",
        "satellite_comms_active": True,
        "helipad_accessible": True,
        "contact_callsign": "ANGAMALY-LOGISTICS",
        "status": "Operational",
        "is_simulated": True
    },
    {
        "id": "RC-KL-04",
        "name": "Kothamangalam St. George Relief Depot",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.0650,
        "longitude": 76.6280,
        "elevation_m": 28,
        "capacity_persons": 4500,
        "current_occupancy": 1800,
        "medical_team_available": True,
        "emergency_food_days": 12,
        "clean_water_status": "Operational",
        "satellite_comms_active": True,
        "helipad_accessible": True,
        "contact_callsign": "KOTHAMANGALAM-BASE",
        "status": "Operational",
        "is_simulated": True
    }
]

KERALA_VILLAGES = [
    {
        "id": "VIL-KL-01",
        "name": "Aluva Manappuram Temple Precinct",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.1080,
        "longitude": 76.3520,
        "population": 7400,
        "elevation_m": 8,
        "baseline_night_light": 86.4,
        "post_flood_night_light": 6.8,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-KL-02",
        "nearest_relief_center_name": "Aluva UC College Regional Emergency Center",
        "distance_to_relief_km": 1.2,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 7,
        "primary_hazard_note": "Periyar flood discharge 6500 cumecs; Shiva temple and riverbank market submerged under 3.5m water.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-KL-02",
        "name": "North Paravur Lowlands",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.1450,
        "longitude": 76.2280,
        "population": 8600,
        "elevation_m": 5,
        "baseline_night_light": 72.0,
        "post_flood_night_light": 8.5,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-KL-02",
        "nearest_relief_center_name": "Aluva UC College Regional Emergency Center",
        "distance_to_relief_km": 14.6,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 10,
        "primary_hazard_note": "Tidal backwaters choking Periyar outflow; complete submergence of road arteries.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-KL-03",
        "name": "Eloor Industrial Island",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.0780,
        "longitude": 76.2990,
        "population": 6200,
        "elevation_m": 6,
        "baseline_night_light": 78.0,
        "post_flood_night_light": 4.2,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-KL-01",
        "nearest_relief_center_name": "Kochi Naval Base INS Garuda Air Logistics Command",
        "distance_to_relief_km": 14.8,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 8,
        "primary_hazard_note": "Chemical industrial zone cut off by swirling Periyar floodwaters; toxic wash risk.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-KL-04",
        "name": "Kalady Temple Basin",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.1680,
        "longitude": 76.4380,
        "population": 5300,
        "elevation_m": 12,
        "baseline_night_light": 64.0,
        "post_flood_night_light": 11.0,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-KL-03",
        "nearest_relief_center_name": "Angamaly Inland Multimodal Staging Base",
        "distance_to_relief_km": 6.2,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 6,
        "primary_hazard_note": "Sankara bridge approach eroded; paddy wetlands transformed into turbulent lake.",
        "evacuation_urgency": "NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-KL-05",
        "name": "Malayattoor Foothills",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.1920,
        "longitude": 76.4980,
        "population": 3200,
        "elevation_m": 18,
        "baseline_night_light": 41.0,
        "post_flood_night_light": 3.8,
        "flood_exposure": "Critical",
        "road_connectivity": "Blocked by Landslide",
        "nearest_relief_center_id": "RC-KL-03",
        "nearest_relief_center_name": "Angamaly Inland Multimodal Staging Base",
        "distance_to_relief_km": 11.9,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 12,
        "primary_hazard_note": "Flash debris slide off Kurisumudy hills combined with Periyar bank overflow.",
        "evacuation_urgency": "Immediate Airborne",
        "is_simulated": True
    },
    {
        "id": "VIL-KL-06",
        "name": "Neriamangalam Bridge Gate",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.0550,
        "longitude": 76.7820,
        "population": 2900,
        "elevation_m": 42,
        "baseline_night_light": 38.0,
        "post_flood_night_light": 5.4,
        "flood_exposure": "High",
        "road_connectivity": "Blocked by Landslide",
        "nearest_relief_center_id": "RC-KL-04",
        "nearest_relief_center_name": "Kothamangalam St. George Relief Depot",
        "distance_to_relief_km": 16.8,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 9,
        "primary_hazard_note": "Gateway to Munnar hills severed by mudslides along Periyar gorge road.",
        "evacuation_urgency": "4x4 Clearance",
        "is_simulated": True
    },
    {
        "id": "VIL-KL-07",
        "name": "Chooralmala Mountain Settlement",
        "district": "Wayanad",
        "state": "Kerala",
        "latitude": 11.5380,
        "longitude": 76.1750,
        "population": 2800,
        "elevation_m": 920,
        "baseline_night_light": 35.0,
        "post_flood_night_light": 1.2,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-KL-01",
        "nearest_relief_center_name": "Kochi Naval Base INS Garuda Air Logistics Command",
        "distance_to_relief_km": 178.0,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 18,
        "primary_hazard_note": "Catastrophic tea-estate debris avalanche; Bailey bridge swept away in torrent.",
        "evacuation_urgency": "Immediate Airborne",
        "is_simulated": True
    },
    {
        "id": "VIL-KL-08",
        "name": "Angamaly Urban Core",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.1980,
        "longitude": 76.3890,
        "population": 11200,
        "elevation_m": 15,
        "baseline_night_light": 88.0,
        "post_flood_night_light": 81.0,
        "flood_exposure": "Low",
        "road_connectivity": "Normal Access",
        "nearest_relief_center_id": "RC-KL-03",
        "nearest_relief_center_name": "Angamaly Inland Multimodal Staging Base",
        "distance_to_relief_km": 0.3,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "High ground commercial hub acting as main staging depot for national highway convoys.",
        "evacuation_urgency": "Nominal",
        "is_simulated": True
    },
    {
        "id": "VIL-KL-09",
        "name": "Kothamangalam Town",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.0650,
        "longitude": 76.6280,
        "population": 8400,
        "elevation_m": 28,
        "baseline_night_light": 74.0,
        "post_flood_night_light": 69.0,
        "flood_exposure": "Low",
        "road_connectivity": "Normal Access",
        "nearest_relief_center_id": "RC-KL-04",
        "nearest_relief_center_name": "Kothamangalam St. George Relief Depot",
        "distance_to_relief_km": 0.4,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "Sub-highland staging center with fully energized electrical grid and hospital facilities.",
        "evacuation_urgency": "Nominal",
        "is_simulated": True
    },
    {
        "id": "VIL-KL-10",
        "name": "Varapuzha Bridge Belt",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.0820,
        "longitude": 76.2620,
        "population": 5900,
        "elevation_m": 4,
        "baseline_night_light": 68.0,
        "post_flood_night_light": 9.5,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-KL-01",
        "nearest_relief_center_name": "Kochi Naval Base INS Garuda Air Logistics Command",
        "distance_to_relief_km": 14.5,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 6,
        "primary_hazard_note": "Varapuzha backwater surge; vehicular access to NH-66 submerged.",
        "evacuation_urgency": "NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-KL-11",
        "name": "Kalamassery Lowlands",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.0520,
        "longitude": 76.3210,
        "population": 9100,
        "elevation_m": 11,
        "baseline_night_light": 82.0,
        "post_flood_night_light": 56.0,
        "flood_exposure": "Moderate",
        "road_connectivity": "Partially Compromised",
        "nearest_relief_center_id": "RC-KL-02",
        "nearest_relief_center_name": "Aluva UC College Regional Emergency Center",
        "distance_to_relief_km": 7.8,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "Drainage overflow on side roads; main NH-544 highway corridor open.",
        "evacuation_urgency": "4x4 Truck",
        "is_simulated": True
    },
    {
        "id": "VIL-KL-12",
        "name": "Perumbavoor Urban Fringe",
        "district": "Ernakulam",
        "state": "Kerala",
        "latitude": 10.1120,
        "longitude": 76.4780,
        "population": 7800,
        "elevation_m": 16,
        "baseline_night_light": 70.0,
        "post_flood_night_light": 58.0,
        "flood_exposure": "Moderate",
        "road_connectivity": "Normal Access",
        "nearest_relief_center_id": "RC-KL-03",
        "nearest_relief_center_name": "Angamaly Inland Multimodal Staging Base",
        "distance_to_relief_km": 13.5,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "Low-lying timber depot areas flooded, but elevated main town accessible.",
        "evacuation_urgency": "Nominal",
        "is_simulated": True
    }
]

KERALA_ROADS = [
    {
        "id": "ROAD-KL-01",
        "properties": {
            "road_id": "RD-KL-001",
            "road_name": "Aluva - Perumbavoor State Highway",
            "highway_code": "SH-16 Periyar Bank Corridor",
            "segment": "Aluva to Perumbavoor via Manappuram",
            "status": "Severed / Inundated",
            "damage_level": "Critical",
            "surface_condition": "Deep river overflow over 4km stretch; 2.5m standing water",
            "clearance_time_est_days": 7,
            "traffic_status": "Closed to All Traffic",
            "priority_for_restoration": 1,
            "color": "#ef4444",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [76.3520, 10.1080], [76.3980, 10.1150], [76.4420, 10.1120], [76.4780, 10.1120]
            ]
        }
    },
    {
        "id": "ROAD-KL-02",
        "properties": {
            "road_id": "RD-KL-002",
            "road_name": "Aluva - North Paravur Road",
            "highway_code": "Paravur Coastal Arterial",
            "segment": "Aluva to North Paravur",
            "status": "Severed / Inundated",
            "damage_level": "Critical",
            "surface_condition": "Backwater breach over roadbed; 2 bridges inaccessible",
            "clearance_time_est_days": 10,
            "traffic_status": "Closed to All Traffic",
            "priority_for_restoration": 1,
            "color": "#ef4444",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [76.3520, 10.1080], [76.3120, 10.1250], [76.2680, 10.1380], [76.2280, 10.1450]
            ]
        }
    },
    {
        "id": "ROAD-KL-03",
        "properties": {
            "road_id": "RD-KL-003",
            "road_name": "Angamaly - Kalady Highway",
            "highway_code": "Airport Bypass Route",
            "segment": "Angamaly to Kalady",
            "status": "Severed / Inundated",
            "damage_level": "Critical",
            "surface_condition": "Kalady bridge approach submerged",
            "clearance_time_est_days": 6,
            "traffic_status": "Closed to All Traffic",
            "priority_for_restoration": 2,
            "color": "#ef4444",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [76.3890, 10.1980], [76.4150, 10.1820], [76.4380, 10.1680]
            ]
        }
    },
    {
        "id": "ROAD-KL-04",
        "properties": {
            "road_id": "RD-KL-004",
            "road_name": "Kochi - Angamaly National Highway",
            "highway_code": "NH-544 High Elevation Expressway",
            "segment": "Kalamassery to Angamaly",
            "status": "Passable / Operational",
            "damage_level": "None",
            "surface_condition": "Elevated multilane national highway open for military/relief convoys",
            "clearance_time_est_days": 0,
            "traffic_status": "Open to Emergency Convoys",
            "priority_for_restoration": 5,
            "color": "#10b981",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [76.3210, 10.0520], [76.3560, 10.1140], [76.3750, 10.1650], [76.3890, 10.1980]
            ]
        }
    },
    {
        "id": "ROAD-KL-05",
        "properties": {
            "road_id": "RD-KL-005",
            "road_name": "Periyar River Navy Rescue Corridor",
            "highway_code": "Naval IRB Waterway",
            "segment": "Kochi Naval Base to Eloor & Aluva",
            "status": "Rescue Boat / Air Corridor",
            "damage_level": "Operational Waterway",
            "surface_condition": "Navigable by NDRF Gemini dinghies and Indian Navy fast patrol craft",
            "clearance_time_est_days": 0,
            "traffic_status": "Rescue Vessels Only",
            "priority_for_restoration": 1,
            "color": "#f59e0b",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [76.2750, 9.9520], [76.2620, 10.0450], [76.2990, 10.0780], [76.3520, 10.1080]
            ]
        }
    },
    {
        "id": "ROAD-KL-06",
        "properties": {
            "road_id": "RD-KL-006",
            "road_name": "Malayattoor Mountain Link",
            "highway_code": "Forest Reserve Road",
            "segment": "Kalady to Malayattoor",
            "status": "Blocked by Landslide",
            "damage_level": "Heavy",
            "surface_condition": "Multi-site hillside slips; roadbed partially fractured",
            "clearance_time_est_days": 12,
            "traffic_status": "Closed to All Traffic",
            "priority_for_restoration": 2,
            "color": "#ef4444",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [76.4380, 10.1680], [76.4720, 10.1800], [76.4980, 10.1920]
            ]
        }
    }
]

KERALA_BROKEN_BRIDGES = [
    {"id": "BRG-KL-01", "name": "Marthanda Varma Old Bridge (Aluva)", "coords": [76.3520, 10.1080], "status": "SUBMERGED / OVERTOPPED", "river": "Periyar River"},
    {"id": "BRG-KL-02", "name": "Kalady Sringeri Bridge Approach", "coords": [76.4380, 10.1680], "status": "APPROACH ERODED", "river": "Periyar River"},
    {"id": "BRG-KL-03", "name": "Chooralmala Bailey Bridge Site", "coords": [76.1750, 11.5380], "status": "SWEPT AWAY BY AVALANCHE", "river": "Iruvanjippuzha Torrent"}
]

KERALA_CELL_TOWERS = [
    {"id": "TOW-KL-01", "name": "Aluva Manappuram Tower", "coords": [76.3520, 10.1080], "radius_m": 6500, "status": "OFFLINE", "channel": "Flooded Substation"},
    {"id": "TOW-KL-02", "name": "Eloor Industrial Hub Tower", "coords": [76.2990, 10.0780], "radius_m": 7000, "status": "OFFLINE", "channel": "Transformer Short Circuit"},
    {"id": "TOW-KL-03", "name": "Malayattoor Hilltop Repeater", "coords": [76.4980, 10.1920], "radius_m": 8500, "status": "OFFLINE", "channel": "Landslide Cable Break"},
    {"id": "TOW-KL-04", "name": "Angamaly Central Command Mast", "coords": [76.3890, 10.1980], "radius_m": 12000, "status": "ACTIVE", "channel": "Grid Backup Online"},
    {"id": "TOW-KL-05", "name": "INS Garuda Naval Operations Mast", "coords": [76.2750, 9.9520], "radius_m": 15000, "status": "ACTIVE", "channel": "Defense Fiber Trunk"}
]

KERALA_SAR_POLYGONS = [
    {
        "id": "SAR-KL-01",
        "name": "Aluva - Manappuram Periyar River Surge Floor",
        "confidence": 99.4,
        "depth_m": 4.8,
        "color": "#06B6D4",
        "coordinates": [
            [76.3350, 10.0980], [76.3700, 10.1020], [76.3850, 10.1250],
            [76.3450, 10.1320], [76.3200, 10.1150], [76.3350, 10.0980]
        ]
    },
    {
        "id": "SAR-KL-02",
        "name": "Eloor & Varapuzha Backwater Submergence Extent",
        "confidence": 98.6,
        "depth_m": 3.6,
        "color": "#2563EB",
        "coordinates": [
            [76.2400, 10.0650], [76.3150, 10.0680], [76.3120, 10.0950],
            [76.2350, 10.1600], [76.2100, 10.1400], [76.2400, 10.0650]
        ]
    },
    {
        "id": "SAR-KL-03",
        "name": "Kalady Agricultural Basin Inundation",
        "confidence": 97.2,
        "depth_m": 3.1,
        "color": "#06B6D4",
        "coordinates": [
            [76.4150, 10.1500], [76.4650, 10.1580], [76.4550, 10.1850],
            [76.4050, 10.1780], [76.4150, 10.1500]
        ]
    }
]

# -------------------------------------------------------------------------
# SCENARIO 4: KOSHI EMBANKMENT BREACH (NORTH BIHAR)
# -------------------------------------------------------------------------
KOSHI_RELIEF_CENTERS = [
    {
        "id": "RC-BH-01",
        "name": "Supaul ITI Campus Emergency Transit Hub",
        "district": "Supaul",
        "state": "Bihar",
        "latitude": 26.1240,
        "longitude": 86.5980,
        "elevation_m": 52,
        "capacity_persons": 14000,
        "current_occupancy": 6200,
        "medical_team_available": True,
        "emergency_food_days": 20,
        "clean_water_status": "RO Water Purification Units",
        "satellite_comms_active": True,
        "helipad_accessible": True,
        "contact_callsign": "SUPAUL-DISTRICT-HQ",
        "status": "Operational",
        "is_simulated": True
    },
    {
        "id": "RC-BH-02",
        "name": "Saharsa Patel Stadium NDRF Regional Command",
        "district": "Saharsa",
        "state": "Bihar",
        "latitude": 25.8820,
        "longitude": 86.6010,
        "elevation_m": 46,
        "capacity_persons": 18000,
        "current_occupancy": 7900,
        "medical_team_available": True,
        "emergency_food_days": 22,
        "clean_water_status": "Operational",
        "satellite_comms_active": True,
        "helipad_accessible": True,
        "contact_callsign": "NDRF-KOSHI-BATTALION",
        "status": "Operational",
        "is_simulated": True
    },
    {
        "id": "RC-BH-03",
        "name": "Birpur SSB Garrison Transit Camp",
        "district": "Supaul",
        "state": "Bihar",
        "latitude": 26.5210,
        "longitude": 87.0120,
        "elevation_m": 74,
        "capacity_persons": 5000,
        "current_occupancy": 4800,
        "medical_team_available": True,
        "emergency_food_days": 4,
        "clean_water_status": "Limited Tanker Supply",
        "satellite_comms_active": True,
        "helipad_accessible": True,
        "contact_callsign": "BIRPUR-SSB-POST",
        "status": "Crowded / Critical Supply",
        "is_simulated": True
    },
    {
        "id": "RC-BH-04",
        "name": "Madhepura BNMU Administrative Camp",
        "district": "Madhepura",
        "state": "Bihar",
        "latitude": 25.9250,
        "longitude": 86.7920,
        "elevation_m": 48,
        "capacity_persons": 11000,
        "current_occupancy": 4200,
        "medical_team_available": True,
        "emergency_food_days": 16,
        "clean_water_status": "Operational",
        "satellite_comms_active": True,
        "helipad_accessible": True,
        "contact_callsign": "MADHEPURA-RELIEF",
        "status": "Operational",
        "is_simulated": True
    }
]

KOSHI_VILLAGES = [
    {
        "id": "VIL-BH-01",
        "name": "Birpur Barrage Sector",
        "district": "Supaul",
        "state": "Bihar",
        "latitude": 26.5210,
        "longitude": 87.0120,
        "population": 6200,
        "elevation_m": 74,
        "baseline_night_light": 52.0,
        "post_flood_night_light": 2.8,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-BH-03",
        "nearest_relief_center_name": "Birpur SSB Garrison Transit Camp",
        "distance_to_relief_km": 0.5,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 18,
        "primary_hazard_note": "Kusaha afflux bund breach; torrential river discharge carving new avulsion channel.",
        "evacuation_urgency": "Immediate Airborne",
        "is_simulated": True
    },
    {
        "id": "VIL-BH-02",
        "name": "Bhimnagar Old Colony",
        "district": "Supaul",
        "state": "Bihar",
        "latitude": 26.5480,
        "longitude": 86.9820,
        "population": 4100,
        "elevation_m": 76,
        "baseline_night_light": 44.0,
        "post_flood_night_light": 3.1,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-BH-03",
        "nearest_relief_center_name": "Birpur SSB Garrison Transit Camp",
        "distance_to_relief_km": 4.2,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 16,
        "primary_hazard_note": "Directly in front of the embankment breach; 150,000 cusecs sweeping across farmland.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-BH-03",
        "name": "Basantpur Lowlands",
        "district": "Supaul",
        "state": "Bihar",
        "latitude": 26.3980,
        "longitude": 87.0210,
        "population": 5900,
        "elevation_m": 65,
        "baseline_night_light": 48.0,
        "post_flood_night_light": 1.4,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-BH-03",
        "nearest_relief_center_name": "Birpur SSB Garrison Transit Camp",
        "distance_to_relief_km": 13.8,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 21,
        "primary_hazard_note": "Trans-Koshi canal siphon shattered; village encircled by 2.8m deep sheet flood.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-BH-04",
        "name": "Raghopur Canal Colony",
        "district": "Supaul",
        "state": "Bihar",
        "latitude": 26.3120,
        "longitude": 86.9240,
        "population": 7100,
        "elevation_m": 58,
        "baseline_night_light": 56.0,
        "post_flood_night_light": 4.0,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-BH-01",
        "nearest_relief_center_name": "Supaul ITI Campus Emergency Transit Hub",
        "distance_to_relief_km": 38.0,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 19,
        "primary_hazard_note": "NH-106 overtopped at Pipra; eastern alluvial flow severed rail and road lines.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-BH-05",
        "name": "Triveniganj Rural Belt",
        "district": "Supaul",
        "state": "Bihar",
        "latitude": 26.2480,
        "longitude": 86.9850,
        "population": 8400,
        "elevation_m": 54,
        "baseline_night_light": 61.0,
        "post_flood_night_light": 5.2,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-BH-01",
        "nearest_relief_center_name": "Supaul ITI Campus Emergency Transit Hub",
        "distance_to_relief_km": 41.5,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 24,
        "primary_hazard_note": "Vast agricultural plains inundated; hundreds stranded on canal embankments.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-BH-06",
        "name": "Singheshwar Temple Ward",
        "district": "Madhepura",
        "state": "Bihar",
        "latitude": 26.0120,
        "longitude": 86.8150,
        "population": 5600,
        "elevation_m": 49,
        "baseline_night_light": 58.0,
        "post_flood_night_light": 9.2,
        "flood_exposure": "High",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-BH-04",
        "nearest_relief_center_name": "Madhepura BNMU Administrative Camp",
        "distance_to_relief_km": 10.1,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 12,
        "primary_hazard_note": "Inundation expanding southward toward Madhepura town; road cuts across link routes.",
        "evacuation_urgency": "NDRF Boat",
        "is_simulated": True
    },
    {
        "id": "VIL-BH-07",
        "name": "Murliganj Grain Market",
        "district": "Madhepura",
        "state": "Bihar",
        "latitude": 25.9010,
        "longitude": 86.9920,
        "population": 9200,
        "elevation_m": 45,
        "baseline_night_light": 67.0,
        "post_flood_night_light": 14.5,
        "flood_exposure": "High",
        "road_connectivity": "Partially Compromised",
        "nearest_relief_center_id": "RC-BH-04",
        "nearest_relief_center_name": "Madhepura BNMU Administrative Camp",
        "distance_to_relief_km": 20.2,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "River stream expanding east; commercial grain depots flooded but rail bund passable.",
        "evacuation_urgency": "4x4 Truck",
        "is_simulated": True
    },
    {
        "id": "VIL-BH-08",
        "name": "Shankarpur Alluvial Pocket",
        "district": "Madhepura",
        "state": "Bihar",
        "latitude": 26.0820,
        "longitude": 86.8920,
        "population": 4300,
        "elevation_m": 51,
        "baseline_night_light": 39.0,
        "post_flood_night_light": 2.1,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-BH-04",
        "nearest_relief_center_name": "Madhepura BNMU Administrative Camp",
        "distance_to_relief_km": 19.5,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 17,
        "primary_hazard_note": "Isolated between active breach streams; no road access from any direction.",
        "evacuation_urgency": "Immediate Airborne",
        "is_simulated": True
    },
    {
        "id": "VIL-BH-09",
        "name": "Supaul Town Outer Ring",
        "district": "Supaul",
        "state": "Bihar",
        "latitude": 26.1240,
        "longitude": 86.5980,
        "population": 14200,
        "elevation_m": 52,
        "baseline_night_light": 82.0,
        "post_flood_night_light": 76.0,
        "flood_exposure": "Low",
        "road_connectivity": "Normal Access",
        "nearest_relief_center_id": "RC-BH-01",
        "nearest_relief_center_name": "Supaul ITI Campus Emergency Transit Hub",
        "distance_to_relief_km": 0.3,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "Western embankment intact; town safe and serving as primary humanitarian staging center.",
        "evacuation_urgency": "Nominal",
        "is_simulated": True
    },
    {
        "id": "VIL-BH-10",
        "name": "Saharsa North Outskirts",
        "district": "Saharsa",
        "state": "Bihar",
        "latitude": 25.8820,
        "longitude": 86.6010,
        "population": 16800,
        "elevation_m": 46,
        "baseline_night_light": 89.0,
        "post_flood_night_light": 84.0,
        "flood_exposure": "Low",
        "road_connectivity": "Normal Access",
        "nearest_relief_center_id": "RC-BH-02",
        "nearest_relief_center_name": "Saharsa Patel Stadium NDRF Regional Command",
        "distance_to_relief_km": 0.4,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "Southern railhead and military air staging facility with operational grid power.",
        "evacuation_urgency": "Nominal",
        "is_simulated": True
    },
    {
        "id": "VIL-BH-11",
        "name": "Madhepura Sadar",
        "district": "Madhepura",
        "state": "Bihar",
        "latitude": 25.9250,
        "longitude": 86.7920,
        "population": 12400,
        "elevation_m": 48,
        "baseline_night_light": 79.0,
        "post_flood_night_light": 71.0,
        "flood_exposure": "Moderate",
        "road_connectivity": "Normal Access",
        "nearest_relief_center_id": "RC-BH-04",
        "nearest_relief_center_name": "Madhepura BNMU Administrative Camp",
        "distance_to_relief_km": 0.2,
        "is_isolated": False,
        "blackout_detected": False,
        "estimated_isolated_days": 0,
        "primary_hazard_note": "District headquarters on southern flank receiving thousands of displaced civilians.",
        "evacuation_urgency": "Nominal",
        "is_simulated": True
    },
    {
        "id": "VIL-BH-12",
        "name": "Sonbarsa Diara",
        "district": "Saharsa",
        "state": "Bihar",
        "latitude": 25.7510,
        "longitude": 86.7150,
        "population": 3800,
        "elevation_m": 42,
        "baseline_night_light": 34.0,
        "post_flood_night_light": 2.5,
        "flood_exposure": "Critical",
        "road_connectivity": "Severed / Inundated",
        "nearest_relief_center_id": "RC-BH-02",
        "nearest_relief_center_name": "Saharsa Patel Stadium NDRF Regional Command",
        "distance_to_relief_km": 18.2,
        "is_isolated": True,
        "blackout_detected": True,
        "estimated_isolated_days": 15,
        "primary_hazard_note": "Lowland wetlands submerged as avulsion waters converge toward the Ganges confluence.",
        "evacuation_urgency": "Immediate NDRF Boat",
        "is_simulated": True
    }
]

KOSHI_ROADS = [
    {
        "id": "ROAD-BH-01",
        "properties": {
            "road_id": "RD-BH-001",
            "road_name": "Birpur - Bhimnagar Barrage Highway",
            "highway_code": "Indo-Nepal Embankment Highway",
            "segment": "Birpur to Kusaha Breach",
            "status": "Severed / Inundated",
            "damage_level": "Catastrophic",
            "surface_condition": "Embankment sliced open; 1.5km section completely swept away",
            "clearance_time_est_days": 45,
            "traffic_status": "Closed to All Traffic",
            "priority_for_restoration": 1,
            "color": "#ef4444",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [87.0120, 26.5210], [86.9950, 26.5380], [86.9820, 26.5480]
            ]
        }
    },
    {
        "id": "ROAD-BH-02",
        "properties": {
            "road_id": "RD-BH-002",
            "road_name": "Supaul - Pipra - Triveniganj Corridor",
            "highway_code": "NH-106 Eastern Trans-Koshi Route",
            "segment": "Supaul to Triveniganj",
            "status": "Severed / Inundated",
            "damage_level": "Critical",
            "surface_condition": "Deep flood channel sliced through road at Pipra; culverts missing",
            "clearance_time_est_days": 25,
            "traffic_status": "Closed to All Traffic",
            "priority_for_restoration": 1,
            "color": "#ef4444",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [86.5980, 26.1240], [86.7200, 26.1550], [86.8500, 26.2050], [86.9850, 26.2480]
            ]
        }
    },
    {
        "id": "ROAD-BH-03",
        "properties": {
            "road_id": "RD-BH-003",
            "road_name": "Basantpur - Raghopur Canal Dykes Road",
            "highway_code": "Eastern Kosi Canal Bund Road",
            "segment": "Basantpur to Raghopur",
            "status": "Severed / Inundated",
            "damage_level": "Critical",
            "surface_condition": "Submerged under 2.2m water; breach channels crossed",
            "clearance_time_est_days": 30,
            "traffic_status": "Closed to All Traffic",
            "priority_for_restoration": 1,
            "color": "#ef4444",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [87.0210, 26.3980], [86.9750, 26.3550], [86.9240, 26.3120]
            ]
        }
    },
    {
        "id": "ROAD-BH-04",
        "properties": {
            "road_id": "RD-BH-004",
            "road_name": "Supaul - Saharsa Western Embankment Highway",
            "highway_code": "SH-49 Flood Protected Highway",
            "segment": "Supaul to Saharsa",
            "status": "Passable / Operational",
            "damage_level": "None",
            "surface_condition": "Protected behind western afflux bund; fully operational",
            "clearance_time_est_days": 0,
            "traffic_status": "Open to All Emergency Traffic",
            "priority_for_restoration": 5,
            "color": "#10b981",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [86.5980, 26.1240], [86.6020, 26.0450], [86.6010, 25.8820]
            ]
        }
    },
    {
        "id": "ROAD-BH-05",
        "properties": {
            "road_id": "RD-BH-005",
            "road_name": "Saharsa - Madhepura Strategic Corridor",
            "highway_code": "NH-107 South Arterial",
            "segment": "Saharsa to Madhepura",
            "status": "Passable / Operational",
            "damage_level": "None",
            "surface_condition": "High embankment national highway clear",
            "clearance_time_est_days": 0,
            "traffic_status": "Open to All Traffic",
            "priority_for_restoration": 5,
            "color": "#10b981",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [86.6010, 25.8820], [86.6980, 25.9050], [86.7920, 25.9250]
            ]
        }
    },
    {
        "id": "ROAD-BH-06",
        "properties": {
            "road_id": "RD-BH-006",
            "road_name": "Koshi Inundated Floodway Boat Corridor",
            "highway_code": "NDRF Inundation Corridor",
            "segment": "Saharsa to Triveniganj & Basantpur",
            "status": "Rescue Boat / Air Corridor",
            "damage_level": "Operational Waterway",
            "surface_condition": "Navigable across 15km wide sheet flood by heavy diesel NDRF rescue boats",
            "clearance_time_est_days": 0,
            "traffic_status": "Rescue Boats Only",
            "priority_for_restoration": 1,
            "color": "#f59e0b",
            "is_simulated": True
        },
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [86.6010, 25.8820], [86.7500, 26.0500], [86.9240, 26.3120], [87.0210, 26.3980]
            ]
        }
    }
]

KOSHI_BROKEN_BRIDGES = [
    {"id": "BRG-BH-01", "name": "Kusaha 12.8km Afflux Bund Breach Site", "coords": [86.9820, 26.5480], "status": "CATASTROPHIC BREACH", "river": "Koshi Eastern Afflux Bund"},
    {"id": "BRG-BH-02", "name": "Pipra Canal Siphon Breach", "coords": [86.8500, 26.2050], "status": "WASHED OUT", "river": "Pipra Spill Channel"},
    {"id": "BRG-BH-03", "name": "Triveniganj Main Highway Bridge", "coords": [86.9850, 26.2480], "status": "PIER SCOURED / COLLAPSED", "river": "Koshi Flood Plain"}
]

KOSHI_CELL_TOWERS = [
    {"id": "TOW-BH-01", "name": "Birpur SSB Border Tower", "coords": [87.0120, 26.5210], "radius_m": 7500, "status": "OFFLINE", "channel": "Grid Power Outage"},
    {"id": "TOW-BH-02", "name": "Basantpur Rural Hub", "coords": [87.0210, 26.3980], "radius_m": 8000, "status": "OFFLINE", "channel": "Submerged Battery Banks"},
    {"id": "TOW-BH-03", "name": "Raghopur Optical Mast", "coords": [86.9240, 26.3120], "radius_m": 7000, "status": "OFFLINE", "channel": "Trunk Line Severed"},
    {"id": "TOW-BH-04", "name": "Supaul ITI District Tower", "coords": [86.5980, 26.1240], "radius_m": 14000, "status": "ACTIVE", "channel": "BSNL Primary Backbone"},
    {"id": "TOW-BH-05", "name": "Saharsa Central Stadium Mast", "coords": [86.6010, 25.8820], "radius_m": 16000, "status": "ACTIVE", "channel": "Dedicated Military Uplink"}
]

KOSHI_SAR_POLYGONS = [
    {
        "id": "SAR-BH-01",
        "name": "Kusaha Breach Inundation Fan (North Alluvium)",
        "confidence": 99.6,
        "depth_m": 5.2,
        "color": "#06B6D4",
        "coordinates": [
            [26.5650, 86.9500], [26.5400, 87.0400], [26.4200, 87.0700],
            [26.3800, 86.9600], [26.5000, 86.9200], [26.5650, 86.9500]
        ]
    },
    {
        "id": "SAR-BH-02",
        "name": "Raghopur - Triveniganj Inland Sheet Flood (15km Wide)",
        "confidence": 99.1,
        "depth_m": 3.8,
        "color": "#2563EB",
        "coordinates": [
            [26.3500, 86.8800], [26.3400, 87.0500], [26.1800, 87.0200],
            [26.1600, 86.8500], [26.2800, 86.8400], [26.3500, 86.8800]
        ]
    },
    {
        "id": "SAR-BH-03",
        "name": "Shankarpur & Singheshwar Inundation Belt",
        "confidence": 97.8,
        "depth_m": 2.9,
        "color": "#06B6D4",
        "coordinates": [
            [26.1200, 86.8200], [26.1000, 86.9400], [25.9800, 86.8800],
            [25.9900, 86.7800], [26.1200, 86.8200]
        ]
    }
]

# -------------------------------------------------------------------------
# REGISTRY LOADER
# -------------------------------------------------------------------------
def load_scenario_raw_data(scenario_id: str = "teesta") -> Dict[str, Any]:
    """
    Returns the raw datasets (villages, roads, relief_centers, broken_bridges, towers, sar_polygons)
    for the specified scenario. Teesta uses the canonical files in DATA_DIR to ensure 100% test compatibility.
    """
    sc_id = scenario_id.lower()
    
    if sc_id == "brahmaputra":
        return {
            "meta": SCENARIO_METADATA["brahmaputra"],
            "villages": BRAHMAPUTRA_VILLAGES,
            "roads": {"type": "FeatureCollection", "features": BRAHMAPUTRA_ROADS},
            "relief_centers": BRAHMAPUTRA_RELIEF_CENTERS,
            "broken_bridges": BRAHMAPUTRA_BROKEN_BRIDGES,
            "cell_towers": BRAHMAPUTRA_CELL_TOWERS,
            "sar_polygons": BRAHMAPUTRA_SAR_POLYGONS
        }
    elif sc_id == "kerala":
        return {
            "meta": SCENARIO_METADATA["kerala"],
            "villages": KERALA_VILLAGES,
            "roads": {"type": "FeatureCollection", "features": KERALA_ROADS},
            "relief_centers": KERALA_RELIEF_CENTERS,
            "broken_bridges": KERALA_BROKEN_BRIDGES,
            "cell_towers": KERALA_CELL_TOWERS,
            "sar_polygons": KERALA_SAR_POLYGONS
        }
    elif sc_id == "koshi":
        return {
            "meta": SCENARIO_METADATA["koshi"],
            "villages": KOSHI_VILLAGES,
            "roads": {"type": "FeatureCollection", "features": KOSHI_ROADS},
            "relief_centers": KOSHI_RELIEF_CENTERS,
            "broken_bridges": KOSHI_BROKEN_BRIDGES,
            "cell_towers": KOSHI_CELL_TOWERS,
            "sar_polygons": KOSHI_SAR_POLYGONS
        }
    else: # Default: teesta
        with open(DATA_DIR / "villages.json", "r", encoding="utf-8") as f:
            villages = json.load(f)
        with open(DATA_DIR / "roads.geojson", "r", encoding="utf-8") as f:
            roads = json.load(f)
        with open(DATA_DIR / "relief_centers.json", "r", encoding="utf-8") as f:
            relief_centers = json.load(f)
            
        return {
            "meta": SCENARIO_METADATA["teesta"],
            "villages": villages,
            "roads": roads,
            "relief_centers": relief_centers,
            "broken_bridges": TEESTA_BROKEN_BRIDGES,
            "cell_towers": TEESTA_CELL_TOWERS,
            "sar_polygons": TEESTA_SAR_POLYGONS
        }
