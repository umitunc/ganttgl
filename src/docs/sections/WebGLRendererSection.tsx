import { CodeBlock } from '../components/CodeBlock';
import { SimpleTable } from '../components/SimpleTable';
import type { DocSectionDef } from '../types';

const h3 = { fontSize: '18px', fontWeight: 700, margin: '26px 0 8px' };

export const webglRendererSection: DocSectionDef = {
  id: 'webgl-renderer',
  step: '08',
  category: 'reference',
  badgeEn: 'ENGINE · WEBGL',
  badgeTr: 'MOTOR · WEBGL',
  labelEn: 'WebGL Renderer',
  labelTr: 'WebGL Motoru',
  titleEn: 'Batched WebGL & Canvas 2D Fallback',
  titleTr: 'Toplu WebGL & Canvas 2D Fallback',
  subtitleEn: 'Every visible row, grid line, connector, and task bar is drawn in a single GPU call.',
  subtitleTr: 'Görünür tüm satırlar, ızgara çizgileri, bağlantı okları ve çubuklar tek GPU çağrısında çizilir.',
  render: ({ isDark, isTR, colors }) => (
    <div>
      <h3 style={h3}>{isTR ? '6 Aşamalı Quad Pipeline' : '6-Stage GPU Quad Pipeline'}</h3>
      <SimpleTable
        colors={colors}
        headers={[isTR ? 'Sıra' : 'Pass', isTR ? 'Katman' : 'Layer', isTR ? 'Optimizasyon' : 'Optimization']}
        rows={[
          ['1', isTR ? 'Satır arka planları & ayraçlar' : 'Row stripes & dividers', isTR ? 'Hover ve vurgu tek geçişte.' : 'Zebra, highlight & hover batched.'],
          ['2', isTR ? 'Dikey gün / hafta ızgarası' : 'Day & week grid lines', isTR ? 'Sadece görünür sütun aralığı.' : 'O(visible columns) viewport culling.'],
          ['3', isTR ? 'Bugün çizgisi' : 'Today vertical marker', isTR ? 'Görünüm dışındaysa çizilmez.' : 'Skipped when outside viewport.'],
          ['4', isTR ? 'Bağımlılık okları (FS)' : 'Dependency connectors', isTR ? 'Dik açılı L-şekilli quadlar.' : 'Orthogonal L-shaped thin quads.'],
          ['5', isTR ? 'Grup özet çubukları' : 'Group summary brackets', isTR ? 'İlerleme dolgusu ve uç braketler.' : 'End-caps + inline progress bar.'],
          ['6', isTR ? 'Görev çubukları & tutamaçlar' : 'Task bars & resize handles', isTR ? 'Hover’da sol/sağ tutamaç.' : 'Handles appear only on hot rows.'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'Doğrudan Renderer Kullanımı' : 'Direct Renderer Usage'}</h3>
      <CodeBlock
        title="directRenderer.ts"
        langBadge="TS"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`import {
  WebGLGanttRenderer,
  resolveGanttTheme,
} from 'ganttgl';

const renderer = new WebGLGanttRenderer(canvas);
const theme = resolveGanttTheme('apple-dark');

console.log('GPU mode:', renderer.isWebGL);

renderer.render({
  rows,
  totalDays: 40,
  dayWidth: 28,
  rowHeight: 38,
  scrollX: 0,
  hoveredRowId: null,
  activeRowId: null,
  theme,
});

renderer.dispose();`}
      />

      <h3 style={h3}>{isTR ? 'Otomatik Canvas 2D Fallback' : 'Transparent Canvas 2D Fallback'}</h3>
      <SimpleTable
        colors={colors}
        headers={[isTR ? 'Durum' : 'Condition', isTR ? 'Davranış' : 'Behavior']}
        rows={[
          ['WebGL2 / WebGL1 OK', isTR ? 'Tek draw call GPU hızlandırması.' : 'Single gl.drawArrays() GPU pass.'],
          ['WebGL yok / kısıtlı', isTR ? 'Aynı quad listesi Canvas 2D ile çizilir.' : 'Identical quads drawn via Canvas 2D.'],
          ['Headless / JSDOM', isTR ? 'Hata vermeden güvenli no-op.' : 'Safe no-op without throwing.'],
          ['Retina / HiDPI', isTR ? 'DPR en fazla 2x olarak ölçeklenir.' : 'DPR clamped up to 2x automatically.'],
        ]}
      />
    </div>
  ),
};
