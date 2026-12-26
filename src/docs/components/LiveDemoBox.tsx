import React from 'react';

interface LiveDemoBoxProps {
  title: string;
  isDark: boolean;
  children: React.ReactNode;
}

export const LiveDemoBox: React.FC<LiveDemoBoxProps> = ({ title, isDark, children }) => (
  <div
    style={{
      borderRadius: '12px',
      border: `1px solid ${isDark ? 'rgba(56,189,248,0.25)' : '#CBD5E1'}`,
      background: isDark ? '#0F172A' : '#FFFFFF',
      padding: '12px',
      margin: '16px 0',
      display: 'grid',
      gap: '10px',
    }}
  >
    <div style={{ fontSize: '11.5px', fontWeight: 700, color: isDark ? '#38BDF8' : '#2563EB', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
      ● {title}
    </div>
    {children}
  </div>
);
