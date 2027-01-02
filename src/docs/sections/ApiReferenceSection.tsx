import { CodeBlock } from '../components/CodeBlock';
import { SimpleTable } from '../components/SimpleTable';
import type { DocSectionDef } from '../types';

const h3 = { fontSize: '18px', fontWeight: 700, margin: '26px 0 8px' };

export const apiReferenceSection: DocSectionDef = {
  id: 'api-reference',
  step: '09',
  category: 'reference',
  badgeEn: 'REFERENCE · API',
  badgeTr: 'REFERANS · API',
  labelEn: 'API Reference',
  labelTr: 'API Referansı',
  titleEn: 'Complete GanttProps & GanttApi Reference',
  titleTr: 'Tam GanttProps & GanttApi Referansı',
  subtitleEn: 'Every prop, default value, and all 15 imperative ref methods exposed by GanttGL.',
  subtitleTr: 'GanttGL bileşeninin tüm prop’ları, varsayılan değerleri ve 15 imperative ref metodu.',
  render: ({ isDark, isTR, colors }) => (
    <div>
      <h3 style={h3}>{isTR ? 'GanttProps Parametreleri' : 'GanttProps Summary'}</h3>
      <SimpleTable
        colors={colors}
        headers={['Prop', 'Type', 'Default', isTR ? 'Açıklama' : 'Description']}
        rows={[
          ['groups', 'GanttGroup[]', '—', isTR ? 'Controlled veri kaynağı.' : 'Controlled groups data source.'],
          ['defaultGroups', 'GanttGroup[]', '[]', isTR ? 'Uncontrolled başlangıç verisi.' : 'Uncontrolled initial data source.'],
          ['onChange', '(next) => void', '—', isTR ? 'Veri değiştiğinde tetiklenir.' : 'Called on schedule mutations.'],
          ['startDate', 'Date', 'today', isTR ? 'Proje başlangıç tarihi.' : 'Timeline base start date.'],
          ['leadDays', 'number', '0', isTR ? 'Bugüne eklenen başlangıç ofseti.' : 'Lead days added when startDate unset.'],
          ['workdaysOnly', 'boolean', 'true', isTR ? 'Hafta sonlarını atlar.' : 'Skips Saturday & Sunday.'],
          ['holidays', 'string[]', '—', isTR ? 'ISO tatil tarihleri.' : 'ISO holiday dates to skip.'],
          ['editable', 'boolean', 'true', isTR ? 'Düzenleme modunu açar/kapatır.' : 'Enables editing interactions.'],
          ['theme', 'ThemeName | Partial', "'apple-dark'", isTR ? 'Tema preset veya override.' : 'Theme preset or token override.'],
          ['locale', "'en' | 'tr' | Partial", "'en'", isTR ? 'Dil kodu veya override.' : 'Locale preset or label override.'],
          ['dayWidth', 'number', '—', isTR ? 'Controlled gün genişliği.' : 'Controlled px per day (8–64).'],
          ['defaultDayWidth', 'number', '28', isTR ? 'Varsayılan gün genişliği.' : 'Initial uncontrolled px per day.'],
          ['rowHeight', 'number', '38', isTR ? 'Satır yüksekliği (px).' : 'Row height in pixels.'],
          ['treeWidth', 'number', 'auto', isTR ? 'Sol ağaç kolon genişliği (controlled, px).' : 'Controlled left tree width in px.'],
          ['defaultTreeWidth', 'number', 'auto', isTR ? 'Başlangıç sol ağaç genişliği (px).' : 'Initial uncontrolled tree width in px.'],
          ['resizableTree', 'boolean', 'true', isTR ? 'Sol ağaç kenarından sürükleyerek boyutlandırma.' : 'Allows dragging tree right border to resize.'],
          ['minTreeWidth', 'number', '140', isTR ? 'Minimum ağaç genişliği (px).' : 'Minimum resizable tree width in px.'],
          ['maxTreeWidth', 'number', '520', isTR ? 'Maksimum ağaç genişliği (px).' : 'Maximum resizable tree width in px.'],
          ['onTreeWidthChange', '(w) => void', '—', isTR ? 'Ağaç genişliği değiştiğinde tetiklenir.' : 'Fired when tree column is resized.'],
          ['gridOptions', 'GanttGridOptions', '—', isTR ? 'Çizgi, hafta aralığı ve çubuk ayarları.' : 'Grid lines, week interval & bar sizing.'],
          ['getRowStyle', '(row, ctx) => Style', '—', isTR ? 'Satır bazlı WebGL/CSS stil kancası.' : 'Per-row WebGL & CSS style hook.'],
          ['height', 'number | string', '—', isTR ? 'Maksimum viewport yüksekliği.' : 'Max height for vertical scroll.'],
          ['showToolbar', 'boolean', 'true', isTR ? 'Araç çubuğu görünürlüğü.' : 'Shows top toolbar.'],
          ['showHintBar', 'boolean', 'true', isTR ? 'Alt ipucu satırı.' : 'Shows bottom usage hint.'],
          ['showProgress', 'boolean', 'true', isTR ? 'İlerleme çubukları.' : 'Shows progress bar overlay.'],
          ['showDependencies', 'boolean', 'true', isTR ? 'Bağımlılık okları.' : 'Shows FS dependency connectors.'],
          ['showTodayMarker', 'boolean', 'true', isTR ? 'Bugün çizgisi.' : 'Shows vertical Today marker.'],
          ['groupColumnTitle', 'string', 'locale', isTR ? 'Sol kolon başlığı.' : 'Overrides left tree header.'],
          ['className', 'string', '—', isTR ? 'Kök div CSS sınıfı.' : 'Custom class on root wrapper.'],
          ['renderTreeHeader', '(props) => ReactNode', '—', isTR ? 'Özel sol başlık şablonu.' : 'Custom left tree header template.'],
          ['renderGroupRow', '(props) => ReactNode', '—', isTR ? 'Özel grup satırı şablonu (defaultContent + parts).' : 'Custom group row template (defaultContent + parts).'],
          ['renderTaskRow', '(props) => ReactNode', '—', isTR ? 'Özel görev satırı şablonu (defaultContent + parts).' : 'Custom task row template (defaultContent + parts).'],
          ['unstyledTreeRows', 'boolean', 'false', isTR ? 'Satır kabuğu stillerini sıfırlar (ham TSX modu).' : 'Strips default row shell styles for raw TSX.'],
          ['unstyledTreeHeader', 'boolean', 'false', isTR ? 'Başlık kabuğu stillerini sıfırlar (ham TSX modu).' : 'Strips default header shell styles for raw TSX.'],
          ['renderTaskBar', '(props) => ReactNode', '—', isTR ? 'Özel görev çubuğu şablonu.' : 'Custom task bar overlay template.'],
          ['renderGroupBar', '(props) => ReactNode', '—', isTR ? 'Özel grup çubuğu şablonu.' : 'Custom group bar overlay template.'],
          ['renderTimelineRow', '(props) => ReactNode', '—', isTR ? 'Tam şerit zaman çizelgesi katmanı.' : 'Full timeline lane overlay template.'],
          ['renderRulerTick', '(props) => ReactNode', '—', isTR ? 'Özel tarih cetveli etiketi.' : 'Custom date ruler tick template.'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'GanttApi Ref Metodları (15 Adet)' : 'GanttApi Imperative Ref Methods (15)'}</h3>
      <SimpleTable
        colors={colors}
        headers={[isTR ? 'Metod' : 'Method', isTR ? 'Dönüş' : 'Returns', isTR ? 'İşlev' : 'Description']}
        rows={[
          ['zoomIn()', 'void', isTR ? 'Gün genişliğini +4px artırır.' : 'Increases dayWidth by +4px.'],
          ['zoomOut()', 'void', isTR ? 'Gün genişliğini -4px azaltır.' : 'Decreases dayWidth by -4px.'],
          ['resetZoom()', 'void', isTR ? '28px/gün değerine sıfırlar.' : 'Resets zoom to 28px/day.'],
          ['setDayWidth(w)', 'void', isTR ? 'Özel genişliğe ayarlar (8–64).' : 'Sets clamped dayWidth (8–64).'],
          ['scrollToDay(day)', 'void', isTR ? 'İlgili güne yatay kaydırır.' : 'Scrolls horizontally to day.'],
          ['scrollToToday()', 'void', isTR ? 'Bugün çizgisine kaydırır.' : 'Scrolls to Today marker.'],
          ['expandAll()', 'void', isTR ? 'Tüm grupları açar.' : 'Expands all collapsed groups.'],
          ['collapseAll()', 'void', isTR ? 'Tüm grupları daraltır.' : 'Collapses every group.'],
          ['layoutParallel()', 'void', isTR ? 'Grupları Gün 1’e hizalar.' : 'Aligns all groups to Day 0.'],
          ['layoutSequential()', 'void', isTR ? 'Grupları sıralı dizer.' : 'Chains all tasks sequentially.'],
          ['undo()', 'void', isTR ? 'Son değişikliği geri alır.' : 'Reverts last history snapshot.'],
          ['redo()', 'void', isTR ? 'Geri alınan işlemi yineler.' : 'Reapplies undone snapshot.'],
          ['getSummary()', 'Summary', isTR ? 'Süre, görev ve % ilerleme özeti.' : 'Returns span, count & progress.'],
          ['exportJSON()', 'string', isTR ? 'Tarihli JSON çıktısı üretir.' : 'Exports schedule JSON string.'],
          ['exportCSV()', 'string', isTR ? 'RFC-4180 CSV çıktısı üretir.' : 'Exports schedule CSV string.'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'useRef<GanttApi> Örneği' : 'Imperative Ref Example'}</h3>
      <CodeBlock
        title="ExportControls.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`import { useRef } from 'react';
import { GanttGL, type GanttApi } from 'ganttgl';

export function ExportControls({ groups }) {
  const apiRef = useRef<GanttApi>(null);

  const handleExport = () => {
    const csv = apiRef.current?.exportCSV();
    const sum = apiRef.current?.getSummary();
    console.log(sum?.taskCount, csv);
  };

  return (
    <>
      <button onClick={handleExport}>
        ${isTR ? 'CSV Dışa Aktar' : 'Export CSV'}
      </button>
      <GanttGL
        ref={apiRef}
        defaultGroups={groups}
      />
    </>
  );
}`}
      />
    </div>
  ),
};
