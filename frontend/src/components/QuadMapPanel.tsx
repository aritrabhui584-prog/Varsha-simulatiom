import React from 'react';
import mapboxgl from 'mapbox-gl';
import { TacticalMapGrid } from './TacticalMapGrid';

export const getSatelliteStyle = (isNightQuad: boolean = false, hasToken: boolean = true): mapboxgl.Style => {
  const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN || '';
  const isPrimary = Boolean(hasToken && mapboxToken && mapboxToken.trim().startsWith('pk.'));

  const esriSatelliteUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
  const esriLabelsUrl = 'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
  const mapboxSatelliteUrl = `https://api.mapbox.com/v4/mapbox.satellite/{z}/{x}/{y}@2x.jpg90?access_token=${mapboxToken}`;
  const nasaViirsUrl = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2023-09-15/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png';

  if (isNightQuad) {
    // 3-Layer Night Composite Stack for QUAD 02 Night Satellite
    const sources: Record<string, any> = {
      'esri-night-base': {
        type: 'raster',
        tiles: [esriSatelliteUrl],
        tileSize: 256,
        maxzoom: 17,
        attribution: 'Esri World Imagery'
      },
      'nasa-viirs-night': {
        type: 'raster',
        tiles: [nasaViirsUrl],
        tileSize: 256,
        maxzoom: 8, // CRITICAL: forces Mapbox GL to smoothly overzoom Level 8 NASA night tiles at z9-z16
        attribution: 'NASA GIBS VIIRS Black Marble'
      },
      'esri-labels': {
        type: 'raster',
        tiles: [esriLabelsUrl],
        tileSize: 256,
        maxzoom: 17
      }
    };

    const layers: any[] = [
      // 1. Base Night-Tinted Satellite Terrain (rivers, mountain valleys & roads stay visibly legible in moonlight)
      {
        id: 'base-satellite-layer',
        type: 'raster',
        source: 'esri-night-base',
        paint: {
          'raster-opacity': 1,
          'raster-brightness-max': 0.36,
          'raster-brightness-min': 0.04,
          'raster-saturation': -0.55,
          'raster-contrast': 0.22
        }
      },
      // 2. Real NASA GIBS VIIRS Black Marble Orbital Radiance Layer
      {
        id: 'nasa-viirs-layer',
        type: 'raster',
        source: 'nasa-viirs-night',
        paint: {
          'raster-opacity': 0.82,
          'raster-contrast': 0.25,
          'raster-brightness-min': 0.05
        }
      },
      // 3. Place & Boundary Reference Labels
      {
        id: 'place-labels-layer',
        type: 'raster',
        source: 'esri-labels',
        paint: {
          'raster-opacity': 0.45
        }
      }
    ];

    return {
      version: 8,
      name: 'VARSHA-NASA-VIIRS-Night-Composite',
      sources,
      layers
    };
  }

  // Standard Daytime / Optical Satellite Stack (Quads 01, 03, 04)
  const sources: Record<string, any> = {
    'esri-satellite': {
      type: 'raster',
      tiles: [esriSatelliteUrl],
      tileSize: 256,
      maxzoom: 17,
      attribution: 'Esri World Imagery'
    },
    'esri-labels': {
      type: 'raster',
      tiles: [esriLabelsUrl],
      tileSize: 256,
      maxzoom: 17
    }
  };

  if (isPrimary) {
    sources['mapbox-satellite'] = {
      type: 'raster',
      tiles: [mapboxSatelliteUrl],
      tileSize: 512,
      maxzoom: 18
    };
  }

  const layers: any[] = [
    {
      id: 'base-satellite-layer',
      type: 'raster',
      source: 'esri-satellite',
      paint: {
        'raster-opacity': 1,
        'raster-brightness-max': 1.0,
        'raster-saturation': 0.14,
        'raster-contrast': 0.12
      }
    }
  ];

  if (isPrimary) {
    layers.push({
      id: 'mapbox-satellite-layer',
      type: 'raster',
      source: 'mapbox-satellite',
      paint: {
        'raster-opacity': 0.85,
        'raster-brightness-max': 1.0,
        'raster-saturation': 0.14,
        'raster-contrast': 0.12
      }
    });
  }

  layers.push({
    id: 'place-labels-layer',
    type: 'raster',
    source: 'esri-labels',
    paint: {
      'raster-opacity': 0.85
    }
  });

  return {
    version: 8,
    name: 'VARSHA-Daylight-Satellite',
    sources,
    layers
  };
};

export const satelliteStyle: mapboxgl.Style = getSatelliteStyle(false, true);
export const nightSatelliteStyle: mapboxgl.Style = getSatelliteStyle(true, true);

export const QuadMapPanel = TacticalMapGrid;
export default QuadMapPanel;
