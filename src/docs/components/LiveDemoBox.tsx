import React from 'react';
import type { DocThemeColors } from '../types';

interface LiveDemoBoxProps {
  title: string;
  subtitle?: string;
  colors: DocThemeColors;
  children: React.ReactNode;
}

export const LiveDemoBox: React.FC<LiveDemoBoxProps> = ({
  title,
  subtitle,
  colors,
  children,
}) => (
  <div
    style={{
      borderRadius: '12px',
      border: `1px solid ${colors.border}`,
      background: colors.surface,
      padding: '14px',
      margin: '18px 0 24px',
      display: 'grid',
      gap: '10px',
    }}
  >
    <div>
      <div
        style={{
          fontSize: '11.5px',
          fontWeight: 700,
          color: colors.accent,
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
        }}
      >
        ● {title}
      </div>
      {subtitle && (
        <div style={{ fontSize: '12.5px', color: colors.muted, marginTop: '3px' }}>
          {subtitle}
        </div>
      )}
    </div>
    {children}
  </div>
);
