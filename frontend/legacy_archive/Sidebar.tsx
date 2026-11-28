import React from 'react';
import { 
  LayoutDashboard, 
  Waves, 
  Split, 
  Satellite, 
  AlertOctagon, 
  Settings, 
  ShieldCheck, 
  MapPin, 
  ZapOff 
} from 'lucide-react';
import { ActivePage, DashboardOverview } from '../types';

interface SidebarProps {
  activePage: ActivePage;
  onPageChange: (page: ActivePage) => void;
  overview?: DashboardOverview | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ activePage, onPageChange, overview }) => {
  const navItems = [
    {
      id: 'overview' as ActivePage,
      label: 'Overview',
      icon: LayoutDashboard,
      badge: null,
      desc: 'Command summary & tactical map'
    },
    {
      id: 'simulation' as ActivePage,
      label: 'Flood Simulation',
      icon: Waves,
      badge: '4 Stages',
      desc: 'Teesta surge hydrographs'
    },
    {
      id: 'isolation' as ActivePage,
      label: 'Village Isolation',
      icon: Split,
      badge: overview ? `${overview.potentially_isolated_villages} Cut-off` : null,
      desc: 'Road network severance'
    },
    {
      id: 'satellite' as ActivePage,
      label: 'Satellite Intelligence',
      icon: Satellite,
      badge: overview ? `${overview.possible_blackout_villages} Blackouts` : null,
      desc: 'VIIRS lights & SAR water mask'
    },
    {
      id: 'priority' as ActivePage,
      label: 'Emergency Priority',
      icon: AlertOctagon,
      badge: 'Triage Index',
      desc: 'Decision matrix & air-drop triage'
    },
    {
      id: 'settings' as ActivePage,
      label: 'Settings / Data Info',
      icon: Settings,
      badge: null,
      desc: 'Architecture, schema & disclaimers'
    },
  ];

  return (
    <aside className="w-full md:w-64 bg-[#0F172A] border-r border-gray-800 flex flex-col justify-between shrink-0">
      {/* Navigation Menu */}
      <div className="p-3">
        <div className="text-[11px] font-mono uppercase tracking-wider text-gray-500 px-3 py-2 font-semibold">
          Operational Modules
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.15)]'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 shrink-0 transition ${
                    isActive ? 'text-blue-400' : 'text-gray-400 group-hover:text-gray-200'
                  }`} />
                  <div className="text-left">
                    <div className="leading-tight">{item.label}</div>
                  </div>
                </div>

                {item.badge && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold border ${
                    isActive
                      ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                      : 'bg-gray-800 text-gray-400 border-gray-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Quick Tactical Roster Summary */}
      <div className="p-3 m-3 rounded-lg bg-gray-900/90 border border-gray-800 text-xs space-y-2">
        <div className="flex items-center justify-between text-gray-400 font-mono text-[11px] pb-1 border-b border-gray-800">
          <span>SITREP SUMMARY</span>
          <span className="text-emerald-400 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> LIVE
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-gray-300 font-mono">
          <div className="bg-gray-800/60 p-1.5 rounded flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <div>
              <div className="text-[10px] text-gray-400">Isolated</div>
              <div className="text-sm font-bold text-red-400">
                {overview ? overview.potentially_isolated_villages : '--'}
              </div>
            </div>
          </div>
          <div className="bg-gray-800/60 p-1.5 rounded flex items-center gap-1.5">
            <ZapOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <div>
              <div className="text-[10px] text-gray-400">Blackouts</div>
              <div className="text-sm font-bold text-amber-400">
                {overview ? overview.possible_blackout_villages : '--'}
              </div>
            </div>
          </div>
        </div>
        <div className="text-[10px] text-gray-500 leading-snug">
          Deterministic local dataset • No external API calls • Hardcoded demo engine
        </div>
      </div>
    </aside>
  );
};
