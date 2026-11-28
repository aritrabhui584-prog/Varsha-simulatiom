import React, { useState } from 'react';
import { SatelliteObservationPayload, Village } from '../types';
import { 
  Satellite, 
  ZapOff, 
  Waves, 
  Eye, 
  BarChart3, 
  CheckCircle, 
  AlertCircle, 
  HelpCircle,
  Clock,
  Layers,
  Sparkles
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';

interface SatelliteIntelligencePageProps {
  observations: SatelliteObservationPayload | null;
  villages: Village[];
}

export const SatelliteIntelligencePage: React.FC<SatelliteIntelligencePageProps> = ({
  observations,
  villages
}) => {
  const [selectedSensorTab, setSelectedSensorTab] = useState<'VIIRS' | 'SAR' | 'OPTICAL'>('VIIRS');

  const viirs = observations?.viirs_night_light;
  const sar = observations?.sar_water_detection;
  const optical = observations?.high_res_optical;

  // Chart data: Top settlements with highest night-light radiance drop
  const chartData = (viirs?.village_radiances || [])
    .slice()
    .sort((a, b) => b.drop_pct - a.drop_pct)
    .slice(0, 10)
    .map(v => ({
      name: v.name.length > 14 ? v.name.substring(0, 12) + '..' : v.name,
      fullName: v.name,
      baseline: v.baseline,
      post_flood: v.post_flood,
      drop_pct: v.drop_pct,
    }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Satellite className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold font-mono text-gray-100 uppercase tracking-wide">
              Satellite Remote Sensing & Earth Observation Intelligence
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-0.5 font-mono">
            Simulated VIIRS Day/Night Band Radiance, Sentinel-1 C-SAR & High-Res Constellation
          </p>
        </div>

        {/* Sensor selector tabs */}
        <div className="flex items-center gap-1.5 bg-gray-900 p-1 rounded-lg border border-gray-800">
          <button
            onClick={() => setSelectedSensorTab('VIIRS')}
            className={`px-3 py-1.5 rounded-md text-xs font-mono transition flex items-center gap-1.5 ${
              selectedSensorTab === 'VIIRS'
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <ZapOff className="w-3.5 h-3.5 text-amber-400" />
            VIIRS Night-Lights
          </button>

          <button
            onClick={() => setSelectedSensorTab('SAR')}
            className={`px-3 py-1.5 rounded-md text-xs font-mono transition flex items-center gap-1.5 ${
              selectedSensorTab === 'SAR'
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Waves className="w-3.5 h-3.5 text-cyan-400" />
            Sentinel-1 SAR
          </button>

          <button
            onClick={() => setSelectedSensorTab('OPTICAL')}
            className={`px-3 py-1.5 rounded-md text-xs font-mono transition flex items-center gap-1.5 ${
              selectedSensorTab === 'OPTICAL'
                ? 'bg-blue-600 text-white font-semibold'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            Optical Survey
          </button>
        </div>
      </div>

      {/* Sensor Overview Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-gray-800 p-4 rounded-xl font-mono">
          <div className="text-[10px] text-gray-400 uppercase">Primary Instrument</div>
          <div className="text-sm font-bold text-cyan-300 mt-1">
            {viirs?.sensor ? 'VIIRS Day/Night Band' : 'Sensors Loaded'}
          </div>
          <div className="text-[11px] text-gray-500 mt-1">NOAA-20 / Suomi-NPP (750m)</div>
        </div>

        <div className="bg-[#111827] border border-gray-800 p-4 rounded-xl font-mono">
          <div className="text-[10px] text-gray-400 uppercase">Detected Blackouts</div>
          <div className="text-xl font-bold text-amber-400 mt-1">
            {viirs?.blackout_settlements_detected ?? 10} / {viirs?.total_settlements_analyzed ?? 24}
          </div>
          <div className="text-[11px] text-gray-500 mt-1">Drop threshold: &gt;=50%</div>
        </div>

        <div className="bg-[#111827] border border-gray-800 p-4 rounded-xl font-mono">
          <div className="text-[10px] text-gray-400 uppercase">Grid Failure Corridors</div>
          <div className="text-xl font-bold text-red-400 mt-1">
            {viirs?.grid_failure_extent_km ?? 88.5} km
          </div>
          <div className="text-[11px] text-gray-500 mt-1">Teesta-III Dam to Melli</div>
        </div>

        <div className="bg-[#111827] border border-gray-800 p-4 rounded-xl font-mono">
          <div className="text-[10px] text-gray-400 uppercase">SAR Water Extent</div>
          <div className="text-xl font-bold text-blue-400 mt-1">
            {sar?.water_extent_sq_km ?? 64.8} km²
          </div>
          <div className="text-[11px] text-gray-500 mt-1">Interferometric Coherence</div>
        </div>
      </div>

      {/* Main VIIRS Chart Comparison */}
      {selectedSensorTab === 'VIIRS' && (
        <div className="space-y-6">
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-800">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-mono text-sm font-bold text-gray-100 uppercase tracking-wide flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-amber-400" />
                    Pre-Flood Baseline vs Post-Flood Night-Light Radiance (nW/cm²/sr)
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-mono font-bold">
                    SIMULATED VIIRS MODEL
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 font-mono mt-0.5">
                  Top 10 severe blackout settlements ordered by radiance collapse percentage
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono text-gray-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-blue-500 rounded"></span> Baseline (Oct 02)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-red-500 rounded"></span> Post-Flood (Oct 04)
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 15, right: 20, left: 0, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#9ca3af" 
                    fontSize={11} 
                    angle={-25} 
                    textAnchor="end" 
                    interval={0} 
                  />
                  <YAxis stroke="#9ca3af" fontSize={11} unit=" nW" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '8px', fontSize: '12px' }}
                    formatter={(val: any, name: any) => [`${val} nW/cm²/sr`, name === 'baseline' ? 'Baseline Radiance' : 'Post-Flood Radiance']}
                    labelFormatter={(label: string, payload: any) => {
                      if (payload && payload[0]) return payload[0].payload.fullName;
                      return label;
                    }}
                  />
                  <Bar dataKey="baseline" name="baseline" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="post_flood" name="post_flood" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Full Blackout Settlements Table */}
          <div className="bg-[#111827] border border-gray-800 rounded-xl p-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-3">
              <h4 className="font-mono text-xs font-bold text-gray-200 uppercase tracking-wider flex items-center gap-2">
                <ZapOff className="w-4 h-4 text-amber-400" />
                Settlement Night-Light Outage Registry
              </h4>
              <span className="text-[10px] font-mono text-gray-400">
                Threshold: Drop &gt;= 50%
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono text-left">
                <thead className="bg-gray-900 text-gray-400 uppercase text-[10px] border-b border-gray-800">
                  <tr>
                    <th className="py-2.5 px-3">Village</th>
                    <th className="py-2.5 px-3">Pre-Flood (nW)</th>
                    <th className="py-2.5 px-3">Post-Flood (nW)</th>
                    <th className="py-2.5 px-3">Drop %</th>
                    <th className="py-2.5 px-3">Grid Status</th>
                    <th className="py-2.5 px-3">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/80">
                  {viirs?.village_radiances.map((item) => (
                    <tr key={item.village_id} className="hover:bg-gray-850/50 transition">
                      <td className="py-2.5 px-3 font-bold text-gray-200">{item.name}</td>
                      <td className="py-2.5 px-3 text-blue-300">{item.baseline.toFixed(1)}</td>
                      <td className="py-2.5 px-3 text-red-300">{item.post_flood.toFixed(1)}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded font-bold ${
                          item.drop_pct >= 85 ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                          item.drop_pct >= 50 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                          'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          -{item.drop_pct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        {item.blackout ? (
                          <span className="text-red-400 font-semibold flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                            POWER OUTAGE
                          </span>
                        ) : (
                          <span className="text-emerald-400">OPERATIONAL</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-gray-400">{item.confidence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SAR Tab */}
      {selectedSensorTab === 'SAR' && (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <h3 className="font-mono text-sm font-bold text-cyan-300 uppercase tracking-wide flex items-center gap-2">
                <Waves className="w-4 h-4 text-cyan-400" />
                Sentinel-1 Synthetic Aperture Radar (SAR) Inundation Delineation
              </h3>
              <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono font-bold">
                SIMULATED SAR MODEL
              </span>
            </div>
            <span className="text-xs font-mono text-gray-400">
              Pass: 04 OCT 2023 12:15 UTC (Synthetic Model)
            </span>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed font-sans">
            Because heavy cloud cover obscured optical sensors immediately following the breach, Sentinel-1 C-band synthetic aperture radar penetration provided microwave surface reflectance mapping. Smooth standing floodwaters produce specular backscatter reflection, identifying critical pooling areas.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {sar?.high_confidence_inundation_zones.map((zone, idx) => (
              <div key={idx} className="p-3.5 rounded-lg bg-gray-900 border border-gray-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-200 font-mono text-xs">{zone.zone}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    {zone.status}
                  </span>
                </div>
                <div className="text-xs text-cyan-400 font-mono">
                  Calculated Depth: <strong className="text-white">{zone.inundation_depth_m} meters</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optical Tab */}
      {selectedSensorTab === 'OPTICAL' && (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-800">
            <h3 className="font-mono text-sm font-bold text-emerald-300 uppercase tracking-wide flex items-center gap-2">
              <Eye className="w-4 h-4 text-emerald-400" />
              High-Resolution Optical Constellation Survey
            </h3>
            <span className="text-xs font-mono text-gray-400">
              Pass: 05 OCT 2023 04:30 UTC
            </span>
          </div>

          <div className="space-y-2.5">
            {optical?.key_findings.map((finding, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-gray-900 border border-gray-800 text-xs text-gray-300 flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span className="leading-relaxed font-sans">{finding}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
