import { CodeBlock } from '../components/CodeBlock';
import { SimpleTable } from '../components/SimpleTable';
import type { DocSectionDef } from '../types';

const h3 = { fontSize: '18px', fontWeight: 700, margin: '26px 0 8px' };

export const eventsSlotsSection: DocSectionDef = {
  id: 'events-slots',
  step: '06',
  category: 'ux',
  badgeEn: 'STEP 6 · EVENTS',
  badgeTr: 'ADIM 6 · OLAYLAR',
  labelEn: 'Events & Custom Slots',
  labelTr: 'Olaylar & Özel Slotlar',
  titleEn: 'Lifecycle Callbacks & Custom Popover Slots',
  titleTr: 'Yaşam Döngüsü Olayları & Özel Slotlar',
  subtitleEn: 'React to every user gesture and replace popovers or toolbar controls with your own components.',
  subtitleTr: 'Her kullanıcı hareketini dinleyin; bilgi/düzenleme kutularını ve araç çubuğunu özelleştirin.',
  render: ({ isDark, isTR, colors }) => (
    <div>
      <h3 style={h3}>{isTR ? 'Tüm Olay Geri Çağrımları (Callbacks)' : 'All Event Callbacks'}</h3>
      <SimpleTable
        colors={colors}
        headers={[isTR ? 'Olay' : 'Callback', isTR ? 'İmza' : 'Signature', isTR ? 'Ne Zaman Tetiklenir' : 'When Fired']}
        rows={[
          ['onChange', '(next) => void', isTR ? 'Herhangi bir veri değişikliğinde.' : 'On any schedule mutation.'],
          ['onTaskClick', '(task, group) => void', isTR ? 'Göreve tek tıklandığında.' : 'Single-click on bar or row.'],
          ['onTaskDoubleClick', '(task, group) => void', isTR ? 'Göreve çift tıklandığında.' : 'Double-click on bar or row.'],
          ['onTaskMove', '(task, group, start) => void', isTR ? 'Görev sürükleme bitince.' : 'After task drag finishes.'],
          ['onTaskResize', '(task, group, start, dur) => void', isTR ? 'Kenar boyutlandırma bitince.' : 'After left/right resize ends.'],
          ['onGroupShift', '(group, deltaDays) => void', isTR ? 'Tüm grup kaydırılınca.' : 'After dragging a group bar.'],
          ['onReorder', '(nextGroups) => void', isTR ? 'Ağaç sürükle-bırak sonrası.' : 'After tree drag-and-drop.'],
          ['onLayoutChange', '(mode, next) => void', isTR ? 'Paralel/sıralı dizme sonrası.' : 'After parallel/sequential layout.'],
          ['onZoomChange', '(dayWidth) => void', isTR ? 'Yakınlaştırma değişince.' : 'Whenever dayWidth changes.'],
          ['onDayPin', '(day | null) => void', isTR ? 'Gün rehberi sabitlenince.' : 'When a day guide is toggled.'],
          ['onUndo', '(groups) => void', isTR ? 'Geri alma yapıldığında.' : 'When undo restores a snapshot.'],
          ['onRedo', '(groups) => void', isTR ? 'Yineleme yapıldığında.' : 'When redo reapplies a snapshot.'],
          ['onRendererReady', '({ isWebGL }) => void', isTR ? 'Renderer ilk kurulduğunda.' : 'Once GPU or 2D fallback boots.'],
        ]}
      />

      <h3 style={h3}>{isTR ? 'Olay Dinleme Örneği' : 'Wiring Callbacks'}</h3>
      <CodeBlock
        title="EventHooks.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`<GanttGL
  groups={groups}
  onChange={setGroups}
  onTaskMove={(task, _group, start) => {
    saveTaskStart(task.id, start);
  }}
  onTaskResize={(task, _group, start, dur) => {
    saveTaskRange(task.id, start, dur);
  }}
  onRendererReady={({ isWebGL }) => {
    console.log('WebGL:', isWebGL);
  }}
/>`}
      />

      <h3 style={h3}>{isTR ? 'Özel Slotlar (Custom Slots)' : 'Custom UI Slots'}</h3>
      <SimpleTable
        colors={colors}
        headers={['Slot Prop', 'Type', isTR ? 'Kullanım Amacı' : 'Purpose']}
        rows={[
          ['renderInfoPopover', '(slot: GanttPopoverSlotProps) => ReactNode', isTR ? 'Tek tık bilgi kartını değiştirir.' : 'Replaces default read-only popover.'],
          ['renderEditPopover', '(slot: GanttPopoverSlotProps) => ReactNode', isTR ? 'Çift tık düzenleyiciyi değiştirir.' : 'Replaces default inline edit popover.'],
          ['renderToolbarExtra', '() => ReactNode', isTR ? 'Toolbar sağ tarafına özel buton ekler.' : 'Injects custom controls into toolbar.'],
          ['renderTreeHeader', '(slot: GanttTreeHeaderSlotProps) => ReactNode', isTR ? 'Sol başlık alanını özelleştirir.' : 'Customizes sticky left tree header.'],
          ['renderGroupRow', '(slot: GanttGroupRowSlotProps) => ReactNode', isTR ? 'Grup satırı şablonunu değiştirir veya sarar.' : 'Wraps or replaces group rows.'],
          ['renderTaskRow', '(slot: GanttTaskRowSlotProps) => ReactNode', isTR ? 'Görev satırı şablonunu değiştirir veya sarar.' : 'Wraps or replaces task rows.'],
          ['renderTaskBar', '(slot: GanttTaskBarSlotProps) => ReactNode', isTR ? 'Görev çubuğu üzerine özel şablon çizer.' : 'Custom task bar overlay template.'],
          ['renderGroupBar', '(slot: GanttGroupBarSlotProps) => ReactNode', isTR ? 'Grup özet çubuğu şablonunu özelleştirir.' : 'Custom group summary bar template.'],
          ['renderTimelineRow', '(slot: GanttTimelineRowSlotProps) => ReactNode', isTR ? 'Tarih şeridine kilometre taşı / SLA ekler.' : 'Custom lane overlay (milestones, SLAs).'],
          ['renderRulerTick', '(slot: GanttRulerTickSlotProps) => ReactNode', isTR ? 'Üst tarih cetveli etiketlerini özelleştirir.' : 'Custom date ruler tick label template.'],
        ]}
      />

      <CodeBlock
        title="CustomToolbarSlot.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`<GanttGL
  defaultGroups={groups}
  renderToolbarExtra={() => (
    <button onClick={handleAddTask}>
      + ${isTR ? 'Görev Ekle' : 'Add Task'}
    </button>
  )}
  renderInfoPopover={({ task, onClose }) => (
    <MyDrawer task={task} onClose={onClose} />
  )}
/>`}
      />
    </div>
  ),
};
