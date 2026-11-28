import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';

export const DisclaimerBanner: React.FC = () => {
  return (
    <div className="bg-amber-950/40 border-y border-amber-600/40 px-4 py-2 flex items-center justify-between gap-3 text-xs text-amber-200">
      <div className="flex items-center gap-2">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
        </span>
        <span className="font-bold tracking-wider uppercase bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded text-[10px] border border-amber-500/30">
          SIMULATED / DEMO PROTOTYPE
        </span>
        <span className="text-gray-300">
          October 2023 Teesta River Basin Flash Flood Scenario. All village casualty estimates, night-light drop percentages, road washouts, and satellite readings are deterministic synthetic models for platform evaluation.
        </span>
      </div>
      <div className="hidden lg:flex items-center gap-1.5 text-amber-400 font-mono text-[11px] whitespace-nowrap">
        <Info className="w-3.5 h-3.5" />
        <span>NON-OPERATIONAL DEMO</span>
      </div>
    </div>
  );
};
