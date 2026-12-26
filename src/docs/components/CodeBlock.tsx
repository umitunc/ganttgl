import React, { useState } from 'react';
import type { DocThemeColors } from '../types';
import { MaterialIcon } from '../../components/MaterialIcon';
import { renderHighlightedLine } from '../utils/syntaxHighlighter';

interface CodeBlockProps {
  code: string;
  title?: string;
  langBadge?: string;
  isDark: boolean;
  isTR?: boolean;
  colors: DocThemeColors;
}

/** Theme-aware IDE-style code block with line numbers, copy button, and colored syntax tokens. */
export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  title,
  langBadge = 'TSX',
  isDark,
  isTR = false,
  colors,
}) => {
  const [copied, setCopied] = useState(false);
  const lines = code.trim().split('\n');

  const handleCopy = () => {
    try {
      navigator.clipboard?.writeText(code.trim())?.catch(() => {});
    } catch {
      // Ignore clipboard permission errors
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      data-testid="docs-code-block"
      data-theme={isDark ? 'dark' : 'light'}
      style={{
        margin: '14px 0 22px',
        borderRadius: '12px',
        overflow: 'hidden',
        border: `1px solid ${colors.border}`,
        backgroundColor: colors.codeBg,
        boxShadow: isDark
          ? '0 12px 30px rgba(0, 0, 0, 0.35)'
          : '0 4px 16px rgba(15, 23, 42, 0.06)',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: '9px 14px',
          backgroundColor: colors.codeHeaderBg,
          borderBottom: `1px solid ${colors.border}`,
          fontSize: '12px',
          fontFamily: "'JetBrains Mono', monospace",
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <div style={{ display: 'flex', gap: '5px', flexShrink: 0 }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#EF4444', opacity: 0.85 }} />
            <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#F59E0B', opacity: 0.85 }} />
            <span style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: '#10B981', opacity: 0.85 }} />
          </div>
          <span
            style={{
              padding: '2px 7px',
              borderRadius: '5px',
              backgroundColor: colors.accentBg,
              color: colors.accent,
              fontWeight: 700,
              fontSize: '10.5px',
              flexShrink: 0,
            }}
          >
            {langBadge}
          </span>
          <span style={{ color: colors.text, fontWeight: 600 }}>{title || 'example.tsx'}</span>
          <span style={{ color: colors.muted, fontSize: '11px' }}>
            ({lines.length} {isTR ? 'satır' : 'lines'})
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          style={{
            padding: '4px 10px',
            borderRadius: '6px',
            border: `1px solid ${copied ? '#10B981' : colors.border}`,
            backgroundColor: copied ? '#10B981' : isDark ? '#0F172A' : '#FFFFFF',
            color: copied ? '#FFFFFF' : colors.text,
            fontSize: '11.5px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <MaterialIcon name={copied ? 'check' : 'content_copy'} size={13} />
          <span>{copied ? (isTR ? 'Kopyalandı' : 'Copied') : isTR ? 'Kopyala' : 'Copy'}</span>
        </button>
      </div>

      <div
        style={{
          padding: '14px 16px',
          overflowX: 'auto',
          fontSize: '12.5px',
          lineHeight: 1.65,
          fontFamily: "'JetBrains Mono', ui-monospace, Consolas, monospace",
          color: colors.codeText,
        }}
      >
        {lines.map((line, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'baseline', minHeight: '20px' }}>
            <span
              style={{
                width: '30px',
                flexShrink: 0,
                userSelect: 'none',
                paddingRight: '12px',
                textAlign: 'right',
                color: colors.codeLineNum,
                fontSize: '11.5px',
              }}
            >
              {i + 1}
            </span>
            <span style={{ whiteSpace: 'pre', flex: 1 }}>
              {renderHighlightedLine(line, isDark)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
