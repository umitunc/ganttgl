import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GanttGL, GANTTGL_VERSION, type GanttApi, type GanttGroup, type GanttThemeName } from '../gantt';
import { GanttGLLogo } from '../components/GanttGLLogo';
import { MaterialIcon } from '../components/MaterialIcon';
import { createDemoDataset, type DemoDatasetKey } from './demoDatasets';

interface StudioPageProps {
  isDark: boolean;
  lang: 'tr' | 'en';
  onOpenLanding: () => void;
  onOpenDocs: () => void;
  onToggleTheme: () => void;
  onToggleLang: () => void;
}

interface LogEntry {
  id: string;
  time: string;
  event: string;
  detail: string;
}

/** Interactive full-featured GanttGL Studio with dataset switcher, live controls, and event log. */
export const StudioPage: React.FC<StudioPageProps> = ({
  isDark, lang, onOpenLanding, onOpenDocs, onToggleTheme, onToggleLang,
}) => {
  const isTR = lang === 'tr';
  const apiRef = useRef<GanttApi>(null);
  const [datasetKey, setDatasetKey] = useState<DemoDatasetKey>('architecture');
  const [groups, setGroups] = useState<GanttGroup[]>(() => createDemoDataset('architecture', lang));
  const [themePreset, setThemePreset] = useState<GanttThemeName>(isDark ? 'apple-dark' : 'apple-light');
  const [editable, setEditable] = useState(true);
  const [workdaysOnly, setWorkdaysOnly] = useState(true);
  const [showProgress, setShowProgress] = useState(true);
  const [showDependencies, setShowDependencies] = useState(true);
  const [showTodayMarker, setShowTodayMarker] = useState(true);
  const [rendererMode, setRendererMode] = useState<string>('WebGL GPU');
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 'init', time: new Date().toLocaleTimeString(), event: 'onRendererReady', detail: `GanttGL v${GANTTGL_VERSION} initialized` },
  ]);
  const [showLogs, setShowLogs] = useState(true);

  useEffect(() => {
    setThemePreset(isDark ? 'apple-dark' : 'apple-light');
  }, [isDark]);

  const addLog = useCallback((event: string, detail: string) => {
    setLogs((prev) => [{ id: `${Date.now()}_${Math.random()}`, time: new Date().toLocaleTimeString(), event, detail }, ...prev.slice(0, 29)]);
  }, []);

  const switchDataset = (key: DemoDatasetKey) => {
    setDatasetKey(key);
    const next = createDemoDataset(key, lang);
    setGroups(next);
    addLog('datasetChange', `Loaded "${key}" (${next.reduce((s, g) => s + g.items.length, 0)} tasks)`);
  };

  const downloadText = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    addLog('export', `Downloaded ${filename}`);
  };

  const bg = isDark ? '#06070B' : '#F8FAFC';
  const surface = isDark ? '#0F172A' : '#FFFFFF';
  const border = isDark ? 'rgba(148, 163, 184, 0.18)' : '#E2E8F0';
  const text = isDark ? '#F1F5F9' : '#0F172A';
  const muted = isDark ? '#94A3B8' : '#64748B';
  const accent = isDark ? '#38BDF8' : '#2563EB';

  const pillBtn = (active: boolean): React.CSSProperties => ({
    height: '30px',
    padding: '0 10px',
    borderRadius: '7px',
    border: `1px solid ${active ? accent : border}`,
    background: active ? (isDark ? 'rgba(56,189,248,0.16)' : '#EFF6FF') : 'transparent',
    color: active ? accent : text,
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
  });

  const taskCount = groups.reduce((s, g) => s + g.items.length, 0);

  return (
    <div style={{ minHeight: '100vh', background: bg, color: text, display: 'flex', flexDirection: 'column' }}>
      <header style={{ height: '58px', padding: '0 20px', borderBottom: `1px solid ${border}`, background: surface, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button type="button" onClick={onOpenLanding} style={{ display: 'inline-flex', alignItems: 'center', gap: '9px', border: 'none', background: 'transparent', color: text, cursor: 'pointer', padding: 0 }}>
            <GanttGLLogo size={28} />
            <span style={{ fontWeight: 800, fontSize: '16px', letterSpacing: '-0.02em' }}>GanttGL</span>
          </button>
          <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: isDark ? 'rgba(56,189,248,0.16)' : '#EFF6FF', color: accent }}>
            {isTR ? 'Canlı Stüdyo' : 'Live Studio'} · {taskCount}
          </span>
          <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', border: `1px solid ${border}`, color: muted }}>
            {rendererMode}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button type="button" onClick={onOpenLanding} style={pillBtn(false)}>{isTR ? 'Ana Sayfa' : 'Home'}</button>
          <button type="button" onClick={onOpenDocs} style={pillBtn(false)}>{isTR ? 'Dokümantasyon' : 'Docs'}</button>
          <button type="button" onClick={onToggleLang} style={pillBtn(false)}>{isTR ? 'EN' : 'TR'}</button>
          <button type="button" onClick={onToggleTheme} aria-label="Toggle theme" style={{ ...pillBtn(false), padding: '0 8px' }}>
            <MaterialIcon name={isDark ? 'light_mode' : 'dark_mode'} size={16} />
          </button>
        </div>
      </header>

      <div style={{ padding: '16px 20px', display: 'grid', gap: '14px', flex: 1, maxWidth: '1440px', width: '100%', margin: '0 auto' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '10px 14px', borderRadius: '12px', border: `1px solid ${border}`, background: surface }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <button type="button" style={pillBtn(datasetKey === 'architecture')} onClick={() => switchDataset('architecture')}>
              {isTR ? 'Mimari' : 'Architecture'}
            </button>
            <button type="button" style={pillBtn(datasetKey === 'saas')} onClick={() => switchDataset('saas')}>
              SaaS
            </button>
            <button type="button" style={pillBtn(datasetKey === 'stress500')} onClick={() => switchDataset('stress500')}>
              <MaterialIcon name="bolt" size={14} />
              <span>{isTR ? '500 Görev' : '500 Tasks'}</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <select
              aria-label="Theme"
              value={themePreset}
              onChange={(e) => setThemePreset(e.target.value as GanttThemeName)}
              style={{ height: '30px', padding: '0 8px', borderRadius: '7px', border: `1px solid ${border}`, background: bg, color: text, fontSize: '12px', fontWeight: 600 }}
            >
              <option value="apple-dark">apple-dark</option>
              <option value="apple-light">apple-light</option>
              <option value="dark">dark</option>
              <option value="light">light</option>
            </select>
            <button type="button" style={pillBtn(editable)} onClick={() => setEditable((v) => !v)}>{isTR ? 'Düzenle' : 'Edit'}</button>
            <button type="button" style={pillBtn(workdaysOnly)} onClick={() => setWorkdaysOnly((v) => !v)}>{isTR ? 'İş Günü' : 'Workdays'}</button>
            <button type="button" style={pillBtn(showProgress)} onClick={() => setShowProgress((v) => !v)}>{isTR ? 'İlerleme' : 'Progress'}</button>
            <button type="button" style={pillBtn(showDependencies)} onClick={() => setShowDependencies((v) => !v)}>{isTR ? 'Bağımlılık' : 'Deps'}</button>
            <button type="button" style={pillBtn(showTodayMarker)} onClick={() => setShowTodayMarker((v) => !v)}>{isTR ? 'Bugün' : 'Today'}</button>
            <button type="button" style={pillBtn(false)} onClick={() => apiRef.current && downloadText('gantt-schedule.json', apiRef.current.exportJSON(), 'application/json')}>JSON</button>
            <button type="button" style={pillBtn(false)} onClick={() => apiRef.current && downloadText('gantt-schedule.csv', apiRef.current.exportCSV(), 'text/csv')}>CSV</button>
          </div>
        </div>

        <div style={{ padding: '14px', borderRadius: '14px', border: `1px solid ${border}`, background: surface }}>
          <GanttGL
            ref={apiRef}
            groups={groups}
            onChange={setGroups}
            theme={themePreset}
            locale={lang}
            editable={editable}
            workdaysOnly={workdaysOnly}
            showProgress={showProgress}
            showDependencies={showDependencies}
            showTodayMarker={showTodayMarker}
            height={datasetKey === 'stress500' ? 540 : undefined}
            onRendererReady={({ isWebGL }) => setRendererMode(isWebGL ? 'WebGL GPU' : 'Canvas 2D Fallback')}
            onTaskClick={(t, g) => addLog('onTaskClick', `${g.name} → ${t.title}`)}
            onTaskDoubleClick={(t, g) => addLog('onTaskDoubleClick', `${g.name} → ${t.title}`)}
            onTaskMove={(t, _g, start) => addLog('onTaskMove', `${t.title} moved to Day ${start + 1}`)}
            onTaskResize={(t, _g, start, dur) => addLog('onTaskResize', `${t.title} resized → Day ${start + 1}, ${dur}d`)}
            onGroupShift={(g, delta) => addLog('onGroupShift', `${g.name} shifted by ${delta >= 0 ? '+' : ''}${delta}d`)}
            onReorder={() => addLog('onReorder', 'Tree hierarchy reordered')}
            onLayoutChange={(mode) => addLog('onLayoutChange', `Applied ${mode} layout`)}
            onDayPin={(day) => addLog('onDayPin', day === null ? 'Cleared pinned day' : `Pinned Day ${day + 1}`)}
            onUndo={() => addLog('onUndo', 'Reverted last change')}
            onRedo={() => addLog('onRedo', 'Re-applied undone change')}
          />
        </div>

        <div style={{ borderRadius: '12px', border: `1px solid ${border}`, background: surface, overflow: 'hidden' }}>
          <button
            type="button"
            onClick={() => setShowLogs((v) => !v)}
            style={{ width: '100%', padding: '10px 14px', border: 'none', background: 'transparent', color: text, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', fontSize: '12.5px', fontWeight: 700 }}
          >
            <span>{isTR ? 'Olay Konsolu' : 'Event Console'} ({logs.length})</span>
            <MaterialIcon name={showLogs ? 'expand_more' : 'chevron_right'} size={18} color={muted} />
          </button>
          {showLogs && (
            <div style={{ borderTop: `1px solid ${border}`, maxHeight: '160px', overflowY: 'auto', padding: '8px 14px', fontFamily: 'JetBrains Mono, monospace', fontSize: '11.5px', display: 'grid', gap: '4px' }}>
              {logs.map((entry) => (
                <div key={entry.id} style={{ display: 'flex', gap: '10px', color: muted }}>
                  <span style={{ opacity: 0.65 }}>{entry.time}</span>
                  <span style={{ color: accent, fontWeight: 600 }}>{entry.event}</span>
                  <span style={{ color: text }}>{entry.detail}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
