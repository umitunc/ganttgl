import { GanttGL } from '../../gantt';
import { getSaasRoadmapDemo } from '../../studio/demoDatasets';
import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { LiveDemoBox } from '../components/LiveDemoBox';
import { SimpleTable } from '../components/SimpleTable';
import type { DocSectionDef } from '../types';

const h3 = { fontSize: '18px', fontWeight: 700, margin: '26px 0 8px' };
const p = { fontSize: '14.5px', lineHeight: 1.7, margin: '0 0 10px' };

export const quickStartSection: DocSectionDef = {
  id: 'quickstart',
  step: '01',
  category: 'start',
  badgeEn: 'STEP 1 · SETUP',
  badgeTr: 'ADIM 1 · KURULUM',
  labelEn: 'Quick Start',
  labelTr: 'Hızlı Başlangıç',
  titleEn: 'Quick Start & Installation',
  titleTr: 'Kurulum & Hızlı Başlangıç',
  subtitleEn: 'Install GanttGL, define your first groups, and render an interactive WebGL chart in 3 short steps.',
  subtitleTr: 'GanttGL paketini kurun, ilk gruplarınızı tanımlayın ve 3 kısa adımda etkileşimli WebGL çizelgesi oluşturun.',
  render: ({ isDark, isTR, lang, colors }) => (
    <div>
      <LiveDemoBox
        title={isTR ? 'Canlı Önizleme' : 'Live Interactive Preview'}
        subtitle={
          isTR
            ? 'Çubukları sürükleyin, kenarlardan boyutlandırın veya çift tıklayıp düzenleyin.'
            : 'Drag bars horizontally, resize from edges, or double-click any task to edit.'
        }
        colors={colors}
      >
        <GanttGL
          defaultGroups={getSaasRoadmapDemo(lang)}
          theme={isDark ? 'apple-dark' : 'apple-light'}
          locale={lang}
          showHintBar={false}
        />
      </LiveDemoBox>

      <h3 style={h3}>{isTR ? '1. Paketi Kurun' : '1. Install the Package'}</h3>
      <p style={{ ...p, color: colors.muted }}>
        {isTR
          ? 'Yalnızca React >= 18 peer dependency gerektirir; çalışma zamanı bağımlılığı sıfırdır.'
          : 'Requires only React >= 18 as a peer dependency with zero runtime dependencies.'}
      </p>
      <CodeBlock
        title="Terminal"
        langBadge="BASH"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`# Install via npm
npm install ganttgl

# Optional: scaffold a ready component
npx ganttgl init

# Or create a standalone Vite starter app
npx ganttgl create my-gantt-app`}
      />

      <h3 style={h3}>{isTR ? '2. İlk Verinizi Tanımlayın' : '2. Define Your First Groups'}</h3>
      <p style={{ ...p, color: colors.muted }}>
        {isTR
          ? 'Her grup bir başlık ve görev listesi (items) içerir. Gün ofseti verilmezse otomatik sıralanır.'
          : 'Each group contains a name and an items array. Missing day offsets are sequenced automatically.'}
      </p>
      <CodeBlock
        title="src/data.ts"
        langBadge="TS"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`import type { GanttGroup } from 'ganttgl';

export const groups: GanttGroup[] = [
  {
    id: 'design',
    name: '${isTR ? 'Faz 1 · Tasarım' : 'Phase 1 · Design'}',
    color: '#2563eb',
    items: [
      {
        id: 't1',
        title: '${isTR ? 'Keşif & Analiz' : 'Discovery'}',
        startDayOffset: 0,
        durationDays: 3,
        progress: 100,
      },
      {
        id: 't2',
        title: '${isTR ? 'Mimari Tasarım' : 'Architecture'}',
        startDayOffset: 3,
        durationDays: 4,
        progress: 60,
        dependencies: ['t1'],
      },
    ],
  },
];`}
      />

      <h3 style={h3}>{isTR ? '3. Bileşeni Ekrana Çizin' : '3. Render the Component'}</h3>
      <CodeBlock
        title="src/App.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`import { GanttGL } from 'ganttgl';
import { groups } from './data';

export default function App() {
  return (
    <GanttGL
      defaultGroups={groups}
      theme="${isDark ? 'apple-dark' : 'apple-light'}"
      locale="${lang}"
      workdaysOnly
      showProgress
      showDependencies
      showTodayMarker
    />
  );
}`}
      />

      <h3 style={h3}>{isTR ? 'CLI Komutları' : 'CLI Commands'}</h3>
      <SimpleTable
        colors={colors}
        headers={isTR ? ['Komut', 'Açıklama'] : ['Command', 'Description']}
        rows={[
          ['npx ganttgl init [path]', isTR ? 'Hazır GanttGLBoard.tsx bileşeni oluşturur.' : 'Generates a starter GanttGLBoard.tsx component.'],
          ['npx ganttgl create <name>', isTR ? 'Yeni Vite + React + TypeScript projesi kurar.' : 'Scaffolds a standalone Vite + React + TS app.'],
          ['npx ganttgl doctor', isTR ? 'Node sürümünü ve derleme çıktılarını doğrular.' : 'Verifies Node runtime and built bundle artifacts.'],
          ['npx ganttgl demo', isTR ? 'Etkileşimli geliştirme stüdyosunu başlatır.' : 'Starts the interactive GanttGL dev studio.'],
          ['npx ganttgl --version', isTR ? 'Yüklü paket sürümünü yazdırır.' : 'Prints the installed package version.'],
        ]}
      />

      <Callout type="tip" title={isTR ? 'CSS İçe Aktarmak Gerekmez' : 'No CSS Import Required'} isDark={isDark} colors={colors}>
        {isTR
          ? 'GanttGL tüm stilleri dual-bridge tema tokenları ile uygular. Ek bir stylesheet import etmenize gerek yoktur.'
          : 'GanttGL applies all styling through dual-bridge theme tokens. No separate CSS import is needed.'}
      </Callout>
    </div>
  ),
};
