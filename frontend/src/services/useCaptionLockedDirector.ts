import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ScenarioId } from '../types';
import {
  speakQueuedText,
  cancelActiveSpeech,
  unlockSpeechAudio,
  SpeechQueueHandle
} from './speechEngine';

/**
 * Select the highest-quality neural Hindi female voice available on Windows/Edge/Chrome:
 * 1. Microsoft Swara Online (Natural) - Hindi (India) (Edge / Windows 11 neural female voice)
 * 2. Microsoft Swara - Hindi (India) (Desktop Windows female voice)
 * 3. Google हिन्दी (Chrome neural Hindi female voice)
 * 4. Any voice matching 'hi-IN' or 'hi'
 */
export function findHindiFemaleVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  // 1. Microsoft Swara Online (Natural) - Hindi (India)
  const swaraNatural = voices.find(v => 
    v.name.includes('Swara') && (v.name.includes('Natural') || v.name.includes('Online'))
  );
  if (swaraNatural) return swaraNatural;

  // 2. Microsoft Swara - Hindi (India)
  const swaraDesktop = voices.find(v => v.name.includes('Swara'));
  if (swaraDesktop) return swaraDesktop;

  // 3. Google हिन्दी (Chrome)
  const googleHindi = voices.find(v => 
    v.lang === 'hi-IN' && (v.name.includes('Google') || v.name.includes('हिन्दी') || v.name.includes('Hindi'))
  );
  if (googleHindi) return googleHindi;

  // 4. Any Hindi voice
  const anyHindi = voices.find(v => v.lang.startsWith('hi'));
  if (anyHindi) return anyHindi;

  return null;
}

export interface SimulationChapter {
  index: number; // 0 to 5
  number: number; // 1 to 6
  tag: string;
  title: string;
  enText: string;
  hiSpeech: string;
  estimatedSec: number;

  // Sequential Narrative Phrase Segmentation (3 to 4 beats per chapter)
  enPhrases: string[];
  hiKeywords: string[][];

  // Stage A — Chapter 04 Special Multi-Phase Cues
  warningHiSpeech?: string;
  warningEnText?: string;
  severedHiSpeech?: string;
  severedEnText?: string;
}

export type Chapter4Phase = 'SPEAKING_WARNING' | 'COUNTDOWN_ACTIVE' | 'ROAD_SEVERED';
export type CorridorHighlight = 'railway' | 'boat' | 'airway' | null;

export interface RevealedCorridorsState {
  railway: boolean;
  boat: boolean;
  airway: boolean;
}

export interface CorridorDrawProgressState {
  railway: number; // 0.0 to 1.0
  boat: number;    // 0.0 to 1.0
  airway: number;  // 0.0 to 1.0
}

