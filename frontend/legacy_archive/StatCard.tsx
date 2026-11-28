import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  variant?: 'danger' | 'warning' | 'caution' | 'success' | 'info' | 'neutral';
  badge?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon: Icon,
  variant = 'neutral',
  badge
}) => {
  const variantStyles = {
    danger: {
      border: 'border-red-500/30 hover:border-red-500/60',
      bg: 'bg-red-950/20',
      iconBg: 'bg-red-500/10 text-red-400 border border-red-500/20',
      valueColor: 'text-red-400',
      badgeColor: 'bg-red-500/20 text-red-300 border-red-500/30'
    },
    warning: {
      border: 'border-orange-500/30 hover:border-orange-500/60',
      bg: 'bg-orange-950/20',
      iconBg: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
      valueColor: 'text-orange-400',
      badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/30'
    },
    caution: {
      border: 'border-amber-500/30 hover:border-amber-500/60',
      bg: 'bg-amber-950/20',
      iconBg: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
      valueColor: 'text-amber-400',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
    },
    success: {
      border: 'border-emerald-500/30 hover:border-emerald-500/60',
      bg: 'bg-emerald-950/20',
      iconBg: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
      valueColor: 'text-emerald-400',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    },
    info: {
      border: 'border-blue-500/30 hover:border-blue-500/60',
      bg: 'bg-blue-950/20',
      iconBg: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
      valueColor: 'text-blue-400',
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
    },
    neutral: {
      border: 'border-gray-800 hover:border-gray-700',
      bg: 'bg-gray-900/60',
      iconBg: 'bg-gray-800 text-gray-400 border border-gray-700',
      valueColor: 'text-gray-100',
      badgeColor: 'bg-gray-800 text-gray-400 border-gray-700'
    }
  }[variant];

  return (
    <div className={`p-4 rounded-xl border ${variantStyles.border} ${variantStyles.bg} backdrop-blur-sm transition-all duration-200 flex flex-col justify-between`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <span className="text-xs font-mono font-medium tracking-wide uppercase text-gray-400">
          {label}
        </span>
        <div className={`p-2 rounded-lg ${variantStyles.iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <div className={`text-2xl font-bold font-mono tracking-tight ${variantStyles.valueColor}`}>
          {value}
        </div>
        {badge && (
          <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${variantStyles.badgeColor}`}>
            {badge}
          </span>
        )}
      </div>

      {subtext && (
        <div className="mt-2 text-xs text-gray-400 font-sans border-t border-gray-800/60 pt-2 flex items-center justify-between">
          <span>{subtext}</span>
        </div>
      )}
    </div>
  );
};
