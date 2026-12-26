import { GanttGL } from '../../gantt';
import { getArchitectureDemo } from '../../studio/demoDatasets';
import { CodeBlock } from '../components/CodeBlock';
import { LiveDemoBox } from '../components/LiveDemoBox';
import { SimpleTable } from '../components/SimpleTable';
import type { DocSectionDef } from '../types';

const h3 = { fontSize: '18px', fontWeight: 700, margin: '26px 0 8px' };

export const interactionsSection: DocSectionDef = {
  id: 'interactions',
  step: '04',
  category: 'ux',
  badgeEn: 'STEP 4 · INTERACTION',
  badgeTr: 'ADIM 4 · ETKİLEŞİM',
  labelEn: 'Interactions & Zoom',
  labelTr: 'Etkileşim & Yakınlaştırma',
  titleEn: 'Drag, Resize, Reorder & Keyboard Shortcuts',
  titleTr: 'Sürükle, Boyutlandır, Sırala & Kısayollar',
  subtitleEn: 'Every mouse gesture, shortcut key, zoom setting, and read-only configuration option.',
  subtitleTr: 'Tüm fare hareketleri, klavye kısayolları, yakınlaştırma ayarları ve salt-okunur mod.',
  render: ({ isDark, isTR, lang, colors }) => (
    <div>
      <h3 style={h3}>{isTR ? 'Hareketler & Kısayollar' : 'Gestures & Shortcuts'}</h3>
      <SimpleTable
        colors={colors}
        headers={[isTR ? 'İşlem' : 'Action', isTR ? 'Nasıl Yapılır' : 'How to Trigger']}
        rows={[
          [isTR ? 'Görevi Taşı' : 'Move Task', isTR ? 'Çubuğu yatayda sürükleyin' : 'Drag bar body horizontally'],
          [isTR ? 'Süre Değiştir' : 'Resize Task', isTR ? 'Çubuğun sol veya sağ kenarını sürükleyin' : 'Drag left or right 8px bar edge'],
          [isTR ? 'Grubu Kaydır' : 'Shift Group', isTR ? 'Grup özet çubuğunu sürükleyin' : 'Drag group summary bracket bar'],
          [isTR ? 'Sırala / Taşı' : 'Tree Reorder', isTR ? 'Sol ağaç satırlarını sürükleyip bırakın' : 'Drag rows inside the left tree'],
          [isTR ? 'El Aracı (Pan)' : 'Hand Pan', isTR ? 'Space basılı tutup veya orta tuşla sürükleyin' : 'Hold Space + drag, or middle mouse'],
          [isTR ? 'Yakınlaştır' : 'Zoom In / Out', 'Ctrl/Cmd + Wheel, Ctrl + +, Ctrl + -'],
          [isTR ? 'Zoom Sıfırla' : 'Reset Zoom', 'Ctrl/Cmd + 0 (28px/day)'],
          [isTR ? 'Geri Al / Yinele' : 'Undo / Redo', 'Ctrl/Cmd + Z  /  Ctrl/Cmd + Y'],
          [isTR ? 'Günü Sabitle' : 'Pin Day Guide', isTR ? 'Tarih cetveline veya boş alana tıklayın' : 'Click date ruler or empty grid area'],
          [isTR ? 'Bilgi / Düzenle' : 'Inspect / Edit', isTR ? 'Tek tık: Bilgi · Çift tık: Düzenle' : 'Single-click: Info · Double-click: Edit'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'Görünüm ve Zoom Parametreleri' : 'Viewport & Zoom Props'}</h3>
      <SimpleTable
        colors={colors}
        headers={['Prop', 'Type', 'Default', isTR ? 'Açıklama' : 'Description']}
        rows={[
          ['editable', 'boolean', 'true', isTR ? 'Düzenleme jestlerini açar/kapatır.' : 'Enables drag, resize, reorder, and edit.'],
          ['dayWidth', 'number', 'undefined', isTR ? 'Controlled günlük piksel genişliği (8–64).' : 'Controlled pixels per day (8–64).'],
          ['defaultDayWidth', 'number', '28', isTR ? 'Başlangıç zoom genişliği.' : 'Initial uncontrolled pixels per day.'],
          ['rowHeight', 'number', '38', isTR ? 'Satır yüksekliği (px).' : 'Row height in pixels.'],
          ['height', 'number | string', 'undefined', isTR ? 'Dikey kaydırma için maksimum yükseklik.' : 'Max viewport height for vertical scroll.'],
          ['showToolbar', 'boolean', 'true', isTR ? 'Üst araç çubuğunu gösterir.' : 'Toggles top toolbar.'],
          ['showHintBar', 'boolean', 'true', isTR ? 'Alt ipucu satırını gösterir.' : 'Toggles bottom usage hint bar.'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'Salt-Okunur (Müşteri Görünümü) Örneği' : 'Read-Only Client View Example'}</h3>
      <CodeBlock
        title="ReadOnlyView.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`<GanttGL
  groups={groups}
  editable={false}
  defaultDayWidth={22}
  rowHeight={36}
  height={420}
  showHintBar={false}
/>`}
      />

      <LiveDemoBox
        title={isTR ? 'Sürükle & Çift Tıkla Deneyin' : 'Try Dragging & Double-Clicking'}
        colors={colors}
      >
        <GanttGL
          defaultGroups={getArchitectureDemo(lang)}
          theme={isDark ? 'apple-dark' : 'apple-light'}
          locale={lang}
          editable
          showHintBar={false}
        />
      </LiveDemoBox>
    </div>
  ),
};