export const SCENARIO_CHAPTERS: Record<ScenarioId, SimulationChapter[]> = {
  teesta: [
    {
      index: 0,
      number: 1,
      tag: 'BEFORE FLOOD',
      title: 'CHAPTER 01 — PRE-FLOOD SATELLITE BASELINE (CALM BEFORE SURGE)',
      enText: 'CHAPTER 01 — PRE-FLOOD BASELINE: Sentinel-2 confirms normal Teesta river width and channel flow. Open NH-10 ground corridor operational. Active NJP–Sevoke railway line operational. Coronation Bridge span intact and bustling Teesta Bazar sector. 100% cellular signal and electrical grid online across all settlements.',
      hiSpeech: 'अध्याय एक, आपदा से पहले की वास्तविक सैटेलाइट तस्वीर देखिए: तीस्ता नदी अपनी शांत और सामान्य सीमा में बह रही है। नेशनल हाईवे दस का ज़मीनी मार्ग पूरी तरह चालू है। एन.जे.पी. सेवोके रेलवे लाइन सुचारू रूप से कार्य कर रही है। ऐतिहासिक कोरोनेशन पुल और तीस्ता बाज़ार पूरी तरह सुरक्षित और सक्रिय हैं। और घाटी के हर गांव में मोबाइल टावर सिग्नल और विद्युत ग्रिड शत-प्रतिशत ऑनलाइन है।',
      estimatedSec: 26.0,
      enPhrases: [
        'Sentinel-2 confirms normal Teesta river width and channel flow',
        'National Highway 10 ground corridor operational',
        'Active NJP–Sevoke railway line operational',
        'Coronation Bridge span intact and bustling Teesta Bazar sector',
        '100% cellular signal and electrical grid online across all settlements'
      ],
      hiKeywords: [
        ['नदी', 'सामान्य सीमा', 'बह रही', 'शांत'],
        ['हाईवे', 'नेशनल हाईवे', 'सड़क', 'ज़मीनी मार्ग'],
        ['रेलवे', 'रेल', 'सेवोके', 'एन.जे.पी.'],
        ['पुल', 'बाज़ार', 'बाजार', 'कोरोनेशन', 'सक्रिय'],
        ['मोबाइल', 'नेटवर्क', 'बिजली', 'सिग्नल', 'ऑनलाइन']
      ]
    },
    {
      index: 1,
      number: 2,
      tag: 'AFTER FLOOD',
      title: 'CHAPTER 02 — POST-FLOOD SATELLITE SCANNER WIPE (SURGE IMPACT)',
      enText: 'CHAPTER 02 — POST-FLOOD SATELLITE SCANNER WIPE: South Lhonak GLOF and Teesta-III dam breach at upstream gorge. Unleashing a +6.1m torrent surging downstream at 4,850 m³/s. Submerging riverbed bridges and spreading into Teesta Bazar. Cutting off valley cliffs and isolating the settlement.',
      hiSpeech: 'अध्याय दो, सैटेलाइट स्कैनर वाइप के ज़रिए तीस्ता बाढ़ का मंज़र देखिए: साउथ ल्होनक हिमनद झील फटने और तीस्ता थ्री डैम टूटने से upstream पर भीषण जलप्रलय आई है। छह दशमलव एक मीटर ऊंची जलधारा चार हज़ार आठ सौ पचास क्यूमेक्स की प्रचंड गति से घाटी में उतरी है। जिसने नदी के पुलों को डुबोकर तीस्ता बाज़ार को जलमग्न कर दिया है, और घाटी के पहाड़ों को काटकर बस्तियों को पूरी तरह अलग-थलग कर दिया है।',
      estimatedSec: 26.0,
      enPhrases: [
        'South Lhonak GLOF and Teesta-III dam breach at upstream gorge',
        'Unleashing a +6.1m torrent surging downstream at 4,850 m³/s',
        'Submerging riverbed bridges and spreading into Teesta Bazar',
        'Cutting off valley cliffs and isolating the settlement'
      ],
      hiKeywords: [
        ['ल्होनक', 'डैम', 'टूटना', 'फटना', 'दरार', 'जलप्रलय'],
        ['ऊंची', 'जलधारा', 'क्यूमेक्स', 'घाटी', 'प्रचंड'],
        ['पुलों', 'सड़कों', 'डुबोकर', 'बाज़ार', 'जलमग्न'],
        ['काटकर', 'काट', 'अलग-थलग', 'बस्तियों']
      ]
    },
    {
      index: 2,
      number: 3,
      tag: 'SILENT DISTRESS',
      title: 'CHAPTER 03 — 4-QUADRANT NIGHT BLACKOUT & SILENT DISTRESS OVERRIDE',
      enText: 'CHAPTER 03 — 4-QUADRANT NIGHT BLACKOUT & PRIORITY RESCUE QUEUE: QUAD 01 highlights dated optical flood extent. QUAD 02 NASA Night Satellite verifies 88% power blackout across the valley. QUAD 03 cellular towers collapse into complete signal silence. QUAD 04 VARSHA prioritizes silent distress settlements: #1 Singtam Lower Bazar, #2 Teesta Bazar, #3 Melli Bazaar, and #4 Rangpo Staging Hub.',
      hiSpeech: 'अध्याय तीन, चार क्वाड ग्रिड और साइलेंट डिस्ट्रेस की पहचान: पहले क्वाड में बाढ़ का ऑप्टिकल विस्तार देखिए। दूसरे क्वाड में नासा की नाइट सैटेलाइट और वीयर्स डेटा दिखाते हैं कि घाटी में अठासी प्रतिशत बिजली गुल हो चुकी है। तीसरे क्वाड में सभी मोबाइल टावर ठप हो चुके हैं और ज़ीरो सिग्नल ब्लैकआउट है। चौथे क्वाड में वर्षा सिस्टम इन साइलेंट बस्तियों को प्राथमिकता सूची में लॉक करता है—नंबर एक पर सिंगतम लोअर बाज़ार, नंबर दो पर तीस्ता बाज़ार, नंबर तीन पर मेल्ली, और नंबर चार पर सुरक्षित रांगपो बेस।',
      estimatedSec: 36.0,
      enPhrases: [
        'QUAD 01 highlights dated optical flood extent across the river basin',
        'QUAD 02 NASA Night Satellite verifies 88% power blackout across the valley',
        'QUAD 03 cellular towers collapse into complete signal silence',
        'QUAD 04 VARSHA prioritizes silent distress settlements: #1 Singtam, #2 Teesta Bazar, #3 Melli, #4 Rangpo'
      ],
      hiKeywords: [
        ['पहले क्वाड', 'ऑप्टिकल विस्तार', 'विस्तार'],
        ['दूसरे क्वाड', 'नाइट सैटेलाइट', 'नासा', 'वीयर्स', 'अठासी प्रतिशत', 'बिजली गुल'],
        ['तीसरे क्वाड', 'मोबाइल', 'टावर', 'ठप', 'ज़ीरो सिग्नल', 'ब्लैकआउट'],
        ['चौथे क्वाड', 'वर्षा सिस्टम', 'प्राथमिकता', 'सिंगतम', 'तीस्ता बाज़ार', 'रांगपो']
      ]
    },
    {
      index: 3,
      number: 4,
      tag: 'ROADWAY CLOSURE',
      title: 'CHAPTER 04 — 5-SECOND SAFE WINDOW & ROADWAY CLOSURE',
      enText: 'CHAPTER 04 — ROADWAY SURGE WARNING: NH-10 corridor is currently passable, but floodwaters are rapidly cresting. 5-second safe window open — depth clock ticking toward 0.8m limit. Route severed at 1.9m depth — ground convoys halted, computing alternate routes.',
      hiSpeech: 'अध्याय चार, सड़क मार्ग चेतावनी: नेशनल हाईवे दस अभी चालू है, लेकिन तीस्ता का जलस्तर तेज़ी से बढ़ रहा है। यह सुरक्षित मार्ग अगले पांच सेकंड में डूबने वाला है।',
      warningHiSpeech: 'अध्याय चार, सड़क मार्ग चेतावनी: नेशनल हाईवे दस अभी चालू है, लेकिन तीस्ता का जलस्तर तेज़ी से बढ़ रहा है। यह सुरक्षित मार्ग अगले पांच सेकंड में डूबने वाला है।',
      warningEnText: 'CHAPTER 04 — ROADWAY SURGE WARNING: NH-10 corridor is currently passable, but floodwaters are rapidly cresting. This road will submerge in the next 5 seconds.',
      severedHiSpeech: 'समय समाप्त। सड़क पर एक दशमलव नौ मीटर पानी भर चुका है और नेशनल हाईवे दस पूरी तरह बंद हो चुका है। जमीनी एम्बुलेंस और राहत दल अब आगे नहीं जा सकते।',
      severedEnText: 'CHAPTER 04 — ROADWAY SEVERED (DEPTH 1.9M): Safe clearance limit breached. Ground evacuation window expired. NH-10 completely submerged. Ground convoys halted. Calculating alternate multi-modal routes.',
      estimatedSec: 18.0,
      enPhrases: [
        'NH-10 corridor is currently passable, but floodwaters are rapidly cresting',
        '5-second safe window open — depth clock ticking toward 0.8m limit',
        'Route severed at 1.9m depth — ground convoys halted, computing alternate routes'
      ],
      hiKeywords: [
        ['हाईवे', 'चालू', 'चेतावनी', 'मार्ग'],
        ['पांच सेकंड', 'सेकंड', 'डूबने', 'काउंटडाउन'],
        ['समय समाप्त', 'पानी भर चुका', 'बंद हो चुका', 'राहत दल']
      ]
    },
    {
      index: 4,
      number: 5,
      tag: 'MULTI-MODAL REROUTE',
      title: 'CHAPTER 05 — MULTI-MODAL ALTERNATE CORRIDORS (RAILWAY, BOAT & AIRWAY)',
      enText: 'CHAPTER 05 — MULTI-MODAL ALTERNATE CORRIDORS: Railway Corridor: Northeast Frontier Railway Sevoke spurs activated. Waterway: NDRF 2nd BN motorized boat flotilla channels from Gajoldoba. Airway: IAF Mi-17V5 direct airlift vector to Peshok Ridge HLZ (+340m).',
      hiSpeech: 'अध्याय पांच, वैकल्पिक मल्टी-मॉडल रेस्क्यू मार्गों की खोज: हाईवे बंद होते ही वर्षा सिस्टम तीन सुरक्षित विकल्प सक्रिय करता है—पहला, सेवोके रेलवे ट्रैक और राहत ट्रेन; दूसरा, गजोल्डोबा से एन.डी.आर.एफ. बोट चैनल; और तीसरा, पेशोक रिज हेलीपैड के लिए भारतीय वायुसेना का सीधा एयरलिफ्ट मार्ग।',
      estimatedSec: 26.0,
      enPhrases: [
        'Railway Corridor: Northeast Frontier Railway Sevoke spurs activated',
        'Waterway: NDRF 2nd BN motorized boat flotilla channels from Gajoldoba',
        'Airway: IAF Mi-17V5 direct airlift vector to Peshok Ridge HLZ (+340m)'
      ],
      hiKeywords: [
        ['रेलवे', 'ट्रैक', 'सेवोके', 'राहत ट्रेन', 'स्पूर'],
        ['बोट', 'जलमार्ग', 'नहर', 'गजोल्डोबा', 'एन.डी.आर.एफ.'],
        ['हेलीपैड', 'एयरलिफ्ट', 'वायुसेना', 'पेशोक', 'सीधा']
      ]
    },
    {
      index: 5,
      number: 6,
      tag: 'MISSION COMPLETE',
      title: 'CHAPTER 06 — 4-QUADRANT CONVERGENT RESCUE & MISSION COMPLETE',
      enText: 'CHAPTER 06 — 4-QUADRANT CONVERGENT RESCUE & MISSION COMPLETE: All multi-modal rescue units converging on Peshok Ridge Shelter. Roadways severed — ground convoy halted and redirected. Railways submerged — rail evacuation suspended. Waterways and Airways complete rescue — Operation Teesta Complete. Jai Hind.',
      hiSpeech: 'अध्याय छह, मिशन पूरा हुआ—सुरक्षित शेल्टर कॉरिडोर लॉक हो चुका है। सभी चारों राहत दल पेशोक रिज की तरफ बढ़ रहे हैं। नेशनल हाईवे बंद होने से ट्रक काफिला रोका गया। रेलवे लाइन डूबने से ट्रेन रोक दी गई। वर्षा सिस्टम ने जलमार्ग बोट और वायुसेना हेलीकॉप्टर के ज़रिए सभी टीमों को पेशोक रिज सुरक्षित राहत शिविर तक पहुंचाया। ऑपरेशन तीस्ता सफलता से पूरा हुआ। धन्यवाद, जय हिंद।',
      estimatedSec: 24.0,
      enPhrases: [
        'All multi-modal rescue units converging on Peshok Ridge Shelter',
        'Roadways severed — ground convoy halted and redirected',
        'Railways submerged — rail evacuation suspended',
        'Waterways and Airways complete rescue — Operation Teesta Complete. Jai Hind'
      ],
      hiKeywords: [
        ['शेल्टर कॉरिडोर', 'पेशोक रिज', 'बढ़ रहे'],
        ['हाईवे बंद', 'ट्रक काफिला', 'रोका गया'],
        ['रेलवे लाइन डूबने', 'ट्रेन रोक', 'दी गई'],
        ['सफलता से पूरा', 'ऑपरेशन', 'जय हिंद']
      ]
    }
  ],

  brahmaputra: [
    {
      index: 0,
      number: 1,
      tag: 'BEFORE FLOOD',
      title: 'CHAPTER 01 — PRE-FLOOD SATELLITE BASELINE (CALM BEFORE SURGE)',
      enText: 'CHAPTER 01 — PRE-FLOOD BASELINE: Sentinel-2 satellite confirms normal braided Brahmaputra flow. Open Nimati–Kamalabari road spine operational. Active Jorhat–Mariani railway line operational. Nimati Ghat ferry ramp span intact and Jengraimukh Bazaar sector. 100% cellular network coverage and nominal power across Majuli Island.',
      hiSpeech: 'अध्याय एक, आपदा से पहले की वास्तविक सैटेलाइट तस्वीर देखिए: ब्रह्मपुत्र नदी अपनी सामान्य सीमा में बह रही है। निमाती से कमलाबाड़ी रोड स्पाइन पूरी तरह चालू है। जोरहाट-मरियानी रेलवे लाइन सुचारू रूप से चल रही है। निमाती घाट और जेंगरईमुख बाज़ार सामान्य हैं। और माजुली द्वीप के गांवों में मोबाइल नेटवर्क पूरी तरह सक्रिय है।',
      estimatedSec: 26.0,
      enPhrases: [
        'Sentinel-2 satellite confirms normal braided Brahmaputra flow',
        'Open Nimati–Kamalabari road spine operational',
        'Active Jorhat–Mariani railway line operational',
        'Nimati Ghat ferry ramp span intact and Jengraimukh Bazaar sector',
        '100% cellular network coverage and nominal power across Majuli Island'
      ],
      hiKeywords: [
        ['नदी', 'सामान्य सीमा', 'बह रही'],
        ['रोड', 'कमलाबाड़ी', 'सड़क', 'स्पाइन'],
        ['रेलवे', 'जोरहाट', 'रेल', 'मरियानी'],
        ['निमाती घाट', 'बाज़ार', 'जेंगरईमुख'],
        ['मोबाइल', 'नेटवर्क', 'सक्रिय', 'बिजली']
      ]
    },
    {
      index: 1,
      number: 2,
      tag: 'AFTER FLOOD',
      title: 'CHAPTER 02 — POST-FLOOD SATELLITE SCANNER WIPE (SURGE IMPACT)',
      enText: 'CHAPTER 02 — POST-FLOOD SATELLITE SCANNER WIPE: Salmora embankment breach and monsoon bank overflow. Rising flood surge of 52,400 m³/s spreading across Majuli Island. Submerging causeways and flooding Jengraimukh Bazaar. Cutting off island cliffs and isolating rural settlements.',
      hiSpeech: 'अध्याय दो, सैटेलाइट स्कैनर वाइप के ज़रिए ब्रह्मपुत्र बाढ़ का मंज़र देखिए: सालमारा तटबंध टूटने से बांध में भारी दरार आई है। बावन हज़ार चार सौ क्यूमेक्स का भीषण बहाव पूरे माजुली में फैल रहा है। जिसने नौका घाटों और सड़कों को जलमग्न कर जेंगरईमुख बाज़ार को डुबो दिया है, और द्वीप के किनारों को काटकर बस्तियों को अलग कर दिया है।',
      estimatedSec: 26.0,
      enPhrases: [
        'Salmora embankment breach and monsoon bank overflow',
        'Rising flood surge of 52,400 m³/s spreading across Majuli Island',
        'Submerging causeways and flooding Jengraimukh Bazaar',
        'Cutting off island cliffs and isolating rural settlements'
      ],
      hiKeywords: [
        ['तटबंध टूटने', 'बांध', 'दरार', 'सालमारा'],
        ['बावन हज़ार', 'क्यूमेक्स', 'बहाव', 'माजुली'],
        ['घाटों', 'सड़कों', 'जलमग्न', 'जेंगरईमुख'],
        ['काटकर', 'काट', 'घेर लिया', 'अलग']
      ]
    },
    {
      index: 2,
      number: 3,
      tag: 'SILENT DISTRESS',
      title: 'CHAPTER 03 — 4-QUADRANT NIGHT BLACKOUT & SILENT DISTRESS OVERRIDE',
      enText: 'CHAPTER 03 — 4-QUADRANT NIGHT BLACKOUT & PRIORITY RESCUE QUEUE: QUAD 01 verifies island-wide inundation footprint. QUAD 02 NASA VIIRS Night Satellite captures complete island blackout (-88%). QUAD 03 riverine telecom towers knocked offline with zero signal. QUAD 04 VARSHA prioritizes silent distress settlements: #1 Jengraimukh, #2 Kamalabari Ghat, #3 Garamur Satra, and #4 Nimati Ghat.',
      hiSpeech: 'अध्याय तीन, चार क्वाड ग्रिड और साइलेंट डिस्ट्रेस की पहचान: पहले क्वाड में जलमग्न इलाके देखिए। दूसरे क्वाड में नासा की नाइट सैटेलाइट दिखाती है कि माजुली में अठासी प्रतिशत अंधेरा छा चुका है। तीसरे क्वाड में सभी नदीय मोबाइल टावर ठप हैं और पूर्ण सिग्नल ब्लैकआउट है। चौथे क्वाड में वर्षा सिस्टम इन साइलेंट बस्तियों को प्राथमिकता देता है—नंबर एक पर जेंगरईमुख, नंबर दो पर कमलाबाड़ी घाट, नंबर तीन पर गरमूर सत्र, और नंबर चार पर निमाती घाट।',
      estimatedSec: 36.0,
      enPhrases: [
        'QUAD 01 verifies island-wide inundation footprint across river channels',
        'QUAD 02 NASA VIIRS Night Satellite captures complete island blackout (-88%)',
        'QUAD 03 riverine telecom towers knocked offline with zero signal',
        'QUAD 04 VARSHA prioritizes silent distress settlements: #1 Jengraimukh, #2 Kamalabari, #3 Garamur, #4 Nimati'
      ],
      hiKeywords: [
        ['पहले क्वाड', 'जलमग्न', 'इलाके'],
        ['दूसरे क्वाड', 'नाइट सैटेलाइट', 'नासा', 'अठासी', 'अंधेरा'],
        ['तीसरे क्वाड', 'मोबाइल', 'टावर', 'ठप', 'सिग्नल'],
        ['चौथे क्वाड', 'वर्षा सिस्टम', 'प्राथमिकता', 'जेंगरईमुख', 'कमलाबाड़ी', 'निमाती']
      ]
    },
    {
      index: 3,
      number: 4,
      tag: 'ROADWAY CLOSURE',
      title: 'CHAPTER 04 — 5-SECOND SAFE WINDOW & ROADWAY CLOSURE',
      enText: 'CHAPTER 04 — ROADWAY SURGE WARNING: Kamalabari road corridor is open, but Brahmaputra floodwaters are cresting. 5-second countdown active — water depth approaching 0.8m hazard limit. Kamalabari route severed at 1.9m depth — vehicular ground access terminated.',
      hiSpeech: 'अध्याय चार, सड़क मार्ग चेतावनी: कमलाबाड़ी रोड स्पाइन अभी चालू है, लेकिन ब्रह्मपुत्र का पानी लगातार बढ़ रहा है। यह सुरक्षित मार्ग अगले पांच सेकंड में डूबने वाला है।',
      warningHiSpeech: 'अध्याय चार, सड़क मार्ग चेतावनी: कमलाबाड़ी रोड स्पाइन अभी चालू है, लेकिन ब्रह्मपुत्र का पानी लगातार बढ़ रहा है। यह रास्ता अगले पांच सेकंड में डूबने वाला है।',
      warningEnText: 'CHAPTER 04 — ROADWAY SURGE WARNING: Kamalabari road corridor is open, but Brahmaputra floodwaters are cresting. This road will submerge in the next 5 seconds.',
      severedHiSpeech: 'समय समाप्त। सड़क पर एक दशमलव नौ मीटर पानी भर चुका है और कमलाबाड़ी मार्ग पूरी तरह बह चुका है। जमीनी वाहन अब आगे नहीं जा सकते।',
      severedEnText: 'CHAPTER 04 — ROADWAY SEVERED (DEPTH 1.9M): Safe clearance limit breached. Kamalabari road spine completely washed out. Vehicular access halted. Calculating alternate multi-modal routes.',
      estimatedSec: 18.0,
      enPhrases: [
        'Kamalabari road corridor is open, but Brahmaputra floodwaters are cresting',
        '5-second countdown active — water depth approaching 0.8m hazard limit',
        'Kamalabari route severed at 1.9m depth — vehicular ground access terminated'
      ],
      hiKeywords: [
        ['कमलाबाड़ी', 'चालू', 'चेतावनी'],
        ['पांच सेकंड', 'सेकंड', 'डूबने'],
        ['समय समाप्त', 'पानी भर चुका', 'बह चुका']
      ]
    },
    {
      index: 4,
      number: 5,
      tag: 'MULTI-MODAL REROUTE',
      title: 'CHAPTER 05 — MULTI-MODAL ALTERNATE CORRIDORS (RAILWAY, BOAT & AIRWAY)',
      enText: 'CHAPTER 05 — MULTI-MODAL ALTERNATE CORRIDORS: Railway corridor: Surviving Jorhat Town railway spur activated. Waterway: SDRF shallow-draft rescue flotillas launch from Salmora. Airway: IAF Rowriah heavy-lift flights to Garmur Satra HLZ (+28m).',
      hiSpeech: 'अध्याय पांच, वैकल्पिक मल्टी-मॉडल रेस्क्यू मार्गों की खोज: सड़कें डूबते ही वर्षा सिस्टम तुरंत तीन सुरक्षित विकल्प निकालता है—पहला, जोरहाट रेलवे स्पूर और राहत ट्रेन; दूसरा, सालमारा से एस.डी.आर.एफ. मोटरबोट चैनल; और तीसरा, गरमूर सत्र सुरक्षित हेलीपैड के लिए वायुसेना का सीधा एयरलिफ्ट।',
      estimatedSec: 26.0,
      enPhrases: [
        'Railway corridor: Surviving Jorhat Town railway spur activated',
        'Waterway: SDRF shallow-draft rescue flotillas launch from Salmora',
        'Airway: IAF Rowriah heavy-lift flights to Garmur Satra HLZ (+28m)'
      ],
      hiKeywords: [
        ['जोरहाट', 'रेलवे', 'स्पूर', 'राहत ट्रेन'],
        ['सालमारा', 'बोट', 'एस.डी.आर.एफ.', 'मोटरबोट'],
        ['गरमूर', 'हेलीपैड', 'एयरलिफ्ट', 'वायुसेना', 'सीधा']
      ]
    },
    {
      index: 5,
      number: 6,
      tag: 'MISSION COMPLETE',
      title: 'CHAPTER 06 — 4-QUADRANT CONVERGENT RESCUE & MISSION COMPLETE',
      enText: 'CHAPTER 06 — 4-QUADRANT CONVERGENT RESCUE & MISSION COMPLETE: Convergent multi-modal rescue underway across Majuli channels. Roadways washed out — vehicular evacuation halted. Rail lines breached — train evacuation suspended. Boats and Air sorties reach Garmur Satra — Operation Brahmaputra Complete. Jai Hind.',
      hiSpeech: 'अध्याय छह, मिशन पूरा हुआ—सुरक्षित शेल्टर कॉरिडोर लॉक हो चुका है। चारों राहत दल गरमूर सत्र की ओर बढ़ रहे हैं। सड़क बह जाने से गाड़ियां रोकी गईं। रेल ट्रैक टूटने से ट्रेन रोकी गई। वर्षा सिस्टम ने बोट और वायुसेना के ज़रिए सभी बाढ़ पीड़ितों को गरमूर सत्र सुरक्षित शिविर तक पहुंचाया। ऑपरेशन ब्रह्मपुत्र सफलता से पूरा हुआ। धन्यवाद, जय हिंद।',
      estimatedSec: 24.0,
      enPhrases: [
        'Convergent multi-modal rescue underway across Majuli channels',
        'Roadways washed out — vehicular evacuation halted',
        'Rail lines breached — train evacuation suspended',
        'Boats and Air sorties reach Garmur Satra — Operation Brahmaputra Complete. Jai Hind'
      ],
      hiKeywords: [
        ['शेल्टर कॉरिडोर', 'गरमूर सत्र', 'बढ़ रहे'],
        ['सड़क बह जाने', 'गाड़ियां रोकी'],
        ['रेल ट्रैक', 'ट्रेन रोकी'],
        ['सफलता से पूरा', 'ऑपरेशन', 'जय हिंद']
      ]
    }
  ],

  kerala: [
    {
      index: 0,
      number: 1,
      tag: 'BEFORE FLOOD',
      title: 'CHAPTER 01 — PRE-FLOOD SATELLITE BASELINE (CALM BEFORE SURGE)',
      enText: 'CHAPTER 01 — PRE-FLOOD BASELINE: Sentinel-2 imagery confirms normal Periyar river stages and calm flow. Open NH-544 Aluva Bridge corridor operational. Active Ernakulam–Thrissur railway line operational. Aluva crossing bridge span intact and bustling North Paravur Bazaar. Full cellular telecom and electrical grid stability across Paravur.',
      hiSpeech: 'अध्याय एक, आपदा से पहले की वास्तविक सैटेलाइट तस्वीर देखिए: पेरियार नदी सामान्य स्तर पर शांत बह रही है। नेशनल हाईवे पांच सौ चौवालीस का अलुवा मार्ग पूरी तरह चालू है। एर्नाकुलम-त्रिशूर रेलवे लाइन चालू है। अलुवा ब्रिज और उत्तर परावूर बाज़ार सुरक्षित हैं। और पूरे क्षेत्र में मोबाइल नेटवर्क और विद्युत आपूर्ति उपलब्ध है।',
      estimatedSec: 26.0,
      enPhrases: [
        'Sentinel-2 imagery confirms normal Periyar river stages and calm flow',
        'Open NH-544 Aluva Bridge corridor operational',
        'Active Ernakulam–Thrissur railway line operational',
        'Aluva crossing bridge span intact and bustling North Paravur Bazaar',
        'Full cellular telecom and electrical grid stability across Paravur'
      ],
      hiKeywords: [
        ['नदी', 'सामान्य स्तर', 'बह रही', 'शांत'],
        ['हाईवे', 'नेशनल हाईवे', 'सड़क', 'अलुवा मार्ग'],
        ['रेलवे', 'त्रिशूर', 'एर्नाकुलम', 'रेल'],
        ['अलुवा ब्रिज', 'पुल', 'बाज़ार', 'परावूर'],
        ['मोबाइल', 'नेटवर्क', 'उपलब्ध', 'बिजली']
      ]
    },
    {
      index: 1,
      number: 2,
      tag: 'AFTER FLOOD',
      title: 'CHAPTER 02 — POST-FLOOD SATELLITE SCANNER WIPE (SURGE IMPACT)',
      enText: 'CHAPTER 02 — POST-FLOOD SATELLITE SCANNER WIPE: Synchronized emergency opening of 35 upstream dams. Unleashing 8,920 m³/s surge inundating the lower Periyar basin. Submerging Aluva bridge ramps and flooding North Paravur Bazaar. Cutting off valley cliffs and isolating coastal clusters.',
      hiSpeech: 'अध्याय दो, सैटेलाइट स्कैनर वाइप के ज़रिए पेरियार बाढ़ का मंज़र देखिए: पैंतीस बांधों के एक साथ आपातकालीन खुलने से भारी जलप्रवाह निकला है। आठ हज़ार नौ सौ बीस क्यूमेक्स का सैलाब उमड़ा है, जिसने अलुवा पुलों को डुबोकर उत्तर परावूर बाज़ार को जलमग्न कर दिया है, और तटीय इलाकों को काटकर बस्तियों को अलग कर दिया है।',
      estimatedSec: 26.0,
      enPhrases: [
        'Synchronized emergency opening of 35 upstream dams',
        'Unleashing 8,920 m³/s surge inundating the lower Periyar basin',
        'Submerging Aluva bridge ramps and flooding North Paravur Bazaar',
        'Cutting off valley cliffs and isolating coastal clusters'
      ],
      hiKeywords: [
        ['पैंतीस बांधों', 'खुलने', 'जलप्रवाह', 'आपातकालीन'],
        ['आठ हज़ार', 'क्यूमेक्स', 'सैलाब'],
        ['अलुवा', 'पुलों', 'जलमग्न', 'बाज़ार'],
        ['काटकर', 'काट', 'तटीय', 'अलग']
      ]
    },
    {
      index: 2,
      number: 3,
      tag: 'SILENT DISTRESS',
      title: 'CHAPTER 03 — 4-QUADRANT NIGHT BLACKOUT & SILENT DISTRESS OVERRIDE',
      enText: 'CHAPTER 03 — 4-QUADRANT NIGHT BLACKOUT & PRIORITY RESCUE QUEUE: QUAD 01 multi-sensor imagery highlights backwater inundation. QUAD 02 NASA Night Satellite verifies total power grid failure across Paravur. QUAD 03 mobile cellular network towers completely knocked out. QUAD 04 VARSHA prioritizes silent coastal zones: #1 North Paravur, #2 Aluva Temple Basin, #3 Varapuzha Island, and #4 Kalamassery Hub.',
      hiSpeech: 'अध्याय तीन, चार क्वाड ग्रिड और साइलेंट डिस्ट्रेस की पहचान: पहले क्वाड में बैकवाटर जलभराव देखिए। दूसरे क्वाड में नासा की नाइट सैटेलाइट दिखाती है कि परावूर और अलुवा में पूर्ण ब्लैकआउट हो चुका है। तीसरे क्वाड में सभी मोबाइल टावर ठप हैं और नेटवर्क पूरी तरह गायब है। चौथे क्वाड में वर्षा सिस्टम इन साइलेंट इलाकों को प्राथमिकता सूची में लॉक करता है—नंबर एक पर उत्तर परावूर, नंबर दो पर अलुवा बेसिन, नंबर तीन पर वरापुझा, और नंबर चार पर कलामस्सेरी।',
      estimatedSec: 36.0,
      enPhrases: [
        'QUAD 01 multi-sensor imagery highlights backwater inundation',
        'QUAD 02 NASA Night Satellite verifies total power grid failure across Paravur',
        'QUAD 03 mobile cellular network towers completely knocked out',
        'QUAD 04 VARSHA prioritizes silent coastal zones: #1 North Paravur, #2 Aluva, #3 Varapuzha, #4 Kalamassery'
      ],
      hiKeywords: [
        ['पहले क्वाड', 'बैकवाटर', 'जलभराव'],
        ['दूसरे क्वाड', 'नाइट सैटेलाइट', 'नासा', 'ब्लैकआउट'],
        ['तीसरे क्वाड', 'मोबाइल', 'टावर', 'ठप', 'गायब'],
        ['चौथे क्वाड', 'वर्षा सिस्टम', 'प्राथमिकता', 'परावूर', 'अलुवा', 'कलामस्सेरी']
      ]
    },
    {
      index: 3,
      number: 4,
      tag: 'ROADWAY CLOSURE',
      title: 'CHAPTER 04 — 5-SECOND SAFE WINDOW & ROADWAY CLOSURE',
      enText: 'CHAPTER 04 — ROADWAY SURGE WARNING: NH-544 Aluva corridor is currently open, but Periyar backwaters are rising. 5-second safe window closing — depth clock surging toward 0.8m threshold. Aluva Highway submerged at 1.9m depth — ground convoys halted.',
      hiSpeech: 'अध्याय चार, सड़क मार्ग चेतावनी: अलुवा हाईवे अभी चालू है, लेकिन पेरियार का जलस्तर तेज़ी से बढ़ रहा है। यह सुरक्षित मार्ग अगले पांच सेकंड में डूबने वाला है।',
      warningHiSpeech: 'अध्याय चार, सड़क मार्ग चेतावनी: अलुवा हाईवे अभी चालू है, लेकिन पेरियार का जलस्तर तेज़ी से बढ़ रहा है। यह रास्ता अगले पांच सेकंड में डूबने वाला है।',
      warningEnText: 'CHAPTER 04 — ROADWAY SURGE WARNING: NH-544 Aluva corridor is currently open, but Periyar backwaters are rising. This road will submerge in the next 5 seconds.',
      severedHiSpeech: 'समय समाप्त। अलुवा हाईवे पर एक दशमलव नौ मीटर पानी भर चुका है और सड़क पूरी तरह बंद हो चुकी है। जमीनी वाहन अब आगे नहीं जा सकते।',
      severedEnText: 'CHAPTER 04 — ROADWAY SEVERED (DEPTH 1.9M): Safe clearance limit breached. Aluva Highway completely submerged. Ground evacuation halted. Calculating alternate multi-modal routes.',
      estimatedSec: 18.0,
      enPhrases: [
        'NH-544 Aluva corridor is currently open, but Periyar backwaters are rising',
        '5-second safe window closing — depth clock surging toward 0.8m threshold',
        'Aluva Highway submerged at 1.9m depth — ground convoys halted'
      ],
      hiKeywords: [
        ['अलुवा हाईवे', 'चालू', 'चेतावनी'],
        ['पांच सेकंड', 'सेकंड', 'डूबने'],
        ['समय समाप्त', 'पानी भर चुका', 'बंद हो चुकी']
      ]
    },
    {
      index: 4,
      number: 5,
      tag: 'MULTI-MODAL REROUTE',
      title: 'CHAPTER 05 — MULTI-MODAL ALTERNATE CORRIDORS (RAILWAY, BOAT & AIRWAY)',
      enText: 'CHAPTER 05 — MULTI-MODAL ALTERNATE CORRIDORS: Railway corridor: Southern Railway emergency bypass line active. Waterway: Joint Navy-Fishermen Gemini boat fleet launches from Munambam. Airway: INS Garuda Sea King airlift sorties to UC College Ridge HLZ.',
      hiSpeech: 'अध्याय पांच, वैकल्पिक मल्टी-मॉडल रेस्क्यू मार्गों की खोज: सड़कें बंद होते ही वर्षा सिस्टम तीन सुरक्षित मार्ग खोलता है—पहला, रेलवे स्पूर और रिलीफ ट्रेन; दूसरा, मुनंबम से नौसेना और मछुआरों की बोट फ्लीट; और तीसरा, यू.सी. कॉलेज रिज के लिए नौसेना का सीधा एयरलिफ्ट।',
      estimatedSec: 26.0,
      enPhrases: [
        'Railway corridor: Southern Railway emergency bypass line active',
        'Waterway: Joint Navy-Fishermen Gemini boat fleet launches from Munambam',
        'Airway: INS Garuda Sea King airlift sorties to UC College Ridge HLZ'
      ],
      hiKeywords: [
        ['रेलवे', 'स्पूर', 'लाइन', 'रिलीफ ट्रेन'],
        ['मुनंबम', 'नौसेना', 'बोट', 'मछुआरों'],
        ['यू.सी. कॉलेज', 'एयरलिफ्ट', 'हेलीकॉप्टर', 'सीधा']
      ]
    },
    {
      index: 5,
      number: 6,
      tag: 'MISSION COMPLETE',
      title: 'CHAPTER 06 — 4-QUADRANT CONVERGENT RESCUE & MISSION COMPLETE',
      enText: 'CHAPTER 06 — 4-QUADRANT CONVERGENT RESCUE & MISSION COMPLETE: Coordinated multi-modal rescue armada converging on UC College Safe Shelter. Roadways severed — highway rescue convoy halted. Rail viaduct submerged — rail evacuation halted. Navy boats and helicopters deliver evacuees — Operation Periyar Complete. Jai Hind.',
      hiSpeech: 'अध्याय छह, मिशन पूरा हुआ—सुरक्षित शेल्टर कॉरिडोर लॉक हो चुका है। सभी टीमें यू.सी. कॉलेज शेल्टर की ओर बढ़ रही हैं। सड़क टूटने से गाड़ियां रुकीं। रेल पुल डूबने से ट्रेन रुकी। नौसेना की बोट्स और हेलीकॉप्टरों ने सभी नागरिकों को यू.सी. कॉलेज सुरक्षित शेल्टर तक पहुंचाया। ऑपरेशन पेरियार सफलता से पूरा हुआ। धन्यवाद, जय हिंद।',
      estimatedSec: 24.0,
      enPhrases: [
        'Coordinated multi-modal rescue armada converging on UC College Safe Shelter',
        'Roadways severed — highway rescue convoy halted',
        'Rail viaduct submerged — rail evacuation halted',
        'Navy boats and helicopters deliver evacuees — Operation Periyar Complete. Jai Hind'
      ],
      hiKeywords: [
        ['शेल्टर कॉरिडोर', 'यू.सी. कॉलेज', 'बढ़ रही'],
        ['सड़क टूटने', 'गाड़ियां रुकीं'],
        ['रेल पुल डूबने', 'ट्रेन रुकी'],
        ['सफलता से पूरा', 'ऑपरेशन', 'जय हिंद']
      ]
    }
  ],

  koshi: [
    {
      index: 0,
      number: 1,
      tag: 'BEFORE FLOOD',
      title: 'CHAPTER 01 — PRE-FLOOD SATELLITE BASELINE (CALM BEFORE SURGE)',
      enText: 'CHAPTER 01 — PRE-FLOOD BASELINE: Sentinel-2 confirms Koshi within embankments at Kusaha Barrage. Open NH-57 East-West highway corridor operational. Active Saharsa–Forbesganj railway line operational. Kusaha avulsion crossing bridge intact and Pratapganj Bazaar active. 100% cellular coverage and nominal communication grid across Supaul.',
      hiSpeech: 'अध्याय एक, आपदा से पहले की वास्तविक सैटेलाइट तस्वीर देखिए: कोसी नदी कुसहा बैराज के भीतर शांत बह रही है। नेशनल हाईवे सत्तावन पूरी तरह चालू है। सहरसा-फारबिसगंज रेलवे लाइन खुली है। मुख्य पुल और प्रतापगंज बाज़ार सुरक्षित हैं। और पूरे सुपौल ज़िले में मोबाइल संचार व्यवस्था पूरी तरह सामान्य है।',
      estimatedSec: 26.0,
      enPhrases: [
        'Sentinel-2 confirms Koshi within embankments at Kusaha Barrage',
        'Open NH-57 East-West highway corridor operational',
        'Active Saharsa–Forbesganj railway line operational',
        'Kusaha avulsion crossing bridge intact and Pratapganj Bazaar active',
        '100% cellular coverage and nominal communication grid across Supaul'
      ],
      hiKeywords: [
        ['नदी', 'तटबंधों', 'बह रही', 'कुसहा'],
        ['हाईवे', 'नेशनल हाईवे', 'सड़क', 'सत्तावन'],
        ['रेलवे', 'फारबिसगंज', 'सहरसा', 'रेल'],
        ['पुल', 'प्रतापगंज', 'बाज़ार'],
        ['संचार', 'व्यवस्था', 'सामान्य', 'मोबाइल', 'नेटवर्क']
      ]
    },
    {
      index: 1,
      number: 2,
      tag: 'AFTER FLOOD',
      title: 'CHAPTER 02 — POST-FLOOD SATELLITE SCANNER WIPE (SURGE IMPACT)',
      enText: 'CHAPTER 02 — POST-FLOOD SATELLITE SCANNER WIPE: Catastrophic Eastern Afflux Bund breach at Kusaha (129,800 cusecs). High-velocity avulsion surge sweeping into hundreds of rural villages. Submerging NH-57 and isolating Pratapganj Bazaar. Severing earthen bunds and cutting off village clusters.',
      hiSpeech: 'अध्याय दो, सैटेलाइट स्कैनर वाइप के ज़रिए कोसी महाप्रलय का मंज़र देखिए: कुसहा पूर्वी तटबंध टूटने से भीषण दरार आई है। एक लाख उनतीस हज़ार आठ सौ क्यूसेक का जलप्रवाह नए रास्तों पर दौड़ पड़ा है, जिसने नेशनल हाईवे सत्तावन को डुबोकर प्रतापगंज बाज़ार को अलग-थलग कर दिया है, और मिट्टी के तटबंधों को काटकर गांवों को काट दिया है।',
      estimatedSec: 26.0,
      enPhrases: [
        'Catastrophic Eastern Afflux Bund breach at Kusaha (129,800 cusecs)',
        'High-velocity avulsion surge sweeping into hundreds of rural villages',
        'Submerging NH-57 and isolating Pratapganj Bazaar',
        'Severing earthen bunds and cutting off village clusters'
      ],
      hiKeywords: [
        ['कुसहा', 'तटबंध टूटने', 'दरार'],
        ['एक लाख', 'क्यूसेक', 'जलप्रवाह', 'दौड़ पड़ा'],
        ['हाईवे', 'पुलों', 'प्रतापगंज', 'अलग-थलग'],
        ['काटकर', 'काट दिया', 'गांवों']
      ]
    },
    {
      index: 2,
      number: 3,
      tag: 'SILENT DISTRESS',
      title: 'CHAPTER 03 — 4-QUADRANT NIGHT BLACKOUT & SILENT DISTRESS OVERRIDE',
      enText: 'CHAPTER 03 — 4-QUADRANT NIGHT BLACKOUT & PRIORITY RESCUE QUEUE: QUAD 01 maps massive 120km avulsion channel. QUAD 02 NASA Night Satellite captures total rural electrical blackout (-88%). QUAD 03 communication towers submerged with total cellular silence. QUAD 04 VARSHA prioritizes stranded diara clusters: #1 Pratapganj Diara, #2 Birpur Barrage, #3 Raghopur, and #4 Supaul Rail Base.',
      hiSpeech: 'अध्याय तीन, चार क्वाड ग्रिड और साइलेंट डिस्ट्रेस की पहचान: पहले क्वाड में कोसी का विशाल फैलाव देखिए। दूसरे क्वाड में नासा की नाइट सैटेलाइट पुष्टि करती है कि अठासी प्रतिशत बिजली गुल है। तीसरे क्वाड में सभी संचार टावर डूब चुके हैं और पूर्ण सन्नाटा है। चौथे क्वाड में वर्षा सिस्टम इन साइलेंट दियारा गांवों को प्राथमिकता देता है—नंबर एक पर प्रतापगंज दियारा, नंबर दो पर बीरपुर, नंबर तीन पर राघोपुर, और नंबर चार पर सुपौल रेल बेस।',
      estimatedSec: 36.0,
      enPhrases: [
        'QUAD 01 maps massive 120km avulsion channel across North Bihar',
        'QUAD 02 NASA Night Satellite captures total rural electrical blackout (-88%)',
        'QUAD 03 communication towers submerged with total cellular silence',
        'QUAD 04 VARSHA prioritizes stranded diara clusters: #1 Pratapganj, #2 Birpur, #3 Raghopur, #4 Supaul'
      ],
      hiKeywords: [
        ['पहले क्वाड', 'विशाल फैलाव'],
        ['दूसरे क्वाड', 'नाइट सैटेलाइट', 'नासा', 'अठासी', 'बिजली गुल'],
        ['तीसरे क्वाड', 'संचार टावर', 'डूब चुके', 'सन्नाटा'],
        ['चौथे क्वाड', 'वर्षा सिस्टम', 'प्राथमिकता', 'प्रतापगंज', 'बीरपुर', 'सुपौल']
      ]
    },
    {
      index: 3,
      number: 4,
      tag: 'ROADWAY CLOSURE',
      title: 'CHAPTER 04 — 5-SECOND SAFE WINDOW & ROADWAY CLOSURE',
      enText: 'CHAPTER 04 — ROADWAY SURGE WARNING: NH-57 corridor is currently passable, but avulsion torrent is cresting. 5-second countdown clock running — floodwater depth exceeding 0.8m limit. NH-57 route breached at 1.9m depth — ground vehicular movement terminated.',
      hiSpeech: 'अध्याय चार, सड़क मार्ग चेतावनी: नेशनल हाईवे सत्तावन अभी चालू है, लेकिन कोसी का सैलाब तेज़ी से फैल रहा है। यह सुरक्षित मार्ग अगले पांच सेकंड में डूबने वाला है।',
      warningHiSpeech: 'अध्याय चार, सड़क मार्ग चेतावनी: नेशनल हाईवे सत्तावन अभी चालू है, लेकिन कोसी का सैलाब तेज़ी से फैल रहा है। यह रास्ता अगले पांच सेकंड में डूबने वाला है।',
      warningEnText: 'CHAPTER 04 — ROADWAY SURGE WARNING: NH-57 corridor is currently passable, but avulsion torrent is cresting. This road will submerge in the next 5 seconds.',
      severedHiSpeech: 'समय समाप्त। नेशनल हाईवे सत्तावन पर एक दशमलव नौ मीटर पानी भर चुका है और संपर्क पूरी तरह टूट चुका है। जमीनी वाहन अब आगे नहीं जा सकते।',
      severedEnText: 'CHAPTER 04 — ROADWAY SEVERED (DEPTH 1.9M): Safe clearance limit breached. NH-57 corridor completely breached. Ground vehicular movement halted. Calculating alternate multi-modal routes.',
      estimatedSec: 18.0,
      enPhrases: [
        'NH-57 corridor is currently passable, but avulsion torrent is cresting',
        '5-second countdown clock running — floodwater depth exceeding 0.8m limit',
        'NH-57 route breached at 1.9m depth — ground vehicular movement terminated'
      ],
      hiKeywords: [
        ['नेशनल हाईवे', 'चालू', 'चेतावनी'],
        ['पांच सेकंड', 'सेकंड', 'डूबने'],
        ['समय समाप्त', 'पानी भर चुका', 'टूट चुका']
      ]
    },
    {
      index: 4,
      number: 5,
      tag: 'MULTI-MODAL REROUTE',
      title: 'CHAPTER 05 — MULTI-MODAL ALTERNATE CORRIDORS (RAILWAY, BOAT & AIRWAY)',
      enText: 'CHAPTER 05 — MULTI-MODAL ALTERNATE CORRIDORS: Railway corridor: East Central Railway emergency spurs mobilized. Waterway: NDRF 9th BN motorized boat armada through Birpur Canal. Airway: IAF Purnia heavy-lift air bridge to Birpur Embankment HLZ.',
      hiSpeech: 'अध्याय पांच, वैकल्पिक मल्टी-मॉडल रेस्क्यू मार्गों की खोज: सड़कें टूटने पर वर्षा सिस्टम तीन सुरक्षित मार्ग निकालता है—पहला, रेलवे कॉरिडोर और रिलीफ ट्रेन; दूसरा, बीरपुर नहर से एन.डी.आर.एफ. नौवीं बटालियन का बोट फ्लीट; और तीसरा, बीरपुर तटबंध के लिए वायुसेना का सीधा एयरलिफ्ट।',
      estimatedSec: 26.0,
      enPhrases: [
        'Railway corridor: East Central Railway emergency spurs mobilized',
        'Waterway: NDRF 9th BN motorized boat armada through Birpur Canal',
        'Airway: IAF Purnia heavy-lift air bridge to Birpur Embankment HLZ'
      ],
      hiKeywords: [
        ['रेलवे', 'कॉरिडोर', 'स्पूर', 'रिलीफ ट्रेन'],
        ['बीरपुर नहर', 'बोट', 'फ्लीट'],
        ['बीरपुर तटबंध', 'एयरलिफ्ट', 'वायुसेना', 'सीधा']
      ]
    },
    {
      index: 5,
      number: 6,
      tag: 'MISSION COMPLETE',
      title: 'CHAPTER 06 — 4-QUADRANT CONVERGENT RESCUE & MISSION COMPLETE',
      enText: 'CHAPTER 06 — 4-QUADRANT CONVERGENT RESCUE & MISSION COMPLETE: Joint rescue operations converging on Birpur Embankment Shelter. Highway breached — road evacuation convoy halted. Railway lines swept away — train evacuation halted. Motorized boats and air bridge complete rescue — Operation Koshi Complete. Jai Hind.',
      hiSpeech: 'अध्याय छह, मिशन पूरा हुआ—सुरक्षित शेल्टर कॉरिडोर लॉक हो चुका है। सभी राहत दल बीरपुर तटबंध की ओर अग्रसर हैं। सड़क कटने से वाहन रोके गए। रेलवे लाइन बहने से ट्रेन रोकी गई। एन.डी.आर.एफ. बोट्स और वायुसेना ने सभी नागरिकों को बीरपुर तटबंध सुरक्षित शेल्टर तक पहुंचाया। ऑपरेशन कोसी सफलता से पूरा हुआ। धन्यवाद, जय हिंद।',
      estimatedSec: 24.0,
      enPhrases: [
        'Joint rescue operations converging on Birpur Embankment Shelter',
        'Highway breached — road evacuation convoy halted',
        'Railway lines swept away — train evacuation halted',
        'Motorized boats and air bridge complete rescue — Operation Koshi Complete. Jai Hind'
      ],
      hiKeywords: [
        ['शेल्टर कॉरिडोर', 'बीरपुर तटबंध', 'अग्रसर'],
        ['सड़क कटने', 'वाहन रोके'],
        ['रेलवे लाइन बहने', 'ट्रेन रोकी'],
        ['सफलता से पूरा', 'ऑपरेशन', 'जय हिंद']
      ]
    }
  ]
};

