import { 
  useCueLockedSimulation, 
  UseCueLockedSimulationOptions, 
  UseCueLockedSimulationReturn,
  SimulationChapter,
  CHAPTERS_DATA,
  TOTAL_SIMULATION_DURATION_SEC,
  CorridorHighlight,
  findHindiFemaleVoice
} from './useCueLockedSimulation';

export { 
  useCueLockedSimulation,
  useCueLockedSimulation as useSpeechDrivenSimulation,
  CHAPTERS_DATA,
  TOTAL_SIMULATION_DURATION_SEC,
  findHindiFemaleVoice
};

export type { CorridorHighlight };
export type SimulationBeat = SimulationChapter;

export interface UseSimulationDirectorOptions extends UseCueLockedSimulationOptions {}
export interface UseSimulationDirectorReturn extends UseCueLockedSimulationReturn {}

export const CUBIC_BEZIER_EASING = (t: number): number => {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

export function interpolatePartialLine(coords: [number, number][], progress: number): [number, number][] {
  if (!coords || coords.length === 0) return [];
  if (coords.length === 1 || progress <= 0) return [coords[0], coords[0]];
  if (progress >= 1.0) return coords;

  const totalSegments = coords.length - 1;
  const targetFloat = progress * totalSegments;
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

export function useSimulationDirector(options: UseSimulationDirectorOptions): UseSimulationDirectorReturn {
  return useCueLockedSimulation(options);
}
