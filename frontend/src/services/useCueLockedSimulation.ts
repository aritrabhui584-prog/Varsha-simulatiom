/**
 * VARSHA (NDMA · NDRF Tactical Satellite Grid)
 * Event-Driven Cue-Locked Simulation Engine
 * Re-exports the authoritative implementation from useCaptionLockedDirector
 * Guarantees zero-cut speech lock, 5s roadway countdown triggered strictly onend,
 * sequential narrative phrase segmentation, and real-time visual-to-voice synchronization.
 */

export * from './useCaptionLockedDirector';
export { useCaptionLockedDirector as useCueLockedSimulation } from './useCaptionLockedDirector';
export { useCaptionLockedDirector as useSpeechDrivenSimulation } from './useCaptionLockedDirector';
export type {
  UseCaptionLockedDirectorOptions as UseCueLockedSimulationOptions,
  UseCaptionLockedDirectorReturn as UseCueLockedSimulationReturn
} from './useCaptionLockedDirector';
export default useCaptionLockedDirector;
import { useCaptionLockedDirector } from './useCaptionLockedDirector';