export function getScenarioChapters(scenarioId: ScenarioId = 'teesta'): SimulationChapter[] {
  const normalizedId = (scenarioId as string) === 'periyar' ? 'kerala' : scenarioId;
  return SCENARIO_CHAPTERS[normalizedId] || SCENARIO_CHAPTERS.teesta;
}

export const CHAPTERS_DATA: SimulationChapter[] = getScenarioChapters('teesta');
export const SIMULATION_CHAPTERS: SimulationChapter[] = CHAPTERS_DATA;
export const TOTAL_SIMULATION_DURATION_SEC = CHAPTERS_DATA.reduce((sum, ch) => sum + ch.estimatedSec, 0);

export interface UseCaptionLockedDirectorOptions {
  scenarioId?: ScenarioId;
  initialChapter?: number;
}

export interface UseCaptionLockedDirectorReturn {
  currentChapterIndex: number; // 0 to 5
  currentChapter: SimulationChapter;
  chapterProgress: number; // 0.0 to 1.0 within active chapter
  activeChapterBeat: 1 | 2 | 3 | 4 | 5; // Active narrative beat within current chapter
  activeBeatIndex: number;              // 0 to 3 matching highlighted caption line 1:1
  activeChapterPhrases: string[];
  activeChapterPhrase: string;
  chapter1Stop: 1 | 2 | 3 | 4 | 5; // Backward compatibility alias
  simTimeSec: number;
  totalDurationSec: number;
  isSimulating: boolean;
  isPaused: boolean;
  isVoiceEnabled: boolean;
  isSpeaking: boolean;

