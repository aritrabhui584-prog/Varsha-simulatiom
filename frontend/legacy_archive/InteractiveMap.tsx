import React, { useState } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  CircleMarker, 
  Polyline, 
  Popup, 
  Tooltip,
  useMap
} from 'react-leaflet';
import { 
  Village, 
  RoadFeatureCollection, 
  ReliefCenter 
} from '../types';
import { 
  Layers, 
  AlertTriangle, 
  Shield, 
  Radio, 
  Zap, 
  Maximize2,
  Navigation,
  Route,
  Plane
} from 'lucide-react';

interface InteractiveMapProps {
  villages: Village[];
  roads?: RoadFeatureCollection | null;
  reliefCenters: ReliefCenter[];
  selectedVillageId?: string | null;
  onSelectVillage?: (village: Village) => void;
  heightClass?: string;
  allowRouteToggle?: boolean;
}

// Controller to handle center resetting
const MapViewController: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  React.useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  villages,
  roads,
  reliefCenters,
  selectedVillageId,
  onSelectVillage,
  heightClass = "h-[540px]",
  allowRouteToggle = true
}) => {
  // Layer visibility toggles
  const [showVillages, setShowVillages] = useState<boolean>(true);
  const [showRoads, setShowRoads] = useState<boolean>(true);
  const [showReliefCenters, setShowReliefCenters] = useState<boolean>(true);
  const [showReliefRoutes, setShowReliefRoutes] = useState<boolean>(true);
  const [filterIsolatedOnly, setFilterIsolatedOnly] = useState<boolean>(false);
  const [filterBlackoutOnly, setFilterBlackoutOnly] = useState<boolean>(false);

  // Teesta Basin center (Sikkim / Kalimpong corridor)
  const defaultCenter: [number, number] = [27.22, 88.52];
  const defaultZoom = 9;

  // Village color mapping based on flood exposure
  const getVillageColor = (exposure: string) => {
    switch (exposure.toLowerCase()) {
      case 'critical':
        return '#ef4444'; // Red
      case 'high':
        return '#f97316'; // Orange
      case 'moderate':
        return '#eab308'; // Yellow
      case 'low':
      default:
        return '#22c55e'; // Green
    }
  };

  const filteredVillages = villages.filter(v => {
    if (filterIsolatedOnly && !v.is_isolated) return false;
    if (filterBlackoutOnly && !v.blackout_detected) return false;
    return true;
  });

  const villagesWithRoutes = filteredVillages.filter(v => v.route_geometry && v.route_geometry.length > 0);

  return (
    <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-gray-800 bg-[#0B1320] shadow-2xl flex flex-col`}>
      {/* Map Control Toolbar */}
      <div className="absolute top-3 right-3 z-[1000] bg-gray-900/90 backdrop-blur-md border border-gray-800 rounded-lg p-2.5 text-xs text-gray-200 shadow-xl space-y-2 max-w-[280px]">
        <div className="flex items-center justify-between font-mono font-semibold text-gray-300 pb-1 border-b border-gray-800">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span>LAYER CONTROLS</span>
          </div>
          <span className="text-[10px] text-amber-400 font-mono">DEMO</span>
        </div>

        {/* Visibility Toggles */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 cursor-pointer hover:text-white transition">
            <input 
              type="checkbox" 
              checked={showVillages} 
              onChange={(e) => setShowVillages(e.target.checked)}
              className="rounded bg-gray-800 border-gray-700 text-blue-500 focus:ring-0" 
            />
            <span>Villages ({villages.length})</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer hover:text-white transition">
            <input 
              type="checkbox" 
              checked={showRoads} 
              onChange={(e) => setShowRoads(e.target.checked)}
              className="rounded bg-gray-800 border-gray-700 text-blue-500 focus:ring-0" 
            />
            <span>Road Lifelines ({roads?.features.length || 0})</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer hover:text-white transition">
            <input 
              type="checkbox" 
              checked={showReliefCenters} 
              onChange={(e) => setShowReliefCenters(e.target.checked)}
              className="rounded bg-gray-800 border-gray-700 text-cyan-500 focus:ring-0" 
            />
            <span>Relief Hubs ({reliefCenters.length})</span>
          </label>

          {allowRouteToggle && (
            <label className="flex items-center gap-2 cursor-pointer hover:text-white transition">
              <input 
                type="checkbox" 
                checked={showReliefRoutes} 
                onChange={(e) => setShowReliefRoutes(e.target.checked)}
                className="rounded bg-gray-800 border-gray-700 text-cyan-400 focus:ring-0" 
              />
              <span className="text-cyan-300 font-medium">Relief Routes ({villagesWithRoutes.length})</span>
            </label>
          )}
        </div>

        {/* Quick Filter Modifiers */}
        <div className="pt-2 border-t border-gray-800 space-y-1.5">
          <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">Quick Filters</div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setFilterIsolatedOnly(!filterIsolatedOnly)}
              className={`px-2 py-0.5 rounded text-[11px] font-mono transition border ${
                filterIsolatedOnly
                  ? 'bg-red-500/20 text-red-300 border-red-500/50'
                  : 'bg-gray-800/80 text-gray-400 border-gray-700 hover:text-gray-200'
              }`}
            >
              Isolated Only
            </button>
            <button
              onClick={() => setFilterBlackoutOnly(!filterBlackoutOnly)}
              className={`px-2 py-0.5 rounded text-[11px] font-mono transition border ${
                filterBlackoutOnly
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-gray-800/80 text-gray-400 border-gray-700 hover:text-gray-200'
              }`}
            >
              Blackout Only
            </button>
          </div>
        </div>
      </div>

      {/* Floating Tactical Legend */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-gray-900/95 backdrop-blur-md border border-gray-800 rounded-lg p-2.5 text-xs text-gray-300 shadow-xl max-w-xs space-y-1.5 pointer-events-auto">
        <div className="text-[11px] font-mono font-semibold uppercase text-gray-400 flex items-center justify-between pb-1 border-b border-gray-800">
          <span>TEESTA BASIN RISK LEGEND</span>
          <span className="text-[9px] text-amber-400 font-mono">SIMULATED DEMO</span>
        </div>
        
        {/* Risk Dots */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-red-500/30"></span>
            <span>Critical Risk</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 ring-2 ring-orange-500/30"></span>
            <span>High Risk</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 ring-2 ring-yellow-500/30"></span>
            <span>Moderate Risk</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/30"></span>
            <span>Low Risk</span>
          </div>
        </div>

        {/* Road & Hub symbols */}
        <div className="pt-1 border-t border-gray-800/80 grid grid-cols-2 gap-1.5 text-[11px] text-gray-400 font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1 bg-red-500 rounded"></span>
            <span>Severed Road</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rotate-45 bg-cyan-400"></span>
            <span className="text-cyan-300">Relief Hub</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1 bg-emerald-500 rounded"></span>
            <span>Passable Road</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 border-b border-cyan-400 border-dashed"></span>
            <span className="text-cyan-300">Shortest Route</span>
          </div>
        </div>
      </div>

      {/* Actual Map Container */}
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
        attributionControl={false}
      >
        <MapViewController center={defaultCenter} zoom={defaultZoom} />

        {/* Standard OpenStreetMap public tiles with CSS dark-tactical military filter (ZERO watermark, ZERO API key) */}
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {/* Shortest accessible road routes to relief centers */}
        {showReliefRoutes && villagesWithRoutes.map((v) => (
          <Polyline
            key={`route-${v.id}`}
            positions={v.route_geometry as [number, number][]}
            pathOptions={{
              color: '#06b6d4',
              weight: 2.5,
              dashArray: '5, 8',
              opacity: 0.85
            }}
          >
            <Tooltip sticky direction="top">
              <div className="text-xs font-mono font-bold text-cyan-300">
                Evacuation Route: {v.name} &rarr; {v.nearest_relief_center_name}
              </div>
              <div className="text-[11px] text-gray-300 font-mono">
                Shortest Road Distance: {v.distance_to_relief_km} km
              </div>
              <div className="text-[10px] text-emerald-400 font-mono">
                Status: {v.accessibility_status || 'Operational Road Ingress'}
              </div>
            </Tooltip>
          </Polyline>
        ))}

        {/* Road Polylines */}
        {showRoads && roads?.features.map((road) => {
          const coords = road.geometry.coordinates.map(([lon, lat]) => [lat, lon] as [number, number]);
          const statusLower = road.properties.status.toLowerCase();
          const isSevered = statusLower.includes('severed') || statusLower.includes('inundated');
          const isBlocked = statusLower.includes('blocked');
          const isPartial = statusLower.includes('partially');
          
          const strokeColor = road.properties.color || (
            isSevered ? '#ef4444' : 
            isBlocked ? '#f97316' : 
            isPartial ? '#f59e0b' : '#22c55e'
          );

          return (
            <Polyline
              key={road.id}
              positions={coords}
              pathOptions={{
                color: strokeColor,
                weight: isSevered ? 4 : 2.5,
                opacity: 0.85,
                dashArray: isSevered ? '6, 6' : undefined,
              }}
            >
              <Tooltip sticky direction="top" className="tactical-tooltip">
                <div className="text-xs font-mono font-bold text-gray-100">{road.properties.road_name}</div>
                <div className="text-[11px] text-gray-300 font-mono">Status: {road.properties.status}</div>
                <div className="text-[10px] text-amber-300 font-mono">Est. Clearance: {road.properties.clearance_time_est_days} days</div>
                <div className="text-[10px] text-gray-400 font-sans mt-0.5">{road.properties.surface_condition}</div>
              </Tooltip>
            </Polyline>
          );
        })}

        {/* Relief Center Markers */}
        {showReliefCenters && reliefCenters.map((rc) => (
          <CircleMarker
            key={rc.id}
            center={[rc.latitude, rc.longitude]}
            radius={9}
            pathOptions={{
              color: '#06b6d4',
              fillColor: '#0891b2',
              fillOpacity: 0.9,
              weight: 2,
            }}
          >
            <Tooltip direction="top">
              <span className="font-mono font-bold text-cyan-300">{rc.name}</span>
            </Tooltip>
            <Popup>
              <div className="space-y-1 text-xs font-sans">
                <div className="font-bold text-cyan-300 flex items-center gap-1 font-mono">
                  <Shield className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{rc.name}</span>
                </div>
                <div className="text-gray-300 font-mono text-[11px]">
                  ID: {rc.id} • {rc.district}, {rc.state}
                </div>
                <div className="grid grid-cols-2 gap-1 pt-1 text-[11px] text-gray-300 font-mono">
                  <div>Capacity: <span className="font-bold text-white">{rc.capacity_persons}</span></div>
                  <div>Occupancy: <span className="font-bold text-amber-300">{rc.current_occupancy}</span></div>
                  <div>Food Stock: <span className="text-white">{rc.emergency_food_days} days</span></div>
                  <div>Helipad: <span className={rc.helipad_accessible ? "text-emerald-400 font-bold" : "text-gray-400"}>{rc.helipad_accessible ? "Active" : "No"}</span></div>
                </div>
                <div className="text-[10px] text-gray-400 pt-1 border-t border-gray-700 font-mono">
                  Callsign: <span className="text-cyan-300">{rc.contact_callsign}</span>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {/* Village Markers */}
        {showVillages && filteredVillages.map((village) => {
          const isSelected = selectedVillageId === village.id;
          const markerColor = getVillageColor(village.flood_exposure);
          
          return (
            <CircleMarker
              key={village.id}
              center={[village.latitude, village.longitude]}
              radius={isSelected ? 11 : 7}
              pathOptions={{
                color: isSelected ? '#ffffff' : markerColor,
                fillColor: markerColor,
                fillOpacity: 0.9,
                weight: isSelected ? 3 : 1.5,
              }}
              eventHandlers={{
                click: () => {
                  if (onSelectVillage) onSelectVillage(village);
                }
              }}
            >
              <Tooltip direction="top" offset={[0, -5]}>
                <div className="text-xs font-mono font-bold">{village.name}</div>
                <div className="text-[10px] text-gray-300 font-mono">
                  Risk: {village.flood_exposure} • Priority: {village.priority_score ?? '--'}
                </div>
              </Tooltip>

              <Popup>
                <div className="space-y-1.5 text-xs text-gray-100 max-w-[250px] font-sans">
                  <div className="flex items-center justify-between border-b border-gray-700 pb-1">
                    <span className="font-bold font-mono text-sm text-white">{village.name}</span>
                    <span 
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded font-bold uppercase"
                      style={{ 
                        backgroundColor: `${markerColor}25`, 
                        color: markerColor, 
                        border: `1px solid ${markerColor}60` 
                      }}
                    >
                      {village.flood_exposure}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1 text-[11px] text-gray-300 font-mono">
                    <div>Pop: <span className="text-white font-semibold">{village.population.toLocaleString()}</span></div>
                    <div>Elev: <span className="text-white">{village.elevation_m}m</span></div>
                    <div>District: <span className="text-white">{village.district}</span></div>
                    <div>Priority Rank: <span className="text-amber-400 font-bold">#{village.priority_rank ?? '--'}</span></div>
                  </div>

                  {/* Isolation & Blackout Status */}
                  <div className="pt-1 flex flex-wrap gap-1 text-[10px] font-mono">
                    <span className={`px-1.5 py-0.5 rounded border ${
                      village.is_isolated 
                        ? 'bg-red-500/20 text-red-300 border-red-500/40' 
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    }`}>
                      {village.is_isolated ? 'ISOLATED' : 'ACCESSIBLE'}
                    </span>

                    <span className={`px-1.5 py-0.5 rounded border ${
                      village.blackout_detected 
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                        : 'bg-gray-800 text-gray-400 border-gray-700'
                    }`}>
                      {village.blackout_detected 
                        ? `BLACKOUT (-${village.night_light_drop_pct ?? 0}%)` 
                        : 'GRID STABLE'}
                    </span>
                  </div>

                  {/* Accessibility & Route Diagnostic */}
                  <div className="text-[10px] font-mono bg-gray-900/90 p-1.5 rounded border border-gray-800">
                    <div className="text-gray-400">Road Corridor:</div>
                    <div className={village.is_isolated ? "text-red-400 font-semibold" : "text-emerald-400 font-semibold"}>
                      {village.accessibility_status || village.road_connectivity}
                    </div>
                  </div>

                  {/* Hazard Details */}
                  <div className="text-[11px] text-gray-300 bg-gray-800/60 p-1.5 rounded border border-gray-700/60 leading-tight">
                    <span className="text-amber-400 font-semibold">Hazard: </span>
                    {village.primary_hazard_note}
                  </div>

                  {/* Nearest Relief Center */}
                  <div className="text-[10px] text-gray-400 pt-1 border-t border-gray-700/60 font-mono">
                    Hub: <span className="text-cyan-300 font-semibold">{village.nearest_relief_center_name}</span> ({village.distance_to_relief_km} km)
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
};
