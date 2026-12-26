import React from 'react';
import type { DocThemeColors } from '../types';

interface SimpleTableProps {
  headers: string[];
  rows: string[][];
  colors: DocThemeColors;
}

/** Responsive parameter / API documentation table styled with DocThemeColors. */
export const SimpleTable: React.FC<SimpleTableProps> = ({ headers, rows, colors }) => (
  <div
    style={{
      margin: '14px 0 24px',
      borderRadius: '12px',
      overflowX: 'auto',
      border: `1px solid ${colors.border}`,
      backgroundColor: colors.surface,
    }}
  >
    <table style={{ width: '100%', minWidth: '520px', borderCollapse: 'collapse', fontSize: '13px' }}>
      <thead>
        <tr style={{ backgroundColor: colors.surfaceAlt }}>
          {headers.map((h, i) => (
            <th
              key={i}
              style={{
                textAlign: 'left',
                padding: '11px 14px',
                fontWeight: 700,
                color: colors.text,
                borderBottom: `1px solid ${colors.border}`,
                whiteSpace: 'nowrap',
              }}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, ri) => (
          <tr
            key={ri}
            style={{
              borderBottom: ri < rows.length - 1 ? `1px solid ${colors.border}` : 'none',
            }}
          >
            {r.map((cell, ci) => (
              <td
                key={ci}
                style={{
                  padding: '10px 14px',
                  fontFamily: ci === 0 || (headers.length >= 4 && ci === 1) ? "'JetBrains Mono', monospace" : 'inherit',
                  fontWeight: ci === 0 ? 600 : 400,
                  fontSize: ci === 0 ? '12.5px' : headers.length >= 4 && ci === 1 ? '11.5px' : '13px',
                  color: ci === 0 ? colors.accent : headers.length >= 4 && ci === 1 ? colors.muted : colors.text,
                  lineHeight: 1.55,
                  verticalAlign: 'top',
                }}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
