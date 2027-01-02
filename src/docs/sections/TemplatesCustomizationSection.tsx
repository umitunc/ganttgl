import { GanttGL, type GanttGroup } from '../../gantt';
import { CodeBlock } from '../components/CodeBlock';
import { LiveDemoBox } from '../components/LiveDemoBox';
import { SimpleTable } from '../components/SimpleTable';
import type { DocSectionDef } from '../types';

const h3 = { fontSize: '18px', fontWeight: 700, margin: '26px 0 8px' };

const DEMO_GROUPS: GanttGroup[] = [
  {
    id: 'platform',
    name: 'Core Platform',
    subtitle: 'Q1 Sprint',
    color: '#2563eb',
    items: [
      { id: 'p1', title: 'Auth & RBAC Gateway', startDayOffset: 0, durationDays: 4, progress: 100, assignee: 'Deniz K.', size: 'M', meta: { milestoneDay: 4 } },
      { id: 'p2', title: 'WebGL Lane Engine', startDayOffset: 3, durationDays: 6, progress: 72, assignee: 'Mert Y.', size: 'L', dependencies: ['p1'], meta: { milestoneDay: 9 } },
      { id: 'p3', title: 'SLA Monitoring Hook', startDayOffset: 7, durationDays: 4, progress: 40, assignee: 'Ece T.', size: 'S', highlight: true, badge: 'SLA' },
    ],
  },
];

