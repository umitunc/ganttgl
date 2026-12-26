import React, { useId } from 'react';

interface GanttGLLogoProps {
  size?: number;
  glow?: boolean;
  style?: React.CSSProperties;
}

/** Crisp geometric GanttGL brand emblem with collision-free gradient IDs. */
export const GanttGLLogo: React.FC<GanttGLLogoProps> = ({ size = 32, glow = false, style }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `${uid}-bg`;
  const b1Id = `${uid}-b1`;
  const b2Id = `${uid}-b2`;
  const b3Id = `${uid}-b3`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      style={{
        flexShrink: 0,
        display: 'block',
        filter: glow
          ? 'drop-shadow(0 14px 28px rgba(37, 99, 235, 0.28)) drop-shadow(0 4px 14px rgba(124, 58, 237, 0.22))'
          : undefined,
        ...style,
      }}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id={b1Id} x1="12" y1="18" x2="42" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id={b2Id} x1="20" y1="32" x2="52" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient id={b3Id} x1="28" y1="46" x2="50" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${bgId})`} />
      <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.25" stroke="rgba(148,163,184,0.3)" strokeWidth="1.5" />
      <path d="M16 14v36M32 14v36M48 14v36" stroke="rgba(148,163,184,0.2)" strokeWidth="1.5" strokeDasharray="3 3" />
      <rect x="12" y="15" width="30" height="8" rx="4" fill={`url(#${b1Id})`} />
      <rect x="20" y="28" width="32" height="8" rx="4" fill={`url(#${b2Id})`} />
      <rect x="28" y="41" width="22" height="8" rx="4" fill={`url(#${b3Id})`} />
      <circle cx="48" cy="19" r="3" fill="#FBBF24" />
    </svg>
  );
};
