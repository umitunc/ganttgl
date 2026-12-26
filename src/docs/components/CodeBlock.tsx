import React, { useState } from 'react';

interface CodeBlockProps {
  code: string;
  title?: string;
  isDark: boolean;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, title, isDark }) => {
  const [copied, setCopied] = useState(false);
  const border = isDark ? 'rgba(148,163,184,0.18)' : '#E2E8F0';
  const bg = isDark ? '#0B1120' : '#0F172A';

  const copy = () => {
    try {
      navigator.clipboard?.writeText(code)?.catch(() => {});
    } catch {
      // Ignore clipboard errors
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div style={{ borderRadius: '10px', border: `1px solid ${border}`, background: bg, overflow: 'hidden', margin: '14px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 12px', borderBottom: '1px solid rgba(148,163,184,0.14)', fontSize: '11.5px', color: '#94A3B8' }}>
        <span>{title || 'TypeScript / TSX'}</span>
        <button
          type="button"
          onClick={copy}
          style={{ border: '1px solid rgba(148,163,184,0.28)', borderRadius: '6px', background: 'transparent', color: '#E2E8F0', fontSize: '11px', padding: '2px 8px', cursor: 'pointer' }}
        >
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
      <pre style={{ margin: 0, padding: '14px', overflowX: 'auto', fontSize: '12.5px', lineHeight: 1.6, color: '#E2E8F0' }}>
        <code>{code.trim()}</code>
      </pre>
    </div>
  );
};
