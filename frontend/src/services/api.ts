import { 
  DashboardOverview, 
  Village, 
  RoadFeatureCollection, 
  ReliefCenter, 
  FloodScenario, 
  SatelliteObservationPayload 
} from '../types';

const ENV_BASE = (import.meta as any).env?.VITE_API_BASE_URL;
const NORMALIZED_BASE = ENV_BASE
  ? (ENV_BASE.startsWith('http://') || ENV_BASE.startsWith('https://') ? ENV_BASE : `https://${ENV_BASE}`)
  : '';
const API_BASE = NORMALIZED_BASE ? `${NORMALIZED_BASE.replace(/\/$/, '')}/api` : '/api';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(endpoint: string): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new ApiError(`Failed fetching ${endpoint}: ${res.statusText}`, res.status);
    }
    return (await res.json()) as T;
  } catch (err: any) {
    console.error(`[API Network Error] ${endpoint}:`, err);
    throw err;
  }
}

export const apiService = {
  getOverview: (): Promise<DashboardOverview> => request<DashboardOverview>('/dashboard/overview'),
  getVillages: (params?: { district?: string; exposure?: string; is_isolated?: boolean; blackout?: boolean }): Promise<Village[]> => {
    const query = new URLSearchParams();
    if (params?.district) query.set('district', params.district);
    if (params?.exposure) query.set('exposure', params.exposure);
    if (params?.is_isolated !== undefined) query.set('is_isolated', String(params.is_isolated));
    if (params?.blackout !== undefined) query.set('blackout', String(params.blackout));
    const qs = query.toString() ? `?${query.toString()}` : '';
    return request<Village[]>(`/villages${qs}`);
  },
  getVillageById: (id: string): Promise<Village> => request<Village>(`/villages/${id}`),
  getRoads: (): Promise<RoadFeatureCollection> => request<RoadFeatureCollection>('/roads'),
  getReliefCenters: (): Promise<ReliefCenter[]> => request<ReliefCenter[]>('/relief-centers'),
  getFloodScenarios: (): Promise<FloodScenario[]> => request<FloodScenario[]>('/flood-scenarios'),
  getSatelliteObservations: (): Promise<SatelliteObservationPayload> => request<SatelliteObservationPayload>('/satellite-observations'),
  getHealth: (): Promise<any> => request<any>('/health'),
  getSimulationState: (scenario: string = 'teesta', timeline: string = 'AFTER', step: string = 't18'): Promise<any> => {
    return request<any>(`/simulation/state?scenario=${encodeURIComponent(scenario)}&timeline=${encodeURIComponent(timeline)}&step=${encodeURIComponent(step)}`);
  },
  getScenarios: (): Promise<any[]> => request<any[]>('/simulation/scenarios'),
};
