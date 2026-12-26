import React, { useMemo } from 'react';
import { GanttGL } from '../../gantt';
import { GanttGLLogo } from '../../components/GanttGLLogo';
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
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(124, 58, 237, 0.085)';
  const heroMask =
    'radial-gradient(ellipse 84% 72% at 50% 24%, #000 32%, rgba(0, 0, 0, 0.48) 65%, transparent 100%)';

  return (
    <section style={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
      {/* Animated Grid Backdrop + Subtle Floating Brand Bars */}
      <div
        aria-hidden="true"
        className="gantt-hero-grid"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          backgroundImage: `linear-gradient(to right, ${gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${gridColor} 1px, transparent 1px)`,
          backgroundSize: '44px 44px',
          maskImage: heroMask,
          WebkitMaskImage: heroMask,
        }}
      />

      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
        <div
          className="gantt-hero-bar-1"
          style={{
            position: 'absolute',
            top: '92px',
            left: '8%',
            width: '140px',
            height: '8px',
            borderRadius: '999px',
            background: isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(37, 99, 235, 0.18)',
          }}
        />
        <div
          className="gantt-hero-bar-2"
          style={{
            position: 'absolute',
            top: '154px',
            right: '9%',
            width: '165px',
            height: '8px',
            borderRadius: '999px',
            background: isDark ? 'rgba(45, 212, 191, 0.22)' : 'rgba(13, 148, 136, 0.18)',
          }}
        />
        <div
          className="gantt-hero-bar-3"
          style={{
            position: 'absolute',
            top: '238px',
            left: '14%',
            width: '110px',
            height: '8px',
            borderRadius: '999px',
            background: isDark ? 'rgba(167, 139, 250, 0.22)' : 'rgba(124, 58, 237, 0.16)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '88px',
            right: '21%',
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: colors.amber,
            opacity: isDark ? 0.55 : 0.45,
          }}
        />
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '44px 24px 36px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        {/* Centered Large Hero Logo */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
          <GanttGLLogo size={116} glow />
        </div>

        <h1 style={{ fontSize: 'clamp(34px, 5vw, 58px)', lineHeight: 1.08, fontWeight: 800, letterSpacing: '-0.035em', margin: '0 auto 18px', maxWidth: '880px' }}>
          {isTR ? (
            <>
              React için{' '}
              <span className={isDark ? 'gantt-hero-gradient-dark' : 'gantt-hero-gradient-light'}>
                WebGL &amp; Canvas
              </span>
              <br />
              Gantt Çizelgesi
            </>
          ) : (
            <>
              The{' '}
              <span className={isDark ? 'gantt-hero-gradient-dark' : 'gantt-hero-gradient-light'}>
                WebGL &amp; Canvas
              </span>
              <br />
              Gantt Chart for React
            </>
          )}
        </h1>

        <p style={{ fontSize: 'clamp(15px, 2vw, 18px)', lineHeight: 1.65, color: colors.muted, maxWidth: '660px', margin: '0 auto 28px' }}>
          {isTR
            ? 'Tek bir GPU draw call ile 60 FPS akıcılık. Sürükle-bırak planlama, kenarlardan süre ayarlama, bağımlılık okları, iş günü takvimi ve TR/EN tema motoru — tamamen ücretsiz ve açık kaynak.'
            : 'Single-draw-call batched GPU rendering at 60 FPS. Interactive drag & resize, dependency connectors, workday calendars, tree reordering, and dual-bridge themes — 100% free under MIT.'}
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '22px' }}>
          <button
            type="button"
            onClick={onOpenStudio}
            style={{
              height: '44px',
              padding: '0 22px',
              borderRadius: '10px',
              border: 'none',
              background: colors.ctaGradient,
              color: '#fff',
              fontSize: '14.5px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              boxShadow: '0 10px 26px rgba(37, 99, 235, 0.28)',
            }}
          >
            <MaterialIcon name="play_arrow" size={19} filled />
            <span>{isTR ? 'Canlı Stüdyo' : 'Live Studio'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenDocs}
            style={{
              height: '44px',
              padding: '0 22px',
              borderRadius: '10px',
              border: `1px solid ${colors.cardBorder}`,
              background: colors.card,
              color: colors.text,
              fontSize: '14.5px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
            }}
          >
            <MaterialIcon name="menu_book" size={18} color={colors.purple} />
            <span>{isTR ? 'Dokümantasyon' : 'Docs'}</span>
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '40px' }}>
          {[
            { key: 'npm', cmd: 'npm i ganttgl', color: colors.blue },
            { key: 'npx', cmd: 'npx ganttgl init', color: colors.teal },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onCopy(item.key, item.cmd)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 14px',
                borderRadius: '9px',
                border: `1px solid ${colors.border}`,
                background: isDark ? '#0B1120' : '#FFFFFF',
                color: colors.text,
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '12.5px',
                cursor: 'pointer',
              }}
            >
              <span style={{ color: item.color, fontWeight: 700 }}>$</span>
              <span>{item.cmd}</span>
              <MaterialIcon
                name={copiedKey === item.key ? 'check' : 'content_copy'}
                size={14}
                color={copiedKey === item.key ? colors.teal : colors.muted}
              />
            </button>
          ))}
        </div>

        <div
          style={{
            textAlign: 'left',
            padding: '14px',
            borderRadius: '16px',
            border: `1px solid ${colors.cardBorder}`,
            background: colors.card,
            boxShadow: isDark ? '0 24px 64px rgba(0,0,0,0.45)' : '0 20px 50px rgba(15,23,42,0.08)',
          }}
        >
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
      </div>
    </section>
  );
};
