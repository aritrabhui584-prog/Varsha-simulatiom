import React from 'react';
import { TimelineEvent } from '../types';
import { Clock, AlertCircle } from 'lucide-react';

interface TimelineCardProps {
  timeline: TimelineEvent[];
}

export const TimelineCard: React.FC<TimelineCardProps> = ({ timeline }) => {
  const getBadgeStyle = (sev: string) => {
    switch (sev) {
      case 'CRITICAL':
        return 'bg-red-500/20 text-red-300 border-red-500/40';
      case 'HIGH':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
      case 'MODERATE':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      default:
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
    }
  };

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-4 flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-gray-800 mb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-400" />
          <h3 className="font-mono text-sm font-bold text-gray-100 uppercase tracking-wide">
            Teesta Flood Event Chronology
          </h3>
        </div>
        <span className="text-[11px] font-mono text-gray-400 bg-gray-800 px-2 py-0.5 rounded border border-gray-700">
          OCT 03-05 2023
        </span>
      </div>

      <div className="relative pl-6 space-y-4 overflow-y-auto max-h-[380px] pr-2">
        {/* Continuous vertical timeline connector line */}
        <div className="absolute top-2 bottom-2 left-2.5 w-0.5 bg-gray-800"></div>

        {timeline.map((item, index) => (
          <div key={index} className="relative group">
            {/* Timeline node icon */}
            <div className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-gray-900 border-2 border-blue-500 flex items-center justify-center group-hover:scale-125 transition-transform">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
            </div>

            <div className="bg-gray-900/60 hover:bg-gray-850 p-2.5 rounded-lg border border-gray-800/80 transition">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-mono text-xs font-semibold text-blue-300">
                  {item.time}
                </span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${getBadgeStyle(item.severity)}`}>
                  {item.severity}
                </span>
              </div>
              <h4 className="text-xs font-bold text-gray-200 mb-1">{item.title}</h4>
              <p className="text-[11px] text-gray-400 leading-relaxed font-sans">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
