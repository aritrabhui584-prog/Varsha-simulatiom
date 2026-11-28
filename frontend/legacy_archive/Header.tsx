import React, { useState, useEffect } from 'react';
import { ShieldAlert, Radio, Activity, RefreshCw } from 'lucide-react';
import { apiService } from '../services/api';

interface HeaderProps {
  onRefresh?: () => void;
  isLoading?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onRefresh, isLoading }) => {
  const [backendHealth, setBackendHealth] = useState<'online' | 'offline' | 'checking'>('checking');
  const [clock, setClock] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setClock(now.toTimeString().split(' ')[0] + ' UTC+5:30');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let mounted = true;
    apiService.getHealth()
      .then(() => {
        if (mounted) setBackendHealth('online');
      })
      .catch(() => {
        if (mounted) setBackendHealth('offline');
      });
    return () => { mounted = false; };
  }, []);

  return (
    <header className="bg-[#0D131F] border-b border-gray-800 text-gray-100 px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
      {/* Brand & Mission Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded bg-red-950/80 border border-red-500/50 flex items-center justify-center text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.25)]">
          <ShieldAlert className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold tracking-tight text-lg text-white font-mono flex items-center gap-1.5">
              VARSHA<span className="text-emerald-400">.GRID</span>
            </h1>
            <span className="bg-red-500/10 text-red-400 border border-red-500/30 text-[10px] font-mono px-2 py-0.5 rounded tracking-wider uppercase font-semibold">
              CRISIS COMMAND
            </span>
          </div>
          <p className="text-xs text-gray-400 font-mono">
            Sikkim & North Bengal Teesta Basin Flood Intelligence • GLOF Surge Scenario (Oct 2023)
          </p>
        </div>
      </div>

      {/* Operational Telemetry & Status Badges */}
      <div className="flex items-center flex-wrap gap-3">
        {/* Scenario Date */}
        <div className="bg-gray-900/90 border border-gray-800 px-3 py-1.5 rounded flex items-center gap-2 text-xs">
          <Radio className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-gray-400">Scenario Ref:</span>
          <span className="font-mono font-medium text-blue-300">04 OCT 2023</span>
        </div>

        {/* Backend Connectivity Status */}
        <div className="bg-gray-900/90 border border-gray-800 px-3 py-1.5 rounded flex items-center gap-2 text-xs">
          <span className={`w-2 h-2 rounded-full ${
            backendHealth === 'online' ? 'bg-emerald-500 animate-pulse' : 
            backendHealth === 'offline' ? 'bg-red-500' : 'bg-amber-400 animate-ping'
          }`} />
          <span className="text-gray-400">FastAPI API:</span>
          <span className={`font-mono font-medium ${
            backendHealth === 'online' ? 'text-emerald-400' : 'text-red-400'
          }`}>
            {backendHealth.toUpperCase()}
          </span>
        </div>

        {/* Live Clock */}
        <div className="hidden sm:flex bg-gray-900/90 border border-gray-800 px-3 py-1.5 rounded items-center gap-2 text-xs font-mono text-gray-300">
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          <span>{clock || '00:00:00 IST'}</span>
        </div>

        {/* Refresh Action Button */}
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="p-1.5 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-700 transition disabled:opacity-50"
            title="Reload telemetry data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
          </button>
        )}
      </div>
    </header>
  );
};
