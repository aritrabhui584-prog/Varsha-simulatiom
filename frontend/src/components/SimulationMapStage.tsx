import React from 'react';
import mapboxgl from 'mapbox-gl';
import { TacticalMapGrid } from './TacticalMapGrid';
import { getSatelliteStyle, satelliteStyle, nightSatelliteStyle } from './QuadMapPanel';

export { getSatelliteStyle, satelliteStyle, nightSatelliteStyle };
export const SimulationMapStage = TacticalMapGrid;
export default SimulationMapStage;