  // Chapter 04 Special State Machine
  chapter4Phase: Chapter4Phase;
  roadCountdownSec: number; // 5 down to 0
  roadDepthM: number;       // 0.4 up to 1.9m
  isRoadStandby: boolean;
  isRoadCountdownActive: boolean;
  isRoadPermanentlySevered: boolean;

  // Chapter 05 Special State Machine
  revealedCorridors: RevealedCorridorsState;
  corridorDrawProgress: CorridorDrawProgressState;
  activeCorridorHighlight: CorridorHighlight;

  // General Controls
  chapters: SimulationChapter[];
  startSimulation: (fromChapter?: number) => void;
  pauseSimulation: () => void;
  resumeSimulation: () => void;
  togglePause: () => void;
  stopSimulation: () => void;
  seekToChapter: (chapterIdx: number) => void;
  seekTo: (seconds: number) => void;
  toggleVoice: () => void;

  // Backwards compatibility aliases
  currentBeatIndex: number;
  currentBeat: SimulationChapter;
  beatProgress: number;
  beats: SimulationChapter[];
}

// Minimum Chapter Dwell Formula: Ch 01 >= 25s, Ch 02 >= 25s, Ch 03 >= 35s, Ch 04 >= 17.5s, Ch 05 >= 25s, Ch 06 >= 23s
export const getMinChapterDwellMs = (idx: number): number => {
  if (idx === 0) return 25000;
  if (idx === 1) return 25000;
  if (idx === 2) return 35000;
  if (idx === 3) return 17500;
  if (idx === 4) return 25000;
  if (idx === 5) return 23000;
  return 20000;
};

