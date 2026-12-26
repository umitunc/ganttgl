import React from 'react';
import type { DocThemeColors } from '../types';

interface CalloutProps {
  type?: 'info' | 'tip' | 'warning';
  title: string;
  isDark: boolean;
  colors: DocThemeColors;
  children: React.ReactNode;
}

/** Light/Dark adaptive callout card for key notes, tips, and warnings. */
export const Callout: React.FC<CalloutProps> = ({
  type = 'info',
  title,
  isDark,
  colors,
  children,
}) => {
  const accentColor =
    type === 'tip' ? '#10B981' : type === 'warning' ? '#F59E0B' : colors.accent;
  const bg =
    type === 'tip'
      ? isDark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(16, 185, 129, 0.08)'
      : type === 'warning'
        ? isDark ? 'rgba(245, 158, 11, 0.1)' : 'rgba(245, 158, 11, 0.08)'
        : isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(37, 99, 235, 0.06)';
  const badge = type === 'tip' ? 'TIP' : type === 'warning' ? 'NOTE' : 'INFO';

  return (
    <div
      style={{
        margin: '16px 0 20px',
        padding: '14px 16px',
        borderRadius: '11px',
        border: `1px solid ${colors.border}`,
        borderLeft: `4px solid ${accentColor}`,
        backgroundColor: bg,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
        <span
          style={{
            fontSize: '10px',
            fontWeight: 800,
            letterSpacing: '0.05em',
            padding: '2px 6px',
            borderRadius: '4px',
            backgroundColor: accentColor,
            color: '#FFFFFF',
          }}
        >
          {badge}
        </span>
        <strong style={{ fontSize: '13.5px', color: colors.text }}>{title}</strong>
      </div>
      <div style={{ fontSize: '13.5px', lineHeight: 1.6, color: colors.muted }}>{children}</div>
    </div>
  );
};
