import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { SimpleTable } from '../components/SimpleTable';
import type { DocSectionDef } from '../types';

const h3 = { fontSize: '18px', fontWeight: 700, margin: '26px 0 8px' };

export const themingI18nSection: DocSectionDef = {
  id: 'theming-i18n',
  step: '07',
  category: 'ux',
  badgeEn: 'STEP 7 · THEME',
  badgeTr: 'ADIM 7 · TEMA',
  labelEn: 'Themes & i18n',
  labelTr: 'Temalar & Dil',
  titleEn: 'Dual-Bridge Theme Engine & Localization',
  titleTr: 'Çift Köprülü Tema Motoru & Çoklu Dil (TR/EN)',
  subtitleEn: 'Synchronize DOM colors and WebGL RGBA buffers from a single token object, and customize every UI label.',
  subtitleTr: 'Tek bir token nesnesiyle DOM renkleri ve WebGL RGBA değerlerini eşzamanlı yönetin; tüm metinleri özelleştirin.',
  render: ({ isDark, isTR, lang, colors }) => (
    <div>
      <Callout
        type="info"
        title={isTR ? 'Neden Çift Köprülü (Dual-Bridge)?' : 'Why Dual-Bridge?'}
        isDark={isDark}
        colors={colors}
      >
        {isTR
          ? 'WebGL ve HTML5 Canvas CSS değişkenlerini okuyamaz. GanttGL hem CSS renklerini hem de normalize [r, g, b, a] GPU renklerini tek nesnede üretir.'
          : 'WebGL and Canvas cannot read CSS variables. GanttGL emits both DOM CSS strings and normalized [r, g, b, a] GPU colors from one object.'}
      </Callout>

      <h3 style={h3}>{isTR ? 'Yerleşik Tema Presetleri' : 'Built-In Theme Presets'}</h3>
      <SimpleTable
        colors={colors}
        headers={['Preset', isTR ? 'Mod' : 'Mode', isTR ? 'Görünüm' : 'Appearance']}
        rows={[
          ['apple-dark', 'Dark', isTR ? 'Varsayılan koyu cam tasarım (#0c101a).' : 'Default sleek dark theme (#0c101a).'],
          ['apple-light', 'Light', isTR ? 'Temiz açık arayüz (#ffffff).' : 'Clean crisp light theme (#ffffff).'],
          ['dark', 'Dark', isTR ? 'apple-dark koyu varyantı.' : 'Alias for dark palette.'],
          ['light', 'Light', isTR ? 'apple-light açık varyantı.' : 'Alias for light palette.'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'Özel Tema Token Override Örneği' : 'Custom Theme Token Overrides'}</h3>
      <CodeBlock
        title="CustomTheme.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`<GanttGL
  defaultGroups={groups}
  theme={{
    name: '${isDark ? 'apple-dark' : 'apple-light'}',
    accent: '#10b981',
    accentSoft: 'rgba(16, 185, 129, 0.14)',
    canvasTodayLine: [0.06, 0.72, 0.51, 0.9],
  }}
/>`}
      />

      <h3 style={h3}>{isTR ? 'Çoklu Dil (i18n) ve Özel Etiketler' : 'Localization (EN / TR) & Overrides'}</h3>
      <CodeBlock
        title="CustomLocale.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`import { GanttGL, detectBrowserLocale } from 'ganttgl';

const autoLang = detectBrowserLocale(); // 'en' | 'tr'

<GanttGL
  defaultGroups={groups}
  locale={{
    code: '${lang}',
    groupColumnTitle: '${isTR ? 'İş Paketi / Görev' : 'Workstream / Task'}',
    todayLabel: '${isTR ? 'BUGÜN' : 'NOW'}',
  }}
/>`}
      />

      <h3 style={h3}>{isTR ? 'Sık Kullanılan GanttThemeTokens Alanları' : 'Key GanttThemeTokens Fields'}</h3>
      <SimpleTable
        colors={colors}
        headers={['Token', 'Type', isTR ? 'Etkilediği Alan' : 'Controls']}
        rows={[
          ['bg / bgElevated', 'string', isTR ? 'Ana arka plan ve panel yüzeyi.' : 'Main background and elevated panels.'],
          ['accent / accentSoft', 'string', isTR ? 'Aktif butonlar ve vurgu rozetleri.' : 'Active controls and highlight badges.'],
          ['border / borderStrong', 'string', isTR ? 'Bölme çizgileri ve çerçeveler.' : 'Dividers and control borders.'],
          ['canvasClear', 'RGBA', isTR ? 'WebGL tuval temizleme rengi.' : 'WebGL clearColor background.'],
          ['canvasGroupBar', 'RGBA', isTR ? 'Grup özet çubuğu rengi.' : 'Group summary bracket bar color.'],
          ['canvasTodayLine', 'RGBA', isTR ? 'Bugün dikey çizgi rengi.' : 'Today vertical marker line color.'],
          ['canvasDependency', 'RGBA', isTR ? 'Bağımlılık oku rengi.' : 'Finish-to-start connector color.'],
        ]}
      />
    </div>
  ),
};
