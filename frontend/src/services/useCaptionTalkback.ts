import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { CHAPTERS_DATA, SimulationChapter } from './useSpeechDrivenSimulation';

export type CaptionSegment = SimulationChapter;
export const CAPTION_SEGMENTS: CaptionSegment[] = CHAPTERS_DATA;

export function getScenarioCaptionSegments(_scenarioId: string = 'teesta'): CaptionSegment[] {
  return CHAPTERS_DATA;
}

export interface UseCaptionTalkbackOptions {
  simTimeSec: number;
  isSimulating: boolean;
  isPaused: boolean;
  isVoiceEnabled: boolean;
  scenarioId?: string;
  onToggleVoice?: () => void;
}

export interface UseCaptionTalkbackReturn {
  isSpeaking: boolean;
  activeSegment: CaptionSegment;
  activeSegmentId: string | null;
  stopAudio: () => void;
}

/**
 * Select the highest-quality neural Hindi female voice available on Windows/Edge/Chrome:
 * 1. Microsoft Swara Online (Natural) - Hindi (India) (Edge / Windows 11 neural female voice)
 * 2. Microsoft Swara - Hindi (India) (Desktop Windows female voice)
 * 3. Google हिन्दी (Chrome neural Hindi female voice)
 * 4. Any voice with lang.startsWith('hi') and female/natural signature
 * 5. Any voice matching 'hi-IN' or 'hi'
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

export function useCaptionTalkback({
  simTimeSec,
  isSimulating,
  isPaused,
  isVoiceEnabled,
  scenarioId = 'teesta'
}: UseCaptionTalkbackOptions): UseCaptionTalkbackReturn {
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const segments = useMemo(() => CHAPTERS_DATA, []);

  // Compute active chapter based on estimated durations
  let accumulated = 0;
  let activeIdx = 0;
  for (let i = 0; i < segments.length; i++) {
    if (simTimeSec < accumulated + segments[i].estimatedSec) {
      activeIdx = i;
      break;
    }
    accumulated += segments[i].estimatedSec;
    activeIdx = i;
  }

  const activeSegment = segments[activeIdx] || segments[0];

  const stopAudio = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    setIsSpeaking(false);
  }, []);

  return {
    isSpeaking,
    activeSegment,
    activeSegmentId: `chapter_${activeSegment.number}`,
    stopAudio
  };
}
