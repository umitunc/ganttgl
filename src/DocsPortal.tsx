import React, { useMemo, useState } from 'react';
import { GanttGLLogo } from './components/GanttGLLogo';
import { MaterialIcon } from './components/MaterialIcon';
import { DOC_SECTIONS } from './docs/sectionRegistry';
import {
  DOC_CATEGORY_LABELS,
  DOC_CATEGORY_ORDER,
  getDocThemeColors,
} from './docs/types';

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
  isDark,
  lang,
  initialSection = 'quickstart',
  onSectionChange,
  onOpenLanding,
  onOpenStudio,
  onToggleTheme,
  onToggleLang,
}) => {
  const isTR = lang === 'tr';
  const [activeId, setActiveId] = useState(initialSection);
  const [query, setQuery] = useState('');
  const colors = useMemo(() => getDocThemeColors(isDark), [isDark]);

  const visibleSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DOC_SECTIONS;
    return DOC_SECTIONS.filter((s) =>
      `${s.labelEn} ${s.labelTr} ${s.titleEn} ${s.titleTr} ${s.subtitleEn} ${s.subtitleTr}`
        .toLowerCase()
        .includes(q)
    );
  }, [query]);

  const activeIdx = Math.max(
    0,
    DOC_SECTIONS.findIndex((s) => s.id === activeId)
  );
  const active = DOC_SECTIONS[activeIdx] ?? DOC_SECTIONS[0];
  const prev = DOC_SECTIONS[activeIdx - 1];
  const next = DOC_SECTIONS[activeIdx + 1];

  const select = (id: string) => {
    setActiveId(id);
    onSectionChange(id);
    if (typeof window !== 'undefined' && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navBtn: React.CSSProperties = {
    height: '30px',
    padding: '0 11px',
    borderRadius: '7px',
    border: `1px solid ${colors.border}`,
    background: 'transparent',
    color: colors.text,
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: colors.bg,
        color: colors.text,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          height: '58px',
          padding: '0 20px',
          borderBottom: `1px solid ${colors.border}`,
          background: colors.surface,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <button
          type="button"
          onClick={onOpenLanding}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '9px',
            border: 'none',
            background: 'transparent',
            color: colors.text,
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <GanttGLLogo size={28} />
          <span style={{ fontWeight: 800, fontSize: '16px' }}>GanttGL</span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: '6px',
              background: colors.accentBg,
              color: colors.accent,
            }}
          >
            DOCS
          </span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={onOpenStudio}
            style={{ ...navBtn, borderColor: colors.accent, color: colors.accent }}
          >
            {isTR ? 'Canlı Stüdyo' : 'Live Studio'}
          </button>
          <button type="button" onClick={onToggleLang} style={navBtn}>
            {isTR ? 'EN' : 'TR'}
          </button>
          <button
            type="button"
            aria-label={isTR ? 'Temayı değiştir' : 'Toggle theme'}
            onClick={onToggleTheme}
            style={{ ...navBtn, display: 'inline-flex', alignItems: 'center', padding: '0 8px' }}
          >
            <MaterialIcon name={isDark ? 'light_mode' : 'dark_mode'} size={16} />
          </button>
        </div>
      </header>

      <div
        style={{
          maxWidth: '1240px',
          width: '100%',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '250px minmax(0, 1fr)',
          gap: '32px',
          padding: '28px 20px 64px',
          flex: 1,
        }}
      >
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isTR ? 'Dokümantasyonda ara...' : 'Search documentation...'}
            style={{
              height: '34px',
              padding: '0 10px',
              borderRadius: '8px',
              border: `1px solid ${colors.border}`,
              background: colors.surface,
              color: colors.text,
              fontSize: '12.5px',
            }}
          />

          {DOC_CATEGORY_ORDER.map((cat) => {
            const items = visibleSections.filter((s) => s.category === cat);
            if (items.length === 0) return null;
            return (
              <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <div
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: colors.muted,
                    padding: '4px 10px',
                  }}
                >
                  {isTR ? DOC_CATEGORY_LABELS[cat].tr : DOC_CATEGORY_LABELS[cat].en}
                </div>
                {items.map((sec) => {
                  const isActive = sec.id === active.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => select(sec.id)}
                      style={{
                        textAlign: 'left',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: 'none',
                        background: isActive ? colors.accentBg : 'transparent',
                        color: isActive ? colors.accent : colors.text,
                        fontSize: '13px',
                        fontWeight: isActive ? 700 : 500,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span style={{ fontSize: '10.5px', color: isActive ? colors.accent : colors.muted, fontFamily: "'JetBrains Mono', monospace" }}>
                        {sec.step}
                      </span>
                      <span>{isTR ? sec.labelTr : sec.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </aside>

        <main style={{ minWidth: 0, maxWidth: '860px' }}>
          <div style={{ marginBottom: '22px' }}>
            <span
              style={{
                display: 'inline-block',
                padding: '3px 9px',
                borderRadius: '6px',
                background: colors.accentBg,
                color: colors.accent,
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.05em',
                marginBottom: '10px',
              }}
            >
              {isTR ? active.badgeTr : active.badgeEn}
            </span>
            <h1 style={{ fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.025em' }}>
              {isTR ? active.titleTr : active.titleEn}
            </h1>
            <p style={{ fontSize: '15px', color: colors.muted, margin: 0, lineHeight: 1.6 }}>
              {isTR ? active.subtitleTr : active.subtitleEn}
            </p>
          </div>

          {active.render({ isDark, isTR, lang, colors })}

          <div
            style={{
              marginTop: '44px',
              paddingTop: '20px',
              borderTop: `1px solid ${colors.border}`,
              display: 'flex',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            {prev ? (
              <button type="button" onClick={() => select(prev.id)} style={{ ...navBtn, height: '38px', padding: '0 14px' }}>
                ← {isTR ? prev.labelTr : prev.labelEn}
              </button>
            ) : <div />}
            {next && (
              <button
                type="button"
                onClick={() => select(next.id)}
                style={{ ...navBtn, height: '38px', padding: '0 14px', borderColor: colors.accent, background: colors.accentBg, color: colors.accent }}
              >
                {isTR ? next.labelTr : next.labelEn} →
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
