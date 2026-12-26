import React from 'react';
import type { LandingColors } from '../theme';

interface LandingComparisonProps {
  isTR: boolean;
  colors: LandingColors;
}

export const LandingComparison: React.FC<LandingComparisonProps> = ({ isTR, colors }) => {
  const rows = [
    [isTR ? 'Lisans' : 'License', 'MIT ($0 / yr)', isTR ? 'Ticari ($900+ / yıl)' : 'Commercial ($900+ / yr)', 'MIT'],
    [isTR ? 'Render Motoru' : 'Rendering Engine', 'WebGL Single Draw Call', 'DOM / SVG Nodes', 'DOM / SVG Nodes'],
    [isTR ? 'Çalışma Zamanı Bağımlılığı' : 'Runtime Dependencies', '0', 'Multiple', '3–10+'],
    [isTR ? 'Sürükle, Boyutlandır & Sırala' : 'Drag, Resize & Tree Reorder', '✅ Built-in', '✅ Built-in', isTR ? '⚠️ Kısmi' : '⚠️ Partial'],
    [isTR ? 'İş Günü & Tatil Takvimi' : 'Workdays & Holidays', '✅ Built-in', '✅ Built-in', '❌ Manual'],
    [isTR ? 'Bağımlılık Okları' : 'Dependency Connectors', '✅ Built-in', '✅ Built-in', isTR ? '⚠️ Kısmi' : '⚠️ Partial'],
    [isTR ? 'Dual-Bridge Dark/Light + TR/EN' : 'Dual-Bridge Themes + EN/TR', '✅ Built-in', '⚠️ Extra Setup', '❌ Manual'],
  ];

  const faqs = isTR
    ? [
        { q: 'Ticari projelerde ücretsiz kullanabilir miyim?', a: 'Evet. GanttGL %100 MIT lisanslıdır; ticari SaaS, iç araçlar ve açık kaynak projelerde sınırsız kullanılabilir.' },
        { q: 'WebGL desteklemeyen cihazlarda ne olur?', a: 'Renderer otomatik olarak şeffaf biçimde Canvas 2D fallback moduna geçer ve tüm özellikler eksiksiz çalışır.' },
        { q: 'Kendi bilgi veya düzenleme popover bileşenimi kullanabilir miyim?', a: 'Evet. renderInfoPopover ve renderEditPopover prop’ları ile tamamen özel arayüzler enjekte edebilirsiniz.' },
      ]
    : [
        { q: 'Can I use GanttGL in commercial SaaS products?', a: 'Yes. GanttGL is 100% MIT licensed with zero per-developer fees, royalties, or telemetry.' },
        { q: 'What happens if WebGL is unavailable?', a: 'WebGLGanttRenderer automatically falls back to Canvas 2D with identical layout, hit-testing, and theming.' },
        { q: 'Can I customize the task popovers and toolbar?', a: 'Yes. Pass renderInfoPopover, renderEditPopover, or renderToolbarExtra to inject your own React components.' },
      ];

  return (
    <section id="compare" style={{ maxWidth: '1060px', margin: '0 auto', padding: '44px 24px 56px', display: 'grid', gap: '48px' }}>
      <div>
        <h2 style={{ textAlign: 'center', fontSize: 'clamp(24px, 3vw, 32px)', fontWeight: 800, margin: '0 0 24px' }}>
          {isTR ? 'GanttGL Karşılaştırması' : 'How GanttGL Compares'}
        </h2>
        <div style={{ overflowX: 'auto', borderRadius: '14px', border: `1px solid ${colors.cardBorder}`, background: colors.card }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px', minWidth: '580px' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                <th style={{ textAlign: 'left', padding: '14px 16px', color: colors.muted }}>{isTR ? 'Özellik' : 'Feature'}</th>
                <th style={{ textAlign: 'left', padding: '14px 16px', color: colors.accent }}>GanttGL</th>
                <th style={{ textAlign: 'left', padding: '14px 16px', color: colors.muted }}>{isTR ? 'Ticari Gantt Paketleri' : 'Commercial Suites'}</th>
                <th style={{ textAlign: 'left', padding: '14px 16px', color: colors.muted }}>{isTR ? 'Standart DOM Kütüphaneleri' : 'DOM Libraries'}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} style={{ borderBottom: `1px solid ${colors.border}` }}>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{r[0]}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: colors.accent }}>{r[1]}</td>
                  <td style={{ padding: '12px 16px', color: colors.muted }}>{r[2]}</td>
                  <td style={{ padding: '12px 16px', color: colors.muted }}>{r[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 style={{ textAlign: 'center', fontSize: 'clamp(22px, 2.8vw, 28px)', fontWeight: 800, margin: '0 0 20px' }}>
          {isTR ? 'Sıkça Sorulan Sorular' : 'Frequently Asked Questions'}
        </h2>
        <div style={{ display: 'grid', gap: '10px', maxWidth: '780px', margin: '0 auto' }}>
          {faqs.map((item) => (
            <details key={item.q} style={{ padding: '14px 18px', borderRadius: '12px', border: `1px solid ${colors.cardBorder}`, background: colors.card }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '14px' }}>{item.q}</summary>
              <p style={{ margin: '10px 0 0', fontSize: '13.5px', lineHeight: 1.6, color: colors.muted }}>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};
