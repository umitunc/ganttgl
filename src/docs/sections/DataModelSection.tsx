import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { SimpleTable } from '../components/SimpleTable';
import type { DocSectionDef } from '../types';

const h3 = { fontSize: '18px', fontWeight: 700, margin: '26px 0 8px' };
const p = { fontSize: '14.5px', lineHeight: 1.7, margin: '0 0 10px' };

export const dataModelSection: DocSectionDef = {
  id: 'data-model',
  step: '02',
  category: 'data',
  badgeEn: 'STEP 2 · DATA',
  badgeTr: 'ADIM 2 · VERİ',
  labelEn: 'Data Model',
  labelTr: 'Veri Modeli',
  titleEn: 'Groups, Tasks & State Modes',
  titleTr: 'Gruplar, Görevler & State Modları',
  subtitleEn: 'Every field of GanttGroup and GanttTask, plus controlled vs uncontrolled usage patterns.',
  subtitleTr: 'GanttGroup ve GanttTask tüm alanları ile controlled / uncontrolled kullanım biçimleri.',
  render: ({ isDark, isTR, colors }) => (
    <div>
      <h3 style={h3}>{isTR ? 'GanttGroup Alanları' : 'GanttGroup Fields'}</h3>
      <SimpleTable
        colors={colors}
        headers={isTR ? ['Alan', 'Tip', 'Zorunlu', 'Açıklama'] : ['Field', 'Type', 'Required', 'Description']}
        rows={[
          ['id', 'string', isTR ? 'Evet' : 'Yes', isTR ? 'Benzersiz grup kimliği.' : 'Unique group identifier.'],
          ['name', 'string', isTR ? 'Evet' : 'Yes', isTR ? 'Sol ağaçta görünen grup başlığı.' : 'Label displayed in the left tree.'],
          ['items', 'GanttTask[]', isTR ? 'Evet' : 'Yes', isTR ? 'Gruba ait görev listesi.' : 'Ordered array of child tasks.'],
          ['subtitle', 'string', isTR ? 'Hayır' : 'No', isTR ? 'Özel alt bilgi metni.' : 'Optional custom subtitle text.'],
          ['color', 'string', isTR ? 'Hayır' : 'No', isTR ? 'Grup hex rengi (ör. #2563eb).' : 'Custom hex color override.'],
          ['collapsed', 'boolean', isTR ? 'Hayır' : 'No', isTR ? 'Başlangıçta daraltılmış başlar.' : 'Starts collapsed on initial mount.'],
          ['meta', 'Record<string, unknown>', isTR ? 'Hayır' : 'No', isTR ? 'Güncellemelerde korunan özel veri.' : 'Custom metadata preserved across edits.'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'GanttTask Alanları' : 'GanttTask Fields'}</h3>
      <SimpleTable
        colors={colors}
        headers={isTR ? ['Alan', 'Tip', 'Varsayılan', 'Açıklama'] : ['Field', 'Type', 'Default', 'Description']}
        rows={[
          ['id', 'string', '—', isTR ? 'Benzersiz görev kimliği.' : 'Unique task ID (used by dependencies).'],
          ['title', 'string', '—', isTR ? 'Görev adı.' : 'Task title shown in tree & popovers.'],
          ['durationDays', 'number', '1', isTR ? 'Süre (en az 1 güne sabitlenir).' : 'Duration in days (clamped >= 1).'],
          ['startDayOffset', 'number', 'auto', isTR ? '0 tabanlı başlangıç günü ofseti.' : '0-based start offset from startDate.'],
          ['progress', 'number', '0', isTR ? '0–100 arası tamamlanma yüzdesi.' : 'Completion percent from 0 to 100.'],
          ['color', 'string', 'group', isTR ? 'Özel hex bar rengi.' : 'Overrides parent group bar color.'],
          ['badge', 'string', '—', isTR ? 'Kısa etiket (ör. EK İŞ, VIP).' : 'Short pill badge (e.g. EXTRA, VIP).'],
          ['highlight', 'boolean', 'false', isTR ? 'Satırı sıcak vurgu rengiyle boyar.' : 'Applies warm accent row highlight.'],
          ['assignee', 'string', '—', isTR ? 'Sorumlu kişi / ekip adı.' : 'Owner or team name in info popover.'],
          ['description', 'string', '—', isTR ? 'Detay açıklaması / teknik not.' : 'Detailed notes shown on click.'],
          ['tags', 'string[]', '—', isTR ? 'Bilgi kutusundaki etiketler.' : 'Tag pills displayed in info popover.'],
          ['dependencies', 'string[]', '—', isTR ? 'Öncül görev ID listesi (FS okları).' : 'Predecessor task IDs for FS arrows.'],
          ['meta', 'object', '—', isTR ? 'Korunan tüketici verisi.' : 'Arbitrary metadata kept untouched.'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'Controlled Kullanım (Önerilen)' : 'Controlled Mode (Recommended)'}</h3>
      <p style={{ ...p, color: colors.muted }}>
        {isTR
          ? 'Veriyi API veya store ile senkron tutmak için groups ve onChange prop’larını birlikte verin.'
          : 'Pass both groups and onChange when syncing updates with state, APIs, or stores.'}
      </p>
      <CodeBlock
        title="ControlledGantt.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`import { useState } from 'react';
import { GanttGL, type GanttGroup } from 'ganttgl';

export function ControlledGantt({ initial }: {
  initial: GanttGroup[];
}) {
  const [groups, setGroups] = useState(initial);

  return (
    <GanttGL
      groups={groups}
      onChange={setGroups}
      editable
    />
  );
}`}
      />

      <h3 style={h3}>{isTR ? 'Uncontrolled Kullanım' : 'Uncontrolled Mode'}</h3>
      <CodeBlock
        title="UncontrolledGantt.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`<GanttGL
  defaultGroups={initialGroups}
  onChange={(next) => {
    console.log('Updated:', next);
  }}
/>`}
      />

      <Callout type="info" title={isTR ? 'Otomatik Ofset Normalizasyonu' : 'Automatic Offset Normalization'} isDark={isDark} colors={colors}>
        {isTR
          ? 'startDayOffset değeri verilmezse görevler birbirini takip edecek şekilde otomatik dizilir. durationDays her zaman >= 1 olarak korunur.'
          : 'When startDayOffset is omitted, GanttGL sequences tasks end-to-end automatically and clamps durationDays >= 1.'}
      </Callout>
    </div>
  ),
};
