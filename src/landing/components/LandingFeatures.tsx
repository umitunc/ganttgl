import React from 'react';
import { MaterialIcon } from '../../components/MaterialIcon';
import type { LandingColors } from '../theme';

interface LandingFeaturesProps {
  isDark: boolean;
  isTR: boolean;
  colors: LandingColors;
}

type Tone = 'blue' | 'teal' | 'purple' | 'amber';

interface FeatureItem {
  icon: string;
  tone: Tone;
  title: string;
  desc: string;
}

const FEATURES_EN: FeatureItem[] = [
  { icon: 'bolt', tone: 'blue', title: 'Batched WebGL Engine', desc: 'Renders rows, grid lines, dependency connectors, group brackets, and progress bars in a single GPU draw call with automatic Canvas 2D fallback.' },
  { icon: 'open_with', tone: 'teal', title: 'Drag, Resize & Reorder', desc: 'Drag task bars horizontally, resize from either edge, shift entire groups, or reorder the collapsible left tree via drag-and-drop.' },
  { icon: 'calendar_month', tone: 'purple', title: 'Workdays & Holidays', desc: 'Built-in Mon–Fri workday calendar skips weekends and custom ISO holidays automatically, or toggle 7-day calendar mode on the fly.' },
  { icon: 'account_tree', tone: 'amber', title: 'Dependencies & Today Line', desc: 'Finish-to-start orthogonal connector lines and a live Today marker are batched right into the same WebGL geometry pass.' },
  { icon: 'palette', tone: 'blue', title: 'Dual-Bridge Themes & i18n', desc: 'Synchronized DOM + Canvas tokens for apple-dark, apple-light, dark, and light themes, plus built-in English and Turkish locales.' },
  { icon: 'inventory_2', tone: 'teal', title: 'Zero Dependencies & Ref API', desc: 'Pure React >=18 peer dependency only. Includes imperative GanttApi ref methods, 50-step Undo/Redo, JSON/CSV export, and custom slots.' },
];

const FEATURES_TR: FeatureItem[] = [
  { icon: 'bolt', tone: 'blue', title: 'Toplu WebGL Motoru', desc: 'Satırları, ızgara çizgilerini, bağımlılık oklarını, grup parantezlerini ve ilerleme çubuklarını tek GPU draw call ile çizer; Canvas 2D fallback dahildir.' },
  { icon: 'open_with', tone: 'teal', title: 'Sürükle, Boyutlandır & Sırala', desc: 'Görev çubuklarını yatayda sürükleyin, kenarlarından süresini değiştirin, tüm grubu kaydırın veya sol ağaçta sürükle-bırak ile sıralayın.' },
  { icon: 'calendar_month', tone: 'purple', title: 'İş Günleri & Tatil Desteği', desc: 'Pazartesi–Cuma iş günü takvimi hafta sonlarını ve özel ISO tatillerini otomatik atlar; tek tıkla 7 günlük takvime geçebilirsiniz.' },
  { icon: 'account_tree', tone: 'amber', title: 'Bağımlılıklar & Bugün Çizgisi', desc: 'Finish-to-start dik açılı bağlantı okları ve canlı Bugün çizgisi aynı WebGL geometri geçişinde GPU üzerinden çizilir.' },
  { icon: 'palette', tone: 'blue', title: 'Çift Köprülü Tema & TR/EN', desc: 'apple-dark, apple-light, dark ve light temalarında senkronize DOM + Canvas tokenları ve yerleşik Türkçe/İngilizce dil desteği.' },
  { icon: 'inventory_2', tone: 'teal', title: 'Sıfır Bağımlılık & Ref API', desc: 'Yalnızca React >=18 peer dependency. GanttApi ref metodları, 50 adımlı Geri Al/Yinele, JSON/CSV dışa aktarma ve özel popover slotları.' },
];

function getToneStyle(tone: Tone, isDark: boolean, colors: LandingColors) {
  if (tone === 'teal') {
    return { fg: colors.teal, bg: isDark ? 'rgba(45, 212, 191, 0.14)' : 'rgba(13, 148, 136, 0.1)', border: isDark ? 'rgba(45, 212, 191, 0.28)' : 'rgba(13, 148, 136, 0.24)' };
  }
  if (tone === 'purple') {
    return { fg: colors.purple, bg: isDark ? 'rgba(167, 139, 250, 0.14)' : 'rgba(124, 58, 237, 0.1)', border: isDark ? 'rgba(167, 139, 250, 0.28)' : 'rgba(124, 58, 237, 0.24)' };
  }
  if (tone === 'amber') {
    return { fg: colors.amber, bg: isDark ? 'rgba(251, 191, 36, 0.14)' : 'rgba(217, 119, 6, 0.1)', border: isDark ? 'rgba(251, 191, 36, 0.28)' : 'rgba(217, 119, 6, 0.24)' };
  }
  return { fg: colors.blue, bg: isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(37, 99, 235, 0.1)', border: isDark ? 'rgba(56, 189, 248, 0.28)' : 'rgba(37, 99, 235, 0.24)' };
}

export const LandingFeatures: React.FC<LandingFeaturesProps> = ({ isDark, isTR, colors }) => {
  const items = isTR ? FEATURES_TR : FEATURES_EN;
  return (
    <section id="features" style={{ maxWidth: '1200px', margin: '0 auto', padding: '56px 24px 36px' }}>
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <h2 style={{ fontSize: 'clamp(26px, 3.4vw, 36px)', fontWeight: 800, letterSpacing: '-0.025em', margin: '0 0 10px' }}>
          {isTR ? 'Neden GanttGL?' : 'Engineered for Speed & Simplicity'}
        </h2>
        <p style={{ fontSize: '15.5px', color: colors.muted, maxWidth: '600px', margin: '0 auto' }}>
          {isTR
            ? 'Ticari kütüphane lisansları ve ağır DOM ağaçları olmadan kurumsal proje planlama deneyimi.'
            : 'Enterprise scheduling UX without commercial seat licenses or thousands of sluggish DOM nodes.'}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '16px' }}>
        {items.map((f) => {
          const ts = getToneStyle(f.tone, isDark, colors);
          return (
            <div key={f.title} style={{ padding: '22px', borderRadius: '14px', border: `1px solid ${colors.cardBorder}`, background: colors.card }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: ts.bg,
                  border: `1px solid ${ts.border}`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '12px',
                }}
              >
                <MaterialIcon name={f.icon} size={22} color={ts.fg} />
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 8px' }}>{f.title}</h3>
              <p style={{ fontSize: '13.5px', lineHeight: 1.6, color: colors.muted, margin: 0 }}>{f.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
