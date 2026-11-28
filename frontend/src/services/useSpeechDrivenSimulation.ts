/**
 * VARSHA (NDMA · NDRF Tactical Satellite Grid)
 * Re-export upgraded Event-Driven Cue-Locked Simulation Engine
 * Guarantees zero-cut speech lock, 5s roadway countdown triggered strictly onend,
 * and sequential rescue source reveals on spoken word boundaries.
 */

export * from './useCaptionLockedDirector';
export { useCaptionLockedDirector as useSpeechDrivenSimulation } from './useCaptionLockedDirector';
export { useCaptionLockedDirector as useCueLockedSimulation } from './useCaptionLockedDirector';
export default useCaptionLockedDirector;
import { useCaptionLockedDirector } from './useCaptionLockedDirector';
