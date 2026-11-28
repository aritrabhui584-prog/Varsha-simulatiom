import React from 'react';

/**
 * Symmetrical Official Tactical SVG Icons & Marker Templates
 * Standardized 24x24 vector paths rendered inside 36px x 36px circular badges
 * (#0A0A0C fill, 2px semantic border, zero CSS scale/rotation transforms)
 */

interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  color?: string;
}

// 1. Roadways (NH Highway): Converging two-lane highway with dashed center divider
export const ROAD_SVG = (color: string = '#22C55E') => `
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M6 20L9 4h6l3 16" />
  <line x1="12" y1="6" x2="12" y2="8" stroke-dasharray="0" />
  <line x1="12" y1="11" x2="12" y2="13" stroke-dasharray="0" />
  <line x1="12" y1="16" x2="12" y2="18" stroke-dasharray="0" />
</svg>
`;

export const TRUCK_SVG = (color: string = '#22C55E') => `
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <rect x="1" y="4" width="13" height="11" rx="1.5" fill="${color}" fill-opacity="0.2" />
  <path d="M14 7h4l3 3.5v4.5h-7V7z" fill="${color}" fill-opacity="0.3" />
  <circle cx="5.5" cy="18" r="2.5" fill="${color}" />
  <circle cx="17.5" cy="18" r="2.5" fill="${color}" />
</svg>
`;

export const SHELTER_SVG = (color: string = '#22C55E') => `
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 2L3 7v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V7l-9-5z" fill="${color}" fill-opacity="0.25" />
  <path d="M8.5 9v6M15.5 9v6M8.5 12h7" stroke="${color}" stroke-width="2.2" stroke-linecap="square" />
</svg>
`;

export const RoadIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', color = 'currentColor', ...props }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M6 20L9 4h6l3 16" />
    <line x1="12" y1="6" x2="12" y2="8" />
    <line x1="12" y1="11" x2="12" y2="13" />
    <line x1="12" y1="16" x2="12" y2="18" />
  </svg>
);

// 2. Railways (RAIL): Upright locomotive front over dual steel tracks and cross-tie sleeper
export const RAIL_SVG = (color: string = '#F59E0B') => `
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <rect x="6" y="3" width="12" height="13" rx="2.5" />
  <path d="M8 6h8v3H8z" fill="${color}" fill-opacity="0.25" stroke="${color}" stroke-width="1.2" />
  <circle cx="8.5" cy="12.5" r="1" fill="${color}" />
  <circle cx="15.5" cy="12.5" r="1" fill="${color}" />
  <line x1="4" y1="20" x2="20" y2="20" stroke-width="2" />
  <line x1="6" y1="16" x2="4" y2="20" />
  <line x1="18" y1="16" x2="20" y2="20" />
</svg>
`;

export const RailIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', color = 'currentColor', ...props }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="6" y="3" width="12" height="13" rx="2.5" />
    <path d="M8 6h8v3H8z" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="1.2" />
    <circle cx="8.5" cy="12.5" r="1" fill={color} />
    <circle cx="15.5" cy="12.5" r="1" fill={color} />
    <line x1="4" y1="20" x2="20" y2="20" strokeWidth="2" />
    <line x1="6" y1="16" x2="4" y2="20" />
    <line x1="18" y1="16" x2="20" y2="20" />
  </svg>
);

// 3. Airways / Rescue Helicopter (HELI): Right-facing rescue helicopter with main rotor, fuselage, tail rotor, and skids
export const HELI_SVG = (color: string = '#22C55E') => `
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <line x1="4" y1="5" x2="21" y2="5" stroke-width="2" />
  <line x1="12" y1="5" x2="12" y2="7.5" stroke-width="2" />
  <path d="M7 11a4 4 0 0 1 4-4h3a4 4 0 0 1 4 4v1.5a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill="${color}" fill-opacity="0.2" />
  <path d="M15 8.5h2a1.5 1.5 0 0 1 1.5 1.5V11H15z" fill="${color}" fill-opacity="0.35" />
  <line x1="7" y1="11" x2="2" y2="11" stroke-width="2" />
  <line x1="2" y1="8" x2="2" y2="14" stroke-width="2" />
  <line x1="6" y1="18" x2="18" y2="18" stroke-width="2" />
  <line x1="9" y1="14.5" x2="9" y2="18" stroke-width="1.5" />
  <line x1="15" y1="14.5" x2="15" y2="18" stroke-width="1.5" />
</svg>
`;