export const templatesCustomizationSection: DocSectionDef = {
  id: 'templates-customization',
  step: '07',
  category: 'ux',
  badgeEn: 'STEP 7 · TEMPLATES',
  badgeTr: 'ADIM 7 · ŞABLONLAR',
  labelEn: 'Custom Templates & Lines',
  labelTr: 'Özel Şablonlar & Çizgiler',
  titleEn: 'Customize Rows, Timeline Bars, Lanes & Grid Lines',
  titleTr: 'Satır, Çubuk, Şerit ve Zaman Çizgisi Özelleştirme',
  subtitleEn: 'Wrap or completely replace left tree rows, task/group bars, full timeline lanes, ruler ticks, and WebGL grid geometry.',
  subtitleTr: 'Sol ağaç satırlarını, görev/grup çubuklarını, tam genişlik zaman şeritlerini, cetvel etiketlerini ve WebGL ızgara çizgilerini tamamen özelleştirin.',
  render: ({ isDark, isTR, colors }) => (
    <div>
      <LiveDemoBox
        title={isTR ? 'Canlı Şablon & Çizgi Demosu' : 'Live Template & Line Demo'}
        subtitle={
          isTR
            ? 'Özel görev çubuğu şablonu, zaman şeridi kilometre taşı işareti, 7 günlük hafta çizgileri ve satır vurgusu.'
            : 'Custom task bar overlay, timeline lane milestone markers, 7-day week lines, and per-row lane styling.'
        }
        colors={colors}
      >
        <GanttGL
          defaultGroups={DEMO_GROUPS}
          theme={isDark ? 'apple-dark' : 'apple-light'}
          locale={isTR ? 'tr' : 'en'}
          rowHeight={54}
          treeWidth={270}
          showHintBar={false}
          gridOptions={{
            weekInterval: 7,
            dayLineWidth: 1,
            weekLineWidth: 2,
            todayLineWidth: 2,
            barHeightRatio: 0.56,
            hideWebGLBars: true,
          }}
          getRowStyle={(row) =>
            row.kind === 'task' && row.highlight
              ? {
                  borderLeft: '3px solid #f59e0b',
                  canvasRowBg: isDark ? [0.96, 0.62, 0.04, 0.08] : [0.96, 0.62, 0.04, 0.09],
                }
              : undefined
          }
          renderTaskBar={({ task, width, defaultLabel, isCompleted, theme }) => (
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '8px',
                background: isCompleted
                  ? 'linear-gradient(90deg, #10b981, #059669)'
                  : task.highlight
                    ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                    : 'linear-gradient(90deg, #2563eb, #4f46e5)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 8px',
                fontSize: '10.5px',
                fontWeight: 700,
                boxShadow: theme.shadow,
                overflow: 'hidden',
                boxSizing: 'border-box',
              }}
            >
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {width >= 110 ? task.title : defaultLabel}
              </span>
              {width >= 110 && <span>{defaultLabel}</span>}
            </div>
          )}
          renderTimelineRow={({ task, dayToX, height }) => {
            const mDay = typeof task?.meta?.milestoneDay === 'number' ? task.meta.milestoneDay : null;
            if (mDay === null) return null;
            const left = dayToX(mDay);
            return (
              <div
                style={{
                  position: 'absolute',
                  left: `${left - 5}px`,
                  top: `${height / 2 - 5}px`,
                  width: '10px',
                  height: '10px',
                  transform: 'rotate(45deg)',
                  borderRadius: '2px',
                  background: '#f59e0b',
                  border: '1.5px solid #ffffff',
                }}
              />
            );
          }}
        />
      </LiveDemoBox>

      <h3 style={h3}>{isTR ? 'Şablon Slotları (Render Slots)' : 'Template Render Slots'}</h3>
      <SimpleTable
        colors={colors}
        headers={['Prop', 'Signature', isTR ? 'Açıklama' : 'Description']}
        rows={[
          ['renderTreeHeader', '(props: GanttTreeHeaderSlotProps) => ReactNode', isTR ? 'Sol sabit başlık alanını özelleştirir.' : 'Customizes the sticky left tree header.'],
          ['renderGroupRow', '(props: GanttGroupRowSlotProps) => ReactNode', isTR ? 'Grup satırını sarar veya tamamen değiştirir (defaultContent dahil).' : 'Wraps or replaces group rows (includes defaultContent).'],
          ['renderTaskRow', '(props: GanttTaskRowSlotProps) => ReactNode', isTR ? 'Görev satırını avatar, rozet veya aksiyon butonlarıyla özelleştirir.' : 'Wraps or replaces task rows with custom badges, avatars, or actions.'],
          ['renderTaskBar', '(props: GanttTaskBarSlotProps) => ReactNode', isTR ? 'Görev çubuğu üzerine veya yerine özel React şablonu çizer.' : 'Renders custom React template inside/over each task bar.'],
          ['renderGroupBar', '(props: GanttGroupBarSlotProps) => ReactNode', isTR ? 'Grup özet çubuğu şablonunu özelleştirir.' : 'Renders custom template for group summary bars.'],
          ['renderTimelineRow', '(props: GanttTimelineRowSlotProps) => ReactNode', isTR ? 'Tüm tarih şeridi üzerine kilometre taşı, SLA veya baseline ekler.' : 'Draws milestones, SLA bands, or baselines across each timeline lane.'],
          ['renderRulerTick', '(props: GanttRulerTickSlotProps) => ReactNode', isTR ? 'Üst tarih cetveli etiketlerini özelleştirir.' : 'Customizes top date ruler tick labels.'],
          ['treeWidth', 'number', isTR ? 'Sol ağaç genişliğini px olarak belirler.' : 'Overrides left tree column width in pixels.'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'Izgara & Çizgi Ayarları (GanttGridOptions)' : 'Grid & Line Options (GanttGridOptions)'}</h3>
      <SimpleTable
        colors={colors}
        headers={['Option', 'Type', 'Default', isTR ? 'Açıklama' : 'Description']}
        rows={[
          ['showDayLines', 'boolean', 'true', isTR ? 'Dikey gün çizgilerini aç/kapat.' : 'Toggle vertical day grid lines.'],
          ['showWeekLines', 'boolean', 'true', isTR ? 'Kalın hafta ayraç çizgilerini aç/kapat.' : 'Toggle thicker week divider lines.'],
          ['showRowDividers', 'boolean', 'true', isTR ? 'Yatay satır ayraç çizgilerini aç/kapat.' : 'Toggle horizontal row divider lines.'],
          ['weekInterval', 'number', '5', isTR ? 'Hafta çizgisi aralığı (takvim modunda 7).' : 'Days per week divider (e.g. 7 for calendar mode).'],
          ['dayLineWidth', 'number', '1', isTR ? 'Gün çizgisi kalınlığı (px).' : 'Day grid line width in px.'],
          ['weekLineWidth', 'number', '1.5', isTR ? 'Hafta çizgisi kalınlığı (px).' : 'Week divider line width in px.'],
          ['todayLineWidth', 'number', '2', isTR ? 'Bugün çizgisi kalınlığı (px).' : 'Today marker line width in px.'],
          ['dependencyLineWidth', 'number', '1.5', isTR ? 'Bağımlılık oku çizgi kalınlığı (px).' : 'Dependency connector stroke width in px.'],
          ['barHeightRatio', 'number', 'auto', isTR ? 'Satır yüksekliğine göre çubuk oranı (0.3–0.92).' : 'Task bar height fraction of rowHeight (0.3–0.92).'],
          ['groupBarHeight', 'number', '12', isTR ? 'Grup özet çubuğu yüksekliği (px).' : 'Group summary bar height in px.'],
          ['hideWebGLBars', 'boolean', 'false', isTR ? 'Varsayılan WebGL çubuklarını gizler; özel çubuk şablonu için idealdir.' : 'Hides default WebGL bars when using custom renderTaskBar templates.'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'Satır Bazlı Stil Kancası (getRowStyle)' : 'Per-Row Styling Hook (getRowStyle)'}</h3>
      <CodeBlock
        title="CustomTemplates.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`<GanttGL
  groups={groups}
  rowHeight={56}
  treeWidth={300}
  gridOptions={{
    weekInterval: 7,
    showDayLines: true,
    showRowDividers: true,
    weekLineWidth: 2,
    dependencyLineWidth: 2,
    hideWebGLBars: true,
  }}
  getRowStyle={(row, ctx) => ({
    rowBackground: ctx.isCompleted ? 'rgba(16,185,129,0.06)' : undefined,
    canvasRowBg: ctx.isCompleted ? [0.06, 0.73, 0.51, 0.06] : undefined,
    barColor: row.highlight ? '#f59e0b' : undefined,
    borderLeft: row.highlight ? '3px solid #f59e0b' : undefined,
    barHeight: row.kind === 'task' ? 30 : 12,
  })}
  renderTaskRow={({ task, defaultContent, openEdit }) => (
    <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 6 }}>
      {defaultContent}
      <button onClick={(e) => openEdit(e.currentTarget.getBoundingClientRect())}>
        ${isTR ? 'Düzenle' : 'Edit'}
      </button>
    </div>
  )}
  renderTaskBar={({ task, defaultLabel }) => (
    <div className="my-bar">{task.title} · {defaultLabel}</div>
  )}
  renderTimelineRow={({ task, dayToX, height }) =>
    task?.meta?.deadlineDay != null ? (
      <div
        style={{
          position: 'absolute',
          left: dayToX(Number(task.meta.deadlineDay)),
          top: 0,
          width: 2,
          height,
          background: '#ef4444',
        }}
      />
    ) : null
  }
/>`}
      />
    </div>
  ),
};
