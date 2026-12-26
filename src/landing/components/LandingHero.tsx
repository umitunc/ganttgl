import React, { useMemo } from 'react';
import { GanttGL, GANTTGL_VERSION } from '../../gantt';
import { MaterialIcon } from '../../components/MaterialIcon';
import { getArchitectureDemo } from '../../studio/demoDatasets';
import type { LandingColors } from '../theme';

interface LandingHeroProps {
  isDark: boolean;
  isTR: boolean;
  lang: 'tr' | 'en';
  colors: LandingColors;
  copiedKey: string | null;
  onCopy: (key: string, value: string) => void;
  onOpenStudio: () => void;
  onOpenDocs: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  isDark, isTR, lang, colors, copiedKey, onCopy, onOpenStudio, onOpenDocs,
}) => {
  const demoGroups = useMemo(() => getArchitectureDemo(lang), [lang]);

  return (
    <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '44px 24px 36px', textAlign: 'center' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '5px 14px', borderRadius: '999px', border: `1px solid ${colors.cardBorder}`, background: colors.card, fontSize: '12px', fontWeight: 700, color: colors.accent, marginBottom: '20px' }}>
        <span>v{GANTTGL_VERSION}</span>
        <span style={{ opacity: 0.4 }}>•</span>
        <span>{isTR ? 'Sıfır Bağımlılık · MIT Lisansı' : 'Zero Dependencies · MIT Licensed'}</span>
      </div>

      <h1 style={{ fontSize: 'clamp(34px, 5vw, 58px)', lineHeight: 1.08, fontWeight: 800, letterSpacing: '-0.035em', margin: '0 auto 18px', maxWidth: '860px' }}>
        {isTR ? (
          <>React için <span style={{ color: colors.accent }}>WebGL &amp; Canvas</span><br />Gantt Çizelgesi</>
        ) : (
          <>The <span style={{ color: colors.accent }}>WebGL &amp; Canvas</span><br />Gantt Chart for React</>
        )}
      </h1>

      <p style={{ fontSize: 'clamp(15px, 2vw, 18.5px)', lineHeight: 1.65, color: colors.muted, maxWidth: '680px', margin: '0 auto 28px' }}>
        {isTR
          ? 'Tek bir GPU draw call ile 60 FPS akıcılık. Sürükle-bırak planlama, kenarlardan süre ayarlama, bağımlılık okları, iş günü takvimi ve TR/EN tema motoru — tamamen ücretsiz ve açık kaynak.'
          : 'Single-draw-call batched GPU rendering at 60 FPS. Interactive drag & resize, dependency connectors, workday calendars, tree reordering, and dual-bridge themes — 100% free under MIT.'}
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '22px' }}>
        <button
          type="button"
          onClick={onOpenStudio}
          style={{
            height: '44px', padding: '0 22px', borderRadius: '10px', border: 'none',
            background: colors.ctaGradient, color: '#fff', fontSize: '14.5px', fontWeight: 700,
            cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '7px',
          }}
        >
          <MaterialIcon name="play_arrow" size={19} filled />
          <span>{isTR ? 'Canlı Stüdyo' : 'Live Studio'}</span>
        </button>
        <button
          type="button"
          onClick={onOpenDocs}
          style={{
            height: '44px', padding: '0 22px', borderRadius: '10px',
            border: `1px solid ${colors.cardBorder}`, background: colors.card, color: colors.text,
            fontSize: '14.5px', fontWeight: 700, cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: '7px',
          }}
        >
          <MaterialIcon name="menu_book" size={18} />
          <span>{isTR ? 'Dokümantasyon' : 'Docs'}</span>
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '40px' }}>
        {[
          { key: 'npm', cmd: 'npm i ganttgl' },
          { key: 'npx', cmd: 'npx ganttgl init' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => onCopy(item.key, item.cmd)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '9px 14px',
              borderRadius: '9px', border: `1px solid ${colors.border}`,
              background: isDark ? '#0B1120' : '#FFFFFF', color: colors.text,
              fontFamily: 'JetBrains Mono, monospace', fontSize: '12.5px', cursor: 'pointer',
            }}
          >
            <span style={{ color: colors.accent }}>$</span>
            <span>{item.cmd}</span>
            <MaterialIcon
              name={copiedKey === item.key ? 'check' : 'content_copy'}
              size={14}
              color={copiedKey === item.key ? '#10B981' : colors.muted}
            />
          </button>
        ))}
      </div>

      <div style={{ textAlign: 'left', padding: '14px', borderRadius: '16px', border: `1px solid ${colors.cardBorder}`, background: colors.card, boxShadow: isDark ? '0 24px 64px rgba(0,0,0,0.45)' : '0 20px 50px rgba(15,23,42,0.08)' }}>
        <GanttGL
          defaultGroups={demoGroups}
          theme={isDark ? 'apple-dark' : 'apple-light'}
          locale={lang}
          workdaysOnly
          showProgress
          showDependencies
          showTodayMarker
          editable
        />
      </div>
    </section>
  );
};
