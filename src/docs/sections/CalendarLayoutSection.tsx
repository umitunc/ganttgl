import { CodeBlock } from '../components/CodeBlock';
import { SimpleTable } from '../components/SimpleTable';
import type { DocSectionDef } from '../types';

const h3 = { fontSize: '18px', fontWeight: 700, margin: '26px 0 8px' };
const p = { fontSize: '14.5px', lineHeight: 1.7, margin: '0 0 10px' };

export const calendarLayoutSection: DocSectionDef = {
  id: 'calendar-layout',
  step: '04',
  category: 'data',
  badgeEn: 'STEP 4 · SCHEDULE',
  badgeTr: 'ADIM 4 · TAKVİM',
  labelEn: 'Calendar & Layout',
  labelTr: 'Takvim & Yerleşim',
  titleEn: 'Workday Calendar, Holidays & Auto-Layout',
  titleTr: 'İş Günü Takvimi, Tatiller & Otomatik Yerleşim',
  subtitleEn: 'Skip weekends and official holidays, mark Today, and reuse pure scheduling helpers anywhere.',
  subtitleTr: 'Hafta sonları ve resmi tatilleri atlayın, Bugün çizgisini gösterin ve saf planlama yardımcılarını kullanın.',
  render: ({ isDark, isTR, colors }) => (
    <div>
      <h3 style={h3}>{isTR ? 'Takvim Parametreleri' : 'Calendar Props'}</h3>
      <SimpleTable
        colors={colors}
        headers={['Prop', 'Type', 'Default', isTR ? 'Açıklama' : 'Description']}
        rows={[
          ['startDate', 'Date', 'today + leadDays', isTR ? 'Çizelge başlangıç tarihi.' : 'Timeline base start date.'],
          ['leadDays', 'number', '0', isTR ? 'startDate yoksa bugüne eklenen gün.' : 'Days added to today when startDate is unset.'],
          ['workdaysOnly', 'boolean', 'true', isTR ? 'Cumartesi/Pazar günlerini atlar.' : 'Skips Saturday and Sunday.'],
          ['holidays', 'string[]', 'undefined', isTR ? 'ISO tatil günleri (YYYY-MM-DD).' : 'ISO holiday dates skipped in workday mode.'],
          ['showTodayMarker', 'boolean', 'true', isTR ? 'Bugün dikey çizgisini gösterir.' : 'Renders vertical Today marker if in range.'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'İş Günü + Resmi Tatil Örneği' : 'Workdays + Custom Holidays'}</h3>
      <CodeBlock
        title="WorkdayConfig.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`const holidays = [
  '2026-01-01',
  '2026-04-23',
  '2026-05-01',
  '2026-10-29',
];

<GanttGL
  defaultGroups={groups}
  startDate={new Date(2026, 0, 2)}
  workdaysOnly
  holidays={holidays}
  showTodayMarker
/>`}
      />

      <h3 style={h3}>{isTR ? 'Paralel ve Sıralı Otomatik Yerleşim' : 'Parallel vs Sequential Layout'}</h3>
      <p style={{ ...p, color: colors.muted }}>
        {isTR
          ? 'Araç çubuğundaki butonlarla veya aşağıdaki saf fonksiyonlarla grupları tek hamlede yeniden dizebilirsiniz.'
          : 'Re-pack groups in one click from the toolbar or programmatically using exported pure helpers.'}
      </p>
      <CodeBlock
        title="layoutHelpers.ts"
        langBadge="TS"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`import {
  layoutGroupsParallel,
  layoutGroupsSequential,
} from 'ganttgl';

// Align every group to Day 0
const parallel = layoutGroupsParallel(groups);

// Chain groups strictly end-to-end
const sequential = layoutGroupsSequential(groups);`}
      />

      <h3 style={h3}>{isTR ? 'Dışa Aktarılan Planlama Yardımcıları' : 'Exported Pure Engine Functions'}</h3>
      <SimpleTable
        colors={colors}
        headers={[isTR ? 'Fonksiyon' : 'Function', isTR ? 'Görevi' : 'Purpose']}
        rows={[
          ['addScheduleDays(date, days, opts)', isTR ? 'İş günü / tatil hesabı ile tarih ekler.' : 'Adds days skipping weekends and holidays.'],
          ['diffScheduleDays(start, target, opts)', isTR ? 'İki tarih arası gün farkını hesaplar.' : 'Computes 0-based schedule day offset.'],
          ['ensureGanttOffsets(groups)', isTR ? 'Eksik ofsetleri ve süreleri normalize eder.' : 'Normalizes missing offsets and durations.'],
          ['layoutGroupsParallel(groups)', isTR ? 'Tüm grupları Gün 1’e hizalar.' : 'Aligns all groups to start at Day 0.'],
          ['layoutGroupsSequential(groups)', isTR ? 'Grupları art arda dizer.' : 'Chains all tasks end-to-end.'],
          ['shiftGroupTasks(groups, id, delta)', isTR ? 'Bir gruptaki tüm görevleri kaydırır.' : 'Shifts a group clamped at Day 0.'],
          ['reorderGanttTree(groups, src, dst)', isTR ? 'Ağaç sürükle-bırak sıralama fonksiyonu.' : 'Pure group/task drag-and-drop reorder.'],
        ]}
      />
    </div>
  ),
};
