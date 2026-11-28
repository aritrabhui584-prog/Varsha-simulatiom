/**
 * Phrase-by-Phrase Narration Synchronization Hook & Engine for VARSHA
 * (National Disaster Response & Satellite Triage Grid // NDMA · NDRF)
 * 
 * Guarantees strict event-driven synchronization between the spoken Hindi neural
 * voiceover (`Microsoft Swara Online (Natural)`), on-screen English captions, and
 * high-precision Mapbox GL vector cartography & WebGL animations.
 * 
 * Rules:
 * 1. Global Rule: At chapter start, all new features start at opacity: 0 (progress: 0).
 * 2. As each phrase is spoken, the active phrase highlights in the Live Briefing Panel
 *    (emerald border) and triggers a 1,400ms progressive draw-in / camera pan.
 * 3. Never reveals upcoming features early; keeps previously revealed features visible.
 */

import { useCaptionLockedDirector, UseCaptionLockedDirectorOptions, UseCaptionLockedDirectorReturn } from './useCaptionLockedDirector';

export interface PhraseCue {
  chapterIndex: number;
  phraseIndex: number; // 0-based
  beatNumber: number;  // 1-based (1 to 5)
  enText: string;
  isCompleted: boolean;
  isActive: boolean;
}

export function usePhraseLockedHighlight(options?: UseCaptionLockedDirectorOptions): UseCaptionLockedDirectorReturn {
  return useCaptionLockedDirector(options);
}

export * from './useCaptionLockedDirector';
export default usePhraseLockedHighlight;
