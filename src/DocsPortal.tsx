import React, { useMemo, useState } from 'react';
import { GanttGLLogo } from './components/GanttGLLogo';
import { DOC_SECTIONS } from './docs/sections';

interface DocsPortalProps {
  isDark: boolean;
  lang: 'tr' | 'en';
  initialSection?: string;
  onSectionChange: (sectionId: string) => void;
  onOpenLanding: () => void;
  onOpenStudio: () => void;
  onToggleTheme: () => void;
  onToggleLang: () => void;
}

export const DocsPortal: React.FC<DocsPortalProps> = ({
  isDark, lang, initialSection = 'quickstart', onSectionChange,
  onOpenLanding, onOpenStudio, onToggleTheme, onToggleLang,
}) => {
  const isTR = lang === 'tr';
  const [activeId, setActiveId] = useState(initialSection);
  const [query, setQuery] = useState('');

  const visibleSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DOC_SECTIONS;
    return DOC_SECTIONS.filter((s) =>
      `${s.labelEn} ${s.labelTr} ${s.titleEn} ${s.titleTr} ${s.subtitleEn} ${s.subtitleTr}`.toLowerCase().includes(q)
    );
  }, [query]);

  const activeIdx = Math.max(0, DOC_SECTIONS.findIndex((s) => s.id === activeId));
  const active = DOC_SECTIONS[activeIdx] ?? DOC_SECTIONS[0];
  const prev = DOC_SECTIONS[activeIdx - 1];
  const next = DOC_SECTIONS[activeIdx + 1];

  const select = (id: string) => {
    setActiveId(id);
    onSectionChange(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const bg = isDark ? '#06070B' : '#F8FAFC';
  const surface = isDark ? '#0F172A' : '#FFFFFF';
  const border = isDark ? 'rgba(148,163,184,0.16)' : '#E2E8F0';
  const text = isDark ? '#F1F5F9' : '#0F172A';
  const muted = isDark ? '#94A3B8' : '#64748B';
  const accent = isDark ? '#38BDF8' : '#2563EB';
  const accentSoft = isDark ? 'rgba(56,189,248,0.14)' : '#EFF6FF';

  const navBtn: React.CSSProperties = {
    height: '30px', padding: '0 11px', borderRadius: '7px', border: `1px solid ${border}`,
    background: 'transparent', color: text, fontSize: '12px', fontWeight: 600, cursor: 'pointer',
  };

  return (
    <div style={{ minHeight: '100vh', background: bg, color: text, display: 'flex', flexDirection: 'column' }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 30, height: '58px', padding: '0 20px', borderBottom: `1px solid ${border}`, background: surface, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <button type="button" onClick={onOpenLanding} style={{ display: 'inline-flex', alignItems: 'center', gap: '9px', border: 'none', background: 'transparent', color: text, cursor: 'pointer', padding: 0 }}>
          <GanttGLLogo size={28} />
          <span style={{ fontWeight: 800, fontSize: '16px' }}>GanttGL</span>
          <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 7px', borderRadius: '6px', background: accentSoft, color: accent }}>DOCS</span>
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button type="button" onClick={onOpenStudio} style={{ ...navBtn, borderColor: accent, color: accent }}>{isTR ? 'Canlı Stüdyo' : 'Live Studio'}</button>
          <button type="button" onClick={onToggleLang} style={navBtn}>{isTR ? 'EN' : 'TR'}</button>
          <button type="button" onClick={onToggleTheme} style={navBtn}>{isDark ? '☀️' : '🌙'}</button>
        </div>
      </header>

      <div style={{ maxWidth: '1220px', width: '100%', margin: '0 auto', display: 'grid', gridTemplateColumns: '240px minmax(0, 1fr)', gap: '28px', padding: '28px 20px', flex: 1 }}>
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isTR ? 'Bölüm ara...' : 'Filter docs...'}
            style={{ height: '34px', padding: '0 10px', borderRadius: '8px', border: `1px solid ${border}`, background: surface, color: text, fontSize: '12.5px', marginBottom: '6px' }}
          />
          {visibleSections.map((sec) => {
            const isActive = sec.id === active.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => select(sec.id)}
                style={{
                  textAlign: 'left', padding: '8px 12px', borderRadius: '8px', border: 'none',
                  background: isActive ? accentSoft : 'transparent', color: isActive ? accent : muted,
                  fontSize: '13px', fontWeight: isActive ? 700 : 500, cursor: 'pointer',
                }}
              >
                {isTR ? sec.labelTr : sec.labelEn}
              </button>
            );
          })}
        </aside>

        <main style={{ minWidth: 0, maxWidth: '820px' }}>
          <div style={{ marginBottom: '22px' }}>
            <h1 style={{ fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.025em' }}>
              {isTR ? active.titleTr : active.titleEn}
            </h1>
            <p style={{ fontSize: '15px', color: muted, margin: 0, lineHeight: 1.6 }}>
              {isTR ? active.subtitleTr : active.subtitleEn}
            </p>
          </div>

          {active.render({ isDark, lang })}

          <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: `1px solid ${border}`, display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            {prev ? (
              <button type="button" onClick={() => select(prev.id)} style={{ ...navBtn, height: '38px', padding: '0 14px' }}>
                ← {isTR ? prev.titleTr : prev.titleEn}
              </button>
            ) : <div />}
            {next && (
              <button type="button" onClick={() => select(next.id)} style={{ ...navBtn, height: '38px', padding: '0 14px', borderColor: accent, background: accentSoft, color: accent }}>
                {isTR ? next.titleTr : next.titleEn} →
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