export function useCaptionLockedDirector({
  scenarioId = 'teesta',
  initialChapter = 0
}: UseCaptionLockedDirectorOptions = {}): UseCaptionLockedDirectorReturn {
  const chapters = useMemo(() => getScenarioChapters(scenarioId), [scenarioId]);
  const totalDurationSec = useMemo(() => chapters.reduce((sum, ch) => sum + ch.estimatedSec, 0), [chapters]);

  const [chapterIdx, setChapterIdx] = useState<number>(initialChapter);
  const [chapterProgress, setChapterProgress] = useState<number>(0);
  const [activeChapterBeat, setActiveChapterBeat] = useState<1 | 2 | 3 | 4 | 5>(1);
  const activeChapterBeatRef = useRef<1 | 2 | 3 | 4 | 5>(1);

  const [accumulatedSec, setAccumulatedSec] = useState<number>(0);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // Chapter 04 State Machine
  const [chapter4Phase, setChapter4Phase] = useState<Chapter4Phase>('SPEAKING_WARNING');
  const [roadCountdownSec, setRoadCountdownSec] = useState<number>(5);
  const [roadDepthM, setRoadDepthM] = useState<number>(0.4);

  // Chapter 05 State Machine
  const [revealedCorridors, setRevealedCorridors] = useState<RevealedCorridorsState>({
    railway: false,
    boat: false,
    airway: false
  });
  const [corridorDrawProgress, setCorridorDrawProgress] = useState<CorridorDrawProgressState>({
    railway: 0,
    boat: 0,
    airway: 0
  });
  const [activeCorridorHighlight, setActiveCorridorHighlight] = useState<CorridorHighlight>(null);

  // References
  const chaptersRef = useRef<SimulationChapter[]>(chapters);
  chaptersRef.current = chapters;
  const prevScenarioIdRef = useRef<ScenarioId>(scenarioId);

  const chapterIdxRef = useRef<number>(initialChapter);
  chapterIdxRef.current = chapterIdx;

  const isSimulatingRef = useRef<boolean>(false);
  isSimulatingRef.current = isSimulating;

  const isPausedRef = useRef<boolean>(false);
  isPausedRef.current = isPaused;

  const isVoiceEnabledRef = useRef<boolean>(true);
  isVoiceEnabledRef.current = isVoiceEnabled;

  const chapter4PhaseRef = useRef<Chapter4Phase>('SPEAKING_WARNING');
  chapter4PhaseRef.current = chapter4Phase;

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const countdownIntervalRef = useRef<any>(null);
  const countdownStartMsRef = useRef<number>(0);
  const countdownRemainingMsRef = useRef<number>(5000);
  const settleTimeoutRef = useRef<any>(null);
  const fallbackTimerRef = useRef<any>(null);
  const rafIdRef = useRef<number | null>(null);
  const chapterStartTimeRef = useRef<number>(0);
  const pauseTimeRef = useRef<number>(0);
  const lastRafTimeRef = useRef<number | null>(null);
  const accumulatedSecRef = useRef<number>(0);
  const drawStartTimesRef = useRef<{ railway: number; boat: number; airway: number }>({
    railway: 0,
    boat: 0,
    airway: 0
  });

  // Clear timers helper
  const clearActiveTimers = useCallback(() => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (settleTimeoutRef.current) {
      clearTimeout(settleTimeoutRef.current);
      settleTimeoutRef.current = null;
    }
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const stopAudio = useCallback(() => {
    clearActiveTimers();
    cancelActiveSpeech();
    setIsSpeaking(false);
  }, [clearActiveTimers]);

  // Advance to next chapter safely
  const advanceToNextChapter = useCallback(() => {
    if (!isSimulatingRef.current) return;
    const currentChapters = chaptersRef.current;
    const nextIdx = chapterIdxRef.current + 1;

    if (nextIdx < currentChapters.length) {
      setChapterIdx(nextIdx);
      chapterIdxRef.current = nextIdx;
      setChapterProgress(0);
      setActiveChapterBeat(1);
      activeChapterBeatRef.current = 1;
      setActiveCorridorHighlight(null);
      chapterStartTimeRef.current = performance.now();
      lastRafTimeRef.current = null;

      if (nextIdx === 3) {
        setChapter4Phase('SPEAKING_WARNING');
        chapter4PhaseRef.current = 'SPEAKING_WARNING';
        setRoadCountdownSec(5);
        setRoadDepthM(0.4);
      } else if (nextIdx > 3) {
        setChapter4Phase('ROAD_SEVERED');
        chapter4PhaseRef.current = 'ROAD_SEVERED';
        setRoadCountdownSec(0);
        setRoadDepthM(1.9);
      }

      if (nextIdx === 4) {
        setRevealedCorridors({ railway: false, boat: false, airway: false });
        setCorridorDrawProgress({ railway: 0, boat: 0, airway: 0 });
        drawStartTimesRef.current = { railway: 0, boat: 0, airway: 0 };
      } else if (nextIdx > 4) {
        setRevealedCorridors({ railway: true, boat: true, airway: true });
        setCorridorDrawProgress({ railway: 1.0, boat: 1.0, airway: 1.0 });
      }
    } else {
      // Completed last chapter (Chapter 06)
      setIsPaused(true);
      setChapterProgress(1.0);
      setActiveChapterBeat(4);
      activeChapterBeatRef.current = 4;
    }
  }, []);

  // Stage A: Phase 4.2 Countdown Clock (Triggered strictly inside onend of Warning)
  const startRoadCountdownClock = useCallback(() => {
    clearActiveTimers();
    setChapter4Phase('COUNTDOWN_ACTIVE');
    chapter4PhaseRef.current = 'COUNTDOWN_ACTIVE';
    setActiveChapterBeat(2);
    activeChapterBeatRef.current = 2;
    countdownStartMsRef.current = performance.now();
    countdownRemainingMsRef.current = 5000;
    setRoadCountdownSec(5);
    setRoadDepthM(0.4);

    countdownIntervalRef.current = setInterval(() => {
      if (isPausedRef.current) return;
      const now = performance.now();
      const elapsedMs = now - countdownStartMsRef.current;
      const remainingSec = Math.max(0, Math.ceil((5000 - elapsedMs) / 1000));
      const depth = Math.min(1.9, Math.max(0.4, 0.4 + (elapsedMs / 5000) * 1.5));

      setRoadCountdownSec(remainingSec);
      setRoadDepthM(parseFloat(depth.toFixed(1)));

      if (elapsedMs >= 5000) {
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        setRoadCountdownSec(0);
        setRoadDepthM(1.9);
        triggerRoadSeveredAnnouncement();
      }
    }, 100);
  }, [clearActiveTimers]);

  // Stage A: Phase 4.3 Trigger Road Severed Closing Speech
  const triggerRoadSeveredAnnouncement = useCallback(() => {
    setChapter4Phase('ROAD_SEVERED');
    chapter4PhaseRef.current = 'ROAD_SEVERED';
    setActiveChapterBeat(3);
    activeChapterBeatRef.current = 3;

    const currentChapters = chaptersRef.current;
    const chapter = currentChapters[3];
    const textToSpeak = chapter?.severedHiSpeech || 'समय समाप्त। सड़क पर एक दशमलव नौ मीटर पानी भर चुका है और नेशनल हाईवे पूरी तरह बंद हो चुका है।';

    if (typeof window === 'undefined' || !window.speechSynthesis || !isVoiceEnabledRef.current) {
      fallbackTimerRef.current = setTimeout(() => {
        advanceToNextChapter();
      }, 5500);
      return;
    }

    const handle: SpeechQueueHandle = speakQueuedText(textToSpeak, {
      onStart: () => {
        setIsSpeaking(true);
      },
      onEnd: () => {
        setIsSpeaking(false);
        if (!isSimulatingRef.current || isPausedRef.current) return;
        settleTimeoutRef.current = setTimeout(() => {
          advanceToNextChapter();
        }, 900);
      },
      onError: () => {
        setIsSpeaking(false);
        fallbackTimerRef.current = setTimeout(() => {
          advanceToNextChapter();
        }, 1000);
      }
    }, chapter?.severedEnText || 'Time expired. Road submerged under 1.9 meters of water and completely severed.');
    void handle;
  }, [advanceToNextChapter]);

  // Speak Current Chapter with Universal Boundary Cue Sync
  const speakCurrentChapter = useCallback((index: number) => {
    clearActiveTimers();
    setActiveCorridorHighlight(null);
    setActiveChapterBeat(1);
    activeChapterBeatRef.current = 1;

    const currentChapters = chaptersRef.current;
    const chapter = currentChapters[index];
    if (!chapter || !isSimulatingRef.current) return;

    // Special Stage A: Chapter 04 (5s Road Countdown) Handling
    if (index === 3) {
      setChapter4Phase('SPEAKING_WARNING');
      chapter4PhaseRef.current = 'SPEAKING_WARNING';
      setRoadCountdownSec(5);
      setRoadDepthM(0.4);

      const warningText = chapter.warningHiSpeech || chapter.hiSpeech;

      if (typeof window === 'undefined' || !window.speechSynthesis || !isVoiceEnabledRef.current) {
        fallbackTimerRef.current = setTimeout(() => {
          startRoadCountdownClock();
        }, 6500);
        return;
      }

      speakQueuedText(warningText, {
        onStart: () => {
          setIsSpeaking(true);
        },
        onEnd: () => {
          setIsSpeaking(false);
          if (!isSimulatingRef.current || isPausedRef.current) return;
          startRoadCountdownClock();
        },
        onError: () => {
          setIsSpeaking(false);
          startRoadCountdownClock();
        }
      }, chapter.warningEnText || chapter.enText);
      return;
    }

    // Chapters 01, 02, 03, 05, 06 Handling
    const textToSpeak = chapter.hiSpeech;

    if (typeof window === 'undefined' || !window.speechSynthesis || !isVoiceEnabledRef.current) {
      const minDwell = getMinChapterDwellMs(index);
      const dwellMs = Math.max((chapter.estimatedSec + 0.8) * 1000, minDwell + 800);
      fallbackTimerRef.current = setTimeout(() => {
        advanceToNextChapter();
      }, dwellMs);
      return;
    }

    speakQueuedText(textToSpeak, {
      onStart: () => {
        setIsSpeaking(true);
      },
      onBoundary: (globalCharIndex: number) => {
        const spokenSegment = textToSpeak.slice(Math.max(0, globalCharIndex - 4), globalCharIndex + 26);

        const currentChapterData = currentChapters[index];
        if (currentChapterData?.hiKeywords) {
          for (let b = currentChapterData.hiKeywords.length - 1; b >= 0; b--) {
            const keywords = currentChapterData.hiKeywords[b];
            if (keywords.some(kw => spokenSegment.includes(kw))) {
              const beatNum = (b + 1) as 1 | 2 | 3 | 4 | 5;
              if (beatNum > activeChapterBeatRef.current) {
                activeChapterBeatRef.current = beatNum;
                setActiveChapterBeat(beatNum);

                // Chapter 05 progressive route triggers
                if (index === 4) {
                  if (beatNum === 1) {
                    setRevealedCorridors(prev => ({ ...prev, railway: true }));
                    setActiveCorridorHighlight('railway');
                    if (!drawStartTimesRef.current.railway) drawStartTimesRef.current.railway = performance.now();
                  } else if (beatNum === 2) {
                    setRevealedCorridors(prev => ({ ...prev, boat: true }));
                    setActiveCorridorHighlight('boat');
                    if (!drawStartTimesRef.current.boat) drawStartTimesRef.current.boat = performance.now();
                  } else if (beatNum === 3) {
                    setRevealedCorridors(prev => ({ ...prev, airway: true }));
                    setActiveCorridorHighlight('airway');
                    if (!drawStartTimesRef.current.airway) drawStartTimesRef.current.airway = performance.now();
                  }
                }
              }
              break;
            }
          }
        }
      },
      onEnd: () => {
        setIsSpeaking(false);
        if (!isSimulatingRef.current || isPausedRef.current) return;
        const elapsed = performance.now() - chapterStartTimeRef.current;
        const remainingDwell = Math.max(0, getMinChapterDwellMs(index) - elapsed);
        settleTimeoutRef.current = setTimeout(() => {
          advanceToNextChapter();
        }, remainingDwell + 900);
      },
      onError: (e) => {
        console.warn('SpeechSynthesis error:', e);
        setIsSpeaking(false);
        fallbackTimerRef.current = setTimeout(() => {
          advanceToNextChapter();
        }, 2000);
      }
    }, chapter.enText);
  }, [clearActiveTimers, advanceToNextChapter, startRoadCountdownClock]);

  // Trigger speech whenever chapter changes
  useEffect(() => {
    if (isSimulating && !isPaused) {
      chapterStartTimeRef.current = performance.now();
      const delayMs = chapterIdx === 0 ? 400 : 50;
      const timer = setTimeout(() => {
        speakCurrentChapter(chapterIdx);
      }, delayMs);
      return () => clearTimeout(timer);
    }
  }, [chapterIdx, isSimulating, isPaused, speakCurrentChapter]);

  // Master 60fps RAF Clock for Smooth Telemetry, Equations and Laser Route Draw-In
  useEffect(() => {
    if (!isSimulating || isPaused) {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      lastRafTimeRef.current = null;
      return;
    }

    const currentTotalDuration = chaptersRef.current.reduce((sum, ch) => sum + ch.estimatedSec, 0);

    const tick = (now: number) => {
      if (lastRafTimeRef.current === null) {
        lastRafTimeRef.current = now;
      }
      const deltaSec = (now - lastRafTimeRef.current) / 1000;
      lastRafTimeRef.current = now;

      accumulatedSecRef.current = Math.min(currentTotalDuration, accumulatedSecRef.current + deltaSec);
      setAccumulatedSec(accumulatedSecRef.current);

      const currentChapter = chaptersRef.current[chapterIdxRef.current];
      if (currentChapter) {
        const elapsed = (now - chapterStartTimeRef.current) / 1000;
        const progress = Math.min(1.0, Math.max(0.0, elapsed / currentChapter.estimatedSec));
        setChapterProgress(progress);

        // Fallback narrative beat calculation accurately calibrated to new 156.0s master timeline
        let fallbackBeat: 1 | 2 | 3 | 4 | 5 = 1;
        if (chapterIdxRef.current === 0) {
          // Chapter 01 (5 beats, 26s: 0-6s, 6-12s, 12-18s, 18-22s, 22-26s)
          fallbackBeat = progress >= 0.84 ? 5 : progress >= 0.69 ? 4 : progress >= 0.46 ? 3 : progress >= 0.23 ? 2 : 1;
        } else if (chapterIdxRef.current === 1) {
          // Chapter 02 (4 beats, 26s: 0-6s, 6-16s, 16-21s, 21-26s)
          fallbackBeat = progress >= 0.80 ? 4 : progress >= 0.61 ? 3 : progress >= 0.23 ? 2 : 1;
        } else if (chapterIdxRef.current === 2) {
          // Chapter 03 (4 beats, 36s: 0-6s, 6-13s, 13-20s, 20-36s for Priority Rescue Queue)
          fallbackBeat = progress >= 0.55 ? 4 : progress >= 0.36 ? 3 : progress >= 0.16 ? 2 : 1;
        } else if (chapterIdxRef.current === 3) {
          // Chapter 04 (3 beats, 18s: 0-7s, 7-13s, 13-18s)
          fallbackBeat = progress >= 0.72 ? 3 : progress >= 0.38 ? 2 : 1;
        } else if (chapterIdxRef.current === 4) {
          // Chapter 05 (3 beats, 26s: 0-9s, 9-18s, 18-26s)
          fallbackBeat = progress >= 0.69 ? 3 : progress >= 0.34 ? 2 : 1;
        } else {
          // Chapter 06 (4 beats, 24s: 0-5s, 5-10s, 10-15s, 15-24s)
          fallbackBeat = progress >= 0.62 ? 4 : progress >= 0.41 ? 3 : progress >= 0.20 ? 2 : 1;
        }

        if (fallbackBeat > activeChapterBeatRef.current) {
          activeChapterBeatRef.current = fallbackBeat;
          setActiveChapterBeat(fallbackBeat);
        }

        // Stage B: Chapter 05 progressive laser route draw-in
        if (chapterIdxRef.current === 4) {
          if (activeChapterBeatRef.current >= 3) {
            setRevealedCorridors(prev => ({ ...prev, airway: true }));
            setActiveCorridorHighlight('airway');
            if (!drawStartTimesRef.current.airway) drawStartTimesRef.current.airway = now;
          } else if (activeChapterBeatRef.current >= 2) {
            setRevealedCorridors(prev => ({ ...prev, boat: true }));
            setActiveCorridorHighlight('boat');
            if (!drawStartTimesRef.current.boat) drawStartTimesRef.current.boat = now;
          } else {
            setRevealedCorridors(prev => ({ ...prev, railway: true }));
            setActiveCorridorHighlight('railway');
            if (!drawStartTimesRef.current.railway) drawStartTimesRef.current.railway = now;
          }

          const calcDraw = (startTime: number) => {
            if (!startTime) return 0;
            return Math.min(1.0, Math.max(0, (now - startTime) / 1600));
          };

          setCorridorDrawProgress({
            railway: calcDraw(drawStartTimesRef.current.railway),
            boat: calcDraw(drawStartTimesRef.current.boat),
            airway: calcDraw(drawStartTimesRef.current.airway)
          });
        }
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [isSimulating, isPaused]);

  // Pause / Resume Synchronization
  useEffect(() => {
    if (!isSimulating) return;

    if (isPaused) {
      pauseTimeRef.current = performance.now();
      clearActiveTimers();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        try {
          window.speechSynthesis.pause();
        } catch (e) {}
      }
      setIsSpeaking(false);
    } else {
      if (pauseTimeRef.current > 0) {
        const pauseDuration = performance.now() - pauseTimeRef.current;
        chapterStartTimeRef.current += pauseDuration;
        if (countdownStartMsRef.current > 0) {
          countdownStartMsRef.current += pauseDuration;
        }
        pauseTimeRef.current = 0;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        try {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            setIsSpeaking(true);
          } else {
            speakCurrentChapter(chapterIdxRef.current);
          }
        } catch (e) {
          speakCurrentChapter(chapterIdxRef.current);
        }
      }
    }
  }, [isPaused, isSimulating, clearActiveTimers, speakCurrentChapter]);

  // Full Simulation Reset & Restart when active scenarioId changes
  useEffect(() => {
    if (prevScenarioIdRef.current === scenarioId) return;
    prevScenarioIdRef.current = scenarioId;

    stopAudio();
    setChapterIdx(0);
    chapterIdxRef.current = 0;
    setChapterProgress(0);
    setActiveChapterBeat(1);
    activeChapterBeatRef.current = 1;
    setAccumulatedSec(0);
    accumulatedSecRef.current = 0;
    setActiveCorridorHighlight(null);
    setChapter4Phase('SPEAKING_WARNING');
    chapter4PhaseRef.current = 'SPEAKING_WARNING';
    setRoadCountdownSec(5);
    setRoadDepthM(0.4);
    setRevealedCorridors({ railway: false, boat: false, airway: false });
    setCorridorDrawProgress({ railway: 0, boat: 0, airway: 0 });
    drawStartTimesRef.current = { railway: 0, boat: 0, airway: 0 };
    chapterStartTimeRef.current = performance.now();
    lastRafTimeRef.current = null;
    setIsPaused(false);

    if (isSimulatingRef.current) {
      speakCurrentChapter(0);
    }
  }, [scenarioId, stopAudio, speakCurrentChapter]);

  // Controls
  const startSimulation = useCallback((fromChapter: number = 0) => {
    stopAudio();
    const currentChapters = chaptersRef.current;
    const startIdx = Math.max(0, Math.min(currentChapters.length - 1, fromChapter));
    setChapterIdx(startIdx);
    chapterIdxRef.current = startIdx;
    setChapterProgress(0);
    setActiveChapterBeat(1);
    activeChapterBeatRef.current = 1;
    setActiveCorridorHighlight(null);
    chapterStartTimeRef.current = performance.now();
    lastRafTimeRef.current = null;

    if (startIdx === 3) {
      setChapter4Phase('SPEAKING_WARNING');
      chapter4PhaseRef.current = 'SPEAKING_WARNING';
      setRoadCountdownSec(5);
      setRoadDepthM(0.4);
    } else if (startIdx > 3) {
      setChapter4Phase('ROAD_SEVERED');
      chapter4PhaseRef.current = 'ROAD_SEVERED';
      setRoadCountdownSec(0);
      setRoadDepthM(1.9);
    } else {
      setChapter4Phase('SPEAKING_WARNING');
      chapter4PhaseRef.current = 'SPEAKING_WARNING';
      setRoadCountdownSec(5);
      setRoadDepthM(0.4);
    }

    if (startIdx === 4) {
      setRevealedCorridors({ railway: false, boat: false, airway: false });
      setCorridorDrawProgress({ railway: 0, boat: 0, airway: 0 });
      drawStartTimesRef.current = { railway: 0, boat: 0, airway: 0 };
    } else if (startIdx > 4) {
      setRevealedCorridors({ railway: true, boat: true, airway: true });
      setCorridorDrawProgress({ railway: 1.0, boat: 1.0, airway: 1.0 });
    }

    let baseSec = 0;
    for (let i = 0; i < startIdx; i++) {
      baseSec += currentChapters[i].estimatedSec;
    }
    accumulatedSecRef.current = baseSec;
    setAccumulatedSec(baseSec);

    setIsPaused(false);
    setIsSimulating(true);
  }, [stopAudio]);

  const pauseSimulation = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resumeSimulation = useCallback(() => {
    setIsPaused(false);
  }, []);

  const togglePause = useCallback(() => {
    setIsPaused(prev => !prev);
  }, []);

  const stopSimulation = useCallback(() => {
    stopAudio();
    setIsSimulating(false);
    setIsPaused(false);
    setChapterIdx(0);
    chapterIdxRef.current = 0;
    setChapterProgress(0);
    setActiveChapterBeat(1);
    activeChapterBeatRef.current = 1;
    setAccumulatedSec(0);
    accumulatedSecRef.current = 0;
    setActiveCorridorHighlight(null);
    setChapter4Phase('SPEAKING_WARNING');
    setRoadCountdownSec(5);
    setRoadDepthM(0.4);
    setRevealedCorridors({ railway: false, boat: false, airway: false });
    setCorridorDrawProgress({ railway: 0, boat: 0, airway: 0 });
  }, [stopAudio]);

  const seekToChapter = useCallback((targetIdx: number) => {
    const currentChapters = chaptersRef.current;
    const clamped = Math.max(0, Math.min(currentChapters.length - 1, targetIdx));
    stopAudio();
    setChapterIdx(clamped);
    chapterIdxRef.current = clamped;
    setChapterProgress(0);
    setActiveChapterBeat(1);
    activeChapterBeatRef.current = 1;
    setActiveCorridorHighlight(null);
    chapterStartTimeRef.current = performance.now();
    lastRafTimeRef.current = null;

    if (clamped === 3) {
      setChapter4Phase('SPEAKING_WARNING');
      setRoadCountdownSec(5);
      setRoadDepthM(0.4);
    } else if (clamped > 3) {
      setChapter4Phase('ROAD_SEVERED');
      setRoadCountdownSec(0);
      setRoadDepthM(1.9);
    }

    if (clamped === 4) {
      setRevealedCorridors({ railway: false, boat: false, airway: false });
      setCorridorDrawProgress({ railway: 0, boat: 0, airway: 0 });
      drawStartTimesRef.current = { railway: 0, boat: 0, airway: 0 };
    } else if (clamped > 4) {
      setRevealedCorridors({ railway: true, boat: true, airway: true });
      setCorridorDrawProgress({ railway: 1.0, boat: 1.0, airway: 1.0 });
    }

    let baseSec = 0;
    for (let i = 0; i < clamped; i++) {
      baseSec += currentChapters[i].estimatedSec;
    }
    accumulatedSecRef.current = baseSec;
    setAccumulatedSec(baseSec);
  }, [stopAudio]);

  const seekTo = useCallback((seconds: number) => {
    const currentChapters = chaptersRef.current;
    const currentTotal = currentChapters.reduce((sum, ch) => sum + ch.estimatedSec, 0);
    const targetSec = Math.max(0, Math.min(currentTotal, seconds));

    stopAudio();
    let accumulated = 0;
    let foundIdx = 0;
    let frac = 0;

    for (let i = 0; i < currentChapters.length; i++) {
      const dur = currentChapters[i].estimatedSec;
      if (accumulated + dur > targetSec || i === currentChapters.length - 1) {
        foundIdx = i;
        frac = dur > 0 ? (targetSec - accumulated) / dur : 0;
        break;
      }
      accumulated += dur;
    }

    setChapterIdx(foundIdx);
    chapterIdxRef.current = foundIdx;
    setChapterProgress(frac);
    let calculatedBeat: 1 | 2 | 3 | 4 | 5 = 1;
    if (foundIdx === 0) {
      calculatedBeat = frac >= 0.84 ? 5 : frac >= 0.69 ? 4 : frac >= 0.46 ? 3 : frac >= 0.23 ? 2 : 1;
    } else if (foundIdx === 1) {
      calculatedBeat = frac >= 0.80 ? 4 : frac >= 0.61 ? 3 : frac >= 0.23 ? 2 : 1;
    } else if (foundIdx === 2) {
      calculatedBeat = frac >= 0.55 ? 4 : frac >= 0.36 ? 3 : frac >= 0.16 ? 2 : 1;
    } else if (foundIdx === 3) {
      calculatedBeat = frac >= 0.72 ? 3 : frac >= 0.38 ? 2 : 1;
    } else if (foundIdx === 4) {
      calculatedBeat = frac >= 0.69 ? 3 : frac >= 0.34 ? 2 : 1;
    } else {
      calculatedBeat = frac >= 0.62 ? 4 : frac >= 0.41 ? 3 : frac >= 0.20 ? 2 : 1;
    }
    setActiveChapterBeat(calculatedBeat);
    activeChapterBeatRef.current = calculatedBeat;

    setAccumulatedSec(targetSec);
    accumulatedSecRef.current = targetSec;
    chapterStartTimeRef.current = performance.now() - (frac * (currentChapters[foundIdx]?.estimatedSec || 26.0) * 1000);
  }, [stopAudio]);

  const toggleVoice = useCallback(() => {
    setIsVoiceEnabled(prev => {
      const next = !prev;
      if (!next && typeof window !== 'undefined' && window.speechSynthesis) {
        try {
          window.speechSynthesis.cancel();
        } catch (e) {}
        setIsSpeaking(false);
      }
      return next;
    });
  }, []);

  const activeChapterData = useMemo(() => {
    const base = chapters[chapterIdx] || chapters[0];
    if (chapterIdx === 3) {
      if (chapter4Phase === 'SPEAKING_WARNING') {
        return {
          ...base,
          enText: base.warningEnText || base.enText
        };
      } else if (chapter4Phase === 'COUNTDOWN_ACTIVE') {
        return {
          ...base,
          enText: `⏱ 5-SECOND COUNTDOWN IN PROGRESS: Road clearance approaching 0.8m critical submersion limit (Depth: ${roadDepthM}m). Time remaining: 0${roadCountdownSec}s.`
        };
      } else {
        return {
          ...base,
          enText: base.severedEnText || 'CHAPTER 04 — ROADWAY SEVERED (DEPTH 1.9M): Safe clearance limit breached. Ground evacuation window expired. Highway completely submerged. Ground convoys halted. Calculating alternate multi-modal routes.'
        };
      }
    }
    return base;
  }, [chapters, chapterIdx, chapter4Phase, roadCountdownSec, roadDepthM]);

  const isRoadStandby = chapterIdx === 3 && chapter4Phase === 'SPEAKING_WARNING';
  const isRoadCountdownActive = chapterIdx === 3 && chapter4Phase === 'COUNTDOWN_ACTIVE';
  const isRoadPermanentlySevered = chapterIdx > 3 || (chapterIdx === 3 && chapter4Phase === 'ROAD_SEVERED');

  const activePhrases = useMemo(() => {
    return activeChapterData.enPhrases && activeChapterData.enPhrases.length > 0
      ? activeChapterData.enPhrases
      : [activeChapterData.enText];
  }, [activeChapterData]);

  const activePhraseIndex = Math.min(activePhrases.length - 1, activeChapterBeat - 1);
  const activePhrase = activePhrases[activePhraseIndex] || '';

  return {
    currentChapterIndex: chapterIdx,
    currentChapter: activeChapterData,
    chapterProgress,
    activeChapterBeat,
    activeBeatIndex: activePhraseIndex,
    activeChapterPhrases: activePhrases,
    activeChapterPhrase: activePhrase,
    chapter1Stop: activeChapterBeat, // Backward compatibility alias
    simTimeSec: accumulatedSec,
    totalDurationSec,
    isSimulating,
    isPaused,
    isVoiceEnabled,
    isSpeaking,

    // Chapter 04 Special State Machine
    chapter4Phase,
    roadCountdownSec,
    roadDepthM,
    isRoadStandby,
    isRoadCountdownActive,
    isRoadPermanentlySevered,

    // Chapter 05 Special State Machine
    revealedCorridors,
    corridorDrawProgress,
    activeCorridorHighlight,

    // General Controls
    chapters,
    startSimulation,
    pauseSimulation,
    resumeSimulation,
    togglePause,
    stopSimulation,
    seekToChapter,
    seekTo,
    toggleVoice,

    // Backwards compatibility aliases
    currentBeatIndex: chapterIdx,
    currentBeat: activeChapterData,
    beatProgress: chapterProgress,
    beats: chapters
  };
}

export default useCaptionLockedDirector;