export const HeliIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', color = 'currentColor', ...props }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="4" y1="5" x2="21" y2="5" strokeWidth="2" />
    <line x1="12" y1="5" x2="12" y2="7.5" strokeWidth="2" />
    <path d="M7 11a4 4 0 0 1 4-4h3a4 4 0 0 1 4 4v1.5a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill={color} fillOpacity="0.2" />
    <path d="M15 8.5h2a1.5 1.5 0 0 1 1.5 1.5V11H15z" fill={color} fillOpacity="0.35" />
    <line x1="7" y1="11" x2="2" y2="11" strokeWidth="2" />
    <line x1="2" y1="8" x2="2" y2="14" strokeWidth="2" />
    <line x1="6" y1="18" x2="18" y2="18" strokeWidth="2" />
    <line x1="9" y1="14.5" x2="9" y2="18" strokeWidth="1.5" />
    <line x1="15" y1="14.5" x2="15" y2="18" strokeWidth="1.5" />
  </svg>
);

// 4. Helipad (HLZ): Aviation circular dashed ring enclosing centered bold H
export const HLZ_SVG = (color: string = '#22C55E') => `
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="9.5" stroke-dasharray="3.5 2.5" />
  <path d="M8.5 7.5v9M15.5 7.5v9M8.5 12h7" stroke-width="2.5" stroke-linecap="square" />
</svg>
`;

export const HlzIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', color = 'currentColor', ...props }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="9.5" strokeDasharray="3.5 2.5" />
    <path d="M8.5 7.5v9M15.5 7.5v9M8.5 12h7" strokeWidth="2.5" strokeLinecap="square" />
  </svg>
);

// 5. NDRF Rescue Boat (BOAT): Rescue boat hull above water wave lines
export const BOAT_SVG = (color: string = '#2DD4BF') => `
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <path d="M3 13l2.5 4h13l2.5-4H3z" fill="${color}" fill-opacity="0.2" />
  <path d="M10 7v6M10 7l4 2.5-4 2.5" stroke-width="1.8" />
  <path d="M2 20c2.2 0 3.3-1 5-1s2.8 1 5 1 2.8-1 5-1 2.8 1 5 1" stroke-width="1.8" />
</svg>
`;

export const BoatIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', color = 'currentColor', ...props }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M3 13l2.5 4h13l2.5-4H3z" fill={color} fillOpacity="0.2" />
    <path d="M10 7v6M10 7l4 2.5-4 2.5" strokeWidth="1.8" />
    <path d="M2 20c2.2 0 3.3-1 5-1s2.8 1 5 1 2.8-1 5-1 2.8 1 5 1" strokeWidth="1.8" />
  </svg>
);

// 6. Cell Tower (TOWER): Mast antenna with transmission rings
export const TOWER_SVG = (color: string = '#22C55E') => `
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 2v20M8 22l4-16 4 16M9 14h6M7 18h10" />
  <circle cx="12" cy="3" r="1.5" fill="${color}" />
</svg>
`;

export const TowerIcon: React.FC<IconProps> = ({ className = 'w-5 h-5', color = 'currentColor', ...props }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 2v20M8 22l4-16 4 16M9 14h6M7 18h10" />
    <circle cx="12" cy="3" r="1.5" fill={color} />
  </svg>
);

/**
 * Generates official 36px x 36px circular tactical badge DOM element HTML.
 * Strictly avoids CSS scale/rotation transforms to eliminate marker jitter/detachment.
 */
export function renderTacticalBadgeHTML({
  iconSvg,
  borderColor = '#22C55E',
  bgColor = '#0A0A0C',
  tag,
  subtag,
  glowColor,
  isPulsing = false
}: {
  iconSvg: string;
  borderColor?: string;
  bgColor?: string;
  tag?: string;
  subtag?: string;
  glowColor?: string;
  isPulsing?: boolean;
}): string {
  const glowStyle = glowColor ? `box-shadow: 0 0 16px ${glowColor};` : '';
  const pulseClass = isPulsing ? 'animate-pulse' : '';

  return `
    <div class="tactical-badge-wrapper ${pulseClass}" style="display:flex; flex-direction:column; align-items:center; pointer-events:auto; cursor:pointer;">
      <div style="width:36px; height:36px; border-radius:50%; background:${bgColor}; border:2px solid ${borderColor}; display:flex; align-items:center; justify-content:center; ${glowStyle}">
        ${iconSvg}
      </div>
      ${tag ? `
        <div class="glass-hud-pill" style="margin-top:3px; border-color:${borderColor}; color:${borderColor}; font-size:9px; font-weight:800; padding:2px 6px; white-space:nowrap; text-align:center;">
          <div>${tag}</div>
          ${subtag ? `<div style="color:#9E9E98; font-size:8px; font-weight:600;">${subtag}</div>` : ''}
        </div>
      ` : ''}
    </div>
  `;
}
