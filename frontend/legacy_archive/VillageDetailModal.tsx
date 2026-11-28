import React from 'react';
import { Village, ReliefCenter } from '../types';
import { 
  X, 
  MapPin, 
  AlertTriangle, 
  Split, 
  ZapOff, 
  ShieldCheck, 
  Clock, 
  Navigation, 
  Compass, 
  Users,
  Mountain,
  Plane,
  Truck
} from 'lucide-react';

interface VillageDetailModalProps {
  village: Village | null;
  reliefCenters: ReliefCenter[];
  onClose: () => void;
}

export const VillageDetailModal: React.FC<VillageDetailModalProps> = ({
  village,
  reliefCenters,
  onClose
}) => {
  if (!village) return null;

  const nearestCenter = reliefCenters.find(rc => rc.id === village.nearest_relief_center_id);

  const getExposureColor = (exposure: string) => {
    switch (exposure.toLowerCase()) {
      case 'critical': return 'bg-red-500/20 text-red-300 border-red-500/40';
      case 'high': return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
      case 'moderate': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40';
      default: return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    }
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[#111827] border border-gray-700 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-mono font-bold text-sm">
              #{village.priority_rank ?? '--'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-mono text-base font-bold text-white">
                  {village.name}
                </h3>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase border ${getExposureColor(village.flood_exposure)}`}>
                  {village.flood_exposure} Risk
                </span>
              </div>
              <p className="text-xs text-gray-400 font-mono">
                {village.district} District, {village.state} • Lat: {village.latitude.toFixed(4)}°, Lon: {village.longitude.toFixed(4)}°
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
            <div className="bg-gray-900/80 p-2.5 rounded-lg border border-gray-800">
              <div className="text-[10px] text-gray-400 uppercase flex items-center gap-1">
                <Users className="w-3 h-3" /> Population
              </div>
              <div className="text-sm font-bold text-white mt-1">
                {village.population.toLocaleString()}
              </div>
            </div>

            <div className="bg-gray-900/80 p-2.5 rounded-lg border border-gray-800">
              <div className="text-[10px] text-gray-400 uppercase flex items-center gap-1">
                <Mountain className="w-3 h-3" /> Elevation
              </div>
              <div className="text-sm font-bold text-white mt-1">
                {village.elevation_m}m ASL
              </div>
            </div>

            <div className="bg-gray-900/80 p-2.5 rounded-lg border border-gray-800">
              <div className="text-[10px] text-gray-400 uppercase flex items-center gap-1">
                <Split className="w-3 h-3" /> Isolation
              </div>
              <div className={`text-sm font-bold mt-1 ${village.is_isolated ? 'text-red-400' : 'text-emerald-400'}`}>
                {village.is_isolated ? 'CUT-OFF' : 'ACCESSIBLE'}
              </div>
            </div>

            <div className="bg-gray-900/80 p-2.5 rounded-lg border border-gray-800">
              <div className="text-[10px] text-gray-400 uppercase flex items-center gap-1">
                <ZapOff className="w-3 h-3" /> Blackout
              </div>
              <div className={`text-sm font-bold mt-1 ${village.blackout_detected ? 'text-amber-400' : 'text-emerald-400'}`}>
                {village.blackout_detected ? `-${village.night_light_drop_pct}%` : 'NORMAL'}
              </div>
            </div>
          </div>

          {/* Primary Hazard Factor & Damage */}
          <div className="bg-red-950/20 border border-red-500/30 p-3.5 rounded-xl space-y-1">
            <div className="text-[11px] font-mono font-bold text-red-300 uppercase flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
              <span>Primary Hazard Assessment</span>
            </div>
            <p className="text-xs text-gray-200 leading-relaxed font-sans">
              {village.primary_hazard_note}
            </p>
          </div>

          {/* Recommended Operational Action */}
          <div className="bg-blue-950/25 border border-blue-500/30 p-3.5 rounded-xl space-y-1">
            <div className="text-[11px] font-mono font-bold text-blue-300 uppercase flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>VARSHA Recommended Triage Action</span>
            </div>
            <p className="text-xs text-blue-200 leading-relaxed font-mono font-medium">
              {village.recommended_action}
            </p>
          </div>

          {/* Ground Ingress & Road Connectivity */}
          <div className="bg-gray-900/90 border border-gray-800 p-3.5 rounded-xl space-y-2 text-xs font-mono">
            <div className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-amber-400" />
              <span>Access & Roadway Diagnostics</span>
            </div>
            <div className="space-y-1.5 text-gray-300">
              <div className="flex justify-between border-b border-gray-800/80 pb-1">
                <span className="text-gray-400">Road Corridor Condition:</span>
                <span className={village.is_isolated ? 'text-red-400 font-semibold' : 'text-emerald-400'}>
                  {village.road_connectivity}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-800/80 pb-1">
                <span className="text-gray-400">Est. Cut-off Duration:</span>
                <span className="text-amber-400 font-bold">
                  {village.estimated_isolated_days} Days
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Evacuation Mode:</span>
                <span className="text-cyan-300 font-semibold">
                  {village.evacuation_urgency}
                </span>
              </div>
            </div>
          </div>

          {/* Nearest Relief Center Logistics */}
          <div className="bg-gray-900/90 border border-gray-800 p-3.5 rounded-xl space-y-2 text-xs font-mono">
            <div className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-cyan-400" />
              <span>Nearest Assigned Relief Logistics Hub</span>
            </div>
            <div className="space-y-1.5 text-gray-300">
              <div className="flex justify-between border-b border-gray-800/80 pb-1">
                <span className="text-gray-400">Base Name:</span>
                <span className="text-white font-bold">{village.nearest_relief_center_name}</span>
              </div>
              <div className="flex justify-between border-b border-gray-800/80 pb-1">
                <span className="text-gray-400">Route Feasibility:</span>
                <span className={village.has_accessible_route ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}>
                  {village.accessibility_status || (village.is_isolated ? "Zero Ground Access — Road Corridor Severed" : "Direct Road Ingress Operational")}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-800/80 pb-1">
                <span className="text-gray-400">{village.has_accessible_route ? "Shortest Road Distance:" : "Geodesic Direct Distance:"}</span>
                <span className="text-cyan-300 font-bold">{village.distance_to_relief_km} km</span>
              </div>
              {nearestCenter && (
                <div className="flex justify-between text-gray-400">
                  <span>Helipad Accessible:</span>
                  <span className={nearestCenter.helipad_accessible ? "text-emerald-400 font-bold" : "text-gray-500"}>
                    {nearestCenter.helipad_accessible ? "YES (Mi-17 / ALH Clearance)" : "NO (Surface Trek Only)"}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-800 bg-gray-900/90 flex items-center justify-between">
          <span className="text-[11px] font-mono text-gray-500">
            SIMULATED OCT 2023 TEESTA RECORD
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-xs font-mono font-medium transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
