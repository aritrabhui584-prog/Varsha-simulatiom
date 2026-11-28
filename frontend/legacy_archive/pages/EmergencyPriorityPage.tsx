import React, { useState } from 'react';
import { Village, ReliefCenter } from '../types';
import { 
  AlertOctagon, 
  Award, 
  Download, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Plane, 
  Truck, 
  LifeBuoy, 
  Info,
  ShieldAlert,
  ChevronDown,
  CheckCircle2
} from 'lucide-react';

interface EmergencyPriorityPageProps {
  villages: Village[];
  reliefCenters: ReliefCenter[];
  onSelectVillage: (village: Village) => void;
}

export const EmergencyPriorityPage: React.FC<EmergencyPriorityPageProps> = ({
  villages,
  reliefCenters,
  onSelectVillage
}) => {
  const [search, setSearch] = useState<string>('');
  const [filterExposure, setFilterExposure] = useState<string>('ALL');
  const [filterIsolation, setFilterIsolation] = useState<'ALL' | 'ISOLATED' | 'OPEN'>('ALL');
  const [sortField, setSortField] = useState<'priority_rank' | 'priority_score' | 'population' | 'elevation_m'>('priority_rank');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  // Sorting and Filtering
  const filteredVillages = villages
    .filter(v => {
      if (search && !v.name.toLowerCase().includes(search.toLowerCase()) && !v.district.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterExposure !== 'ALL' && v.flood_exposure.toLowerCase() !== filterExposure.toLowerCase()) return false;
      if (filterIsolation === 'ISOLATED' && !v.is_isolated) return false;
      if (filterIsolation === 'OPEN' && v.is_isolated) return false;
      return true;
    })
    .sort((a, b) => {
      let valA = a[sortField] ?? 0;
      let valB = b[sortField] ?? 0;
      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

  // Export to CSV function
  const handleExportCSV = () => {
    const headers = [
      'Rank',
      'Village Name',
      'District',
      'State',
      'Population',
      'Elevation (m)',
      'Flood Exposure',
      'Isolated',
      'Night-Light Drop %',
      'Blackout Detected',
      'Priority Score',
      'Nearest Relief Hub',
      'Distance (km)',
      'Recommended Action'
    ];

    const rows = filteredVillages.map(v => [
      v.priority_rank ?? '--',
      `"${v.name}"`,
      `"${v.district}"`,
      `"${v.state}"`,
      v.population,
      v.elevation_m,
      v.flood_exposure,
      v.is_isolated ? 'YES' : 'NO',
      v.night_light_drop_pct ?? 0,
      v.blackout_detected ? 'YES' : 'NO',
      v.priority_score ?? 0,
      `"${v.nearest_relief_center_name}"`,
      v.distance_to_relief_km,
      `"${v.recommended_action?.replace(/"/g, '""') ?? ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VARSHA_Teesta_Priority_Triage_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getPriorityBadge = (score: number = 0) => {
    if (score >= 80) return 'bg-red-500/20 text-red-300 border-red-500/40';
    if (score >= 65) return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
    if (score >= 45) return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-red-400" />
            <h2 className="text-lg font-bold font-mono text-gray-100 uppercase tracking-wide">
              Emergency Relief & Air-Drop Priority Triage Matrix
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-0.5 font-mono">
            Algorithmic Multi-Criteria Decision Index for Air Logistics, Boat Rescue & BRO Road Restorations
          </p>
        </div>

        {/* Export Action */}
        <button
          onClick={handleExportCSV}
          className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-medium flex items-center gap-2 transition shadow-lg shadow-blue-600/20 shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export Triage Roster (CSV)</span>
        </button>
      </div>

      {/* Methodology Formula Card */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 text-xs font-mono">
        <div className="flex items-center gap-2 font-bold text-gray-200 uppercase tracking-wide mb-2 text-[11px]">
          <Info className="w-3.5 h-3.5 text-blue-400" />
          <span>Priority Index Scoring Formula (Deterministic 0 to 100 Scale)</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2 text-gray-300">
          <div className="bg-gray-900/80 p-2 rounded border border-gray-800">
            <div className="text-[10px] text-gray-400 uppercase">1. Flood Exposure</div>
            <div className="font-bold text-red-400">Max 35 Pts</div>
            <div className="text-[10px] text-gray-500">Critical: 35 | High: 25</div>
          </div>
          <div className="bg-gray-900/80 p-2 rounded border border-gray-800">
            <div className="text-[10px] text-gray-400 uppercase">2. Road Isolation</div>
            <div className="font-bold text-amber-400">Max 30 Pts</div>
            <div className="text-[10px] text-gray-500">Severed: 30 | Blocked: 24</div>
          </div>
          <div className="bg-gray-900/80 p-2 rounded border border-gray-800">
            <div className="text-[10px] text-gray-400 uppercase">3. VIIRS Blackout</div>
            <div className="font-bold text-yellow-400">Max 20 Pts</div>
            <div className="text-[10px] text-gray-500">Scaled to drop %</div>
          </div>
          <div className="bg-gray-900/80 p-2 rounded border border-gray-800">
            <div className="text-[10px] text-gray-400 uppercase">4. At-Risk Pop.</div>
            <div className="font-bold text-blue-400">Max 10 Pts</div>
            <div className="text-[10px] text-gray-500">Normalized to 6k pop</div>
          </div>
          <div className="bg-gray-900/80 p-2 rounded border border-gray-800">
            <div className="text-[10px] text-gray-400 uppercase">5. Relief Distance</div>
            <div className="font-bold text-cyan-400">Max 5 Pts</div>
            <div className="text-[10px] text-gray-500">Normalized to 35km</div>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111827] p-3 rounded-xl border border-gray-800 text-xs">
        <div className="flex items-center flex-wrap gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search village or district..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-gray-900 border border-gray-700 text-gray-200 pl-8 pr-3 py-1.5 rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none w-56 font-mono placeholder-gray-500"
            />
          </div>

          {/* Exposure Filter */}
          <select
            value={filterExposure}
            onChange={(e) => setFilterExposure(e.target.value)}
            className="bg-gray-900 border border-gray-700 text-gray-300 px-2.5 py-1.5 rounded text-xs font-mono outline-none"
          >
            <option value="ALL">All Risk Levels</option>
            <option value="Critical">Critical Risk</option>
            <option value="High">High Risk</option>
            <option value="Moderate">Moderate Risk</option>
            <option value="Low">Low Risk</option>
          </select>

          {/* Isolation Filter */}
          <select
            value={filterIsolation}
            onChange={(e) => setFilterIsolation(e.target.value as any)}
            className="bg-gray-900 border border-gray-700 text-gray-300 px-2.5 py-1.5 rounded text-xs font-mono outline-none"
          >
            <option value="ALL">All Connectivity</option>
            <option value="ISOLATED">Isolated Only</option>
            <option value="OPEN">Open Access Only</option>
          </select>
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2 text-gray-400 font-mono">
          <span>Sort by:</span>
          <button
            onClick={() => {
              if (sortField === 'priority_rank') setSortAsc(!sortAsc);
              else { setSortField('priority_rank'); setSortAsc(true); }
            }}
            className={`px-2 py-1 rounded border transition ${
              sortField === 'priority_rank' ? 'bg-blue-600/20 text-blue-300 border-blue-500/40' : 'bg-gray-900 border-gray-800'
            }`}
          >
            Rank {sortField === 'priority_rank' && (sortAsc ? '↑' : '↓')}
          </button>
          <button
            onClick={() => {
              if (sortField === 'population') setSortAsc(!sortAsc);
              else { setSortField('population'); setSortAsc(false); }
            }}
            className={`px-2 py-1 rounded border transition ${
              sortField === 'population' ? 'bg-blue-600/20 text-blue-300 border-blue-500/40' : 'bg-gray-900 border-gray-800'
            }`}
          >
            Population {sortField === 'population' && (sortAsc ? '↑' : '↓')}
          </button>
        </div>
      </div>

      {/* Main Priority Table */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono text-left">
            <thead className="bg-gray-900 text-gray-400 uppercase text-[10px] border-b border-gray-800 tracking-wider">
              <tr>
                <th className="py-3 px-3">Rank</th>
                <th className="py-3 px-3">Village / District</th>
                <th className="py-3 px-3">Population</th>
                <th className="py-3 px-3">Elevation</th>
                <th className="py-3 px-3">Exposure</th>
                <th className="py-3 px-3">Isolation</th>
                <th className="py-3 px-3">Night-Light Drop</th>
                <th className="py-3 px-3">Priority Score</th>
                <th className="py-3 px-3">Recommended Response</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/80">
              {filteredVillages.map((village) => (
                <tr 
                  key={village.id}
                  onClick={() => onSelectVillage(village)}
                  className="hover:bg-gray-850/60 transition cursor-pointer group"
                >
                  {/* Rank */}
                  <td className="py-3 px-3">
                    <span className="w-6 h-6 rounded bg-gray-800 font-bold flex items-center justify-center text-gray-200 border border-gray-700">
                      #{village.priority_rank}
                    </span>
                  </td>

                  {/* Village Name & District */}
                  <td className="py-3 px-3">
                    <div className="font-bold text-gray-100 group-hover:text-blue-400 transition text-sm">
                      {village.name}
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {village.district}, {village.state}
                    </div>
                  </td>

                  {/* Population */}
                  <td className="py-3 px-3 font-semibold text-gray-200">
                    {village.population.toLocaleString()}
                  </td>

                  {/* Elevation */}
                  <td className="py-3 px-3 text-gray-300">
                    {village.elevation_m}m
                  </td>

                  {/* Exposure */}
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                      village.flood_exposure === 'Critical' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                      village.flood_exposure === 'High' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' :
                      village.flood_exposure === 'Moderate' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                      'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    }`}>
                      {village.flood_exposure}
                    </span>
                  </td>

                  {/* Isolation */}
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                      village.is_isolated 
                        ? 'bg-red-500/20 text-red-300 border-red-500/40' 
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    }`}>
                      {village.is_isolated ? 'ISOLATED' : 'OPEN'}
                    </span>
                  </td>

                  {/* Night-light drop */}
                  <td className="py-3 px-3">
                    <div className="font-bold text-amber-300">
                      -{village.night_light_drop_pct ?? 0}%
                    </div>
                    <div className="text-[10px] text-gray-500">
                      {village.blackout_detected ? 'Blackout' : 'Nominal'}
                    </div>
                  </td>

                  {/* Priority Score */}
                  <td className="py-3 px-3">
                    <span className={`px-2.5 py-1 rounded text-xs font-bold border ${getPriorityBadge(village.priority_score)}`}>
                      {village.priority_score?.toFixed(1) ?? '--'}
                    </span>
                  </td>

                  {/* Recommended Action */}
                  <td className="py-3 px-3 max-w-xs">
                    <div className="text-[11px] text-gray-300 bg-gray-900 p-1.5 rounded border border-gray-800 line-clamp-2 leading-relaxed">
                      {village.recommended_action}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
