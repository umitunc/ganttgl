import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { SimpleTable } from '../components/SimpleTable';
import type { DocSectionDef } from '../types';

const h3 = { fontSize: '18px', fontWeight: 700, margin: '26px 0 8px' };
const p = { fontSize: '14.5px', lineHeight: 1.7, margin: '0 0 10px' };

export const dataSourcesSection: DocSectionDef = {
  id: 'data-sources',
  step: '03',
  category: 'data',
  badgeEn: 'STEP 3 · BACKEND',
  badgeTr: 'ADIM 3 · BACKEND',
  labelEn: 'Data Sources & Backend',
  labelTr: 'Veri Kaynakları & Backend',
  titleEn: 'Local Variables, JSON Shape & Remote REST API',
  titleTr: 'Yerel Veri, JSON Yapısı & Uzak Backend API',
  subtitleEn: 'Connect GanttGL to local React state, JSON payloads, or remote SQL/REST APIs with clean optimistic updates.',
  subtitleTr: 'GanttGL bileşenini yerel değişkenlere, JSON şemasına veya uzak SQL/REST API kaynaklarına bağlayın.',
  render: ({ isDark, isTR, colors }) => (
    <div>
      <h3 style={h3}>{isTR ? '1. Veri Kaynağı Seçim Rehberi' : '1. Choosing a Data Source'}</h3>
      <SimpleTable
        colors={colors}
        headers={[isTR ? 'Kaynak Tipi' : 'Source Type', isTR ? 'Prop' : 'Prop', isTR ? 'En Uygun Senaryo' : 'Best For']}
        rows={[
          [isTR ? 'Sabit Yerel Değişken' : 'Static Local Array', 'defaultGroups', isTR ? 'Hızlı prototip, demo veya salt-okunur rapor.' : 'Prototypes, demos, or read-only views.'],
          [isTR ? 'React State (useState)' : 'React State', 'groups + onChange', isTR ? 'Görev ekleme/silme, form senkronizasyonu.' : 'Adding/removing tasks & live form sync.'],
          ['localStorage', 'groups + onChange', isTR ? 'Backend olmadan tarayıcıda kalıcı kayıt.' : 'Offline persistence without a server.'],
          [isTR ? 'Uzak REST / SQL API' : 'Remote REST API', 'groups + callbacks', isTR ? 'Gerçek projeler, ekip çalışması ve veritabanı.' : 'Production apps, teams & DB persistence.'],
        ]}
      />

      <h3 style={h3}>{isTR ? '2. Örnek JSON Veri Yapısı' : '2. Canonical JSON Data Shape'}</h3>
      <p style={{ ...p, color: colors.muted }}>
        {isTR
          ? 'Backend’den dönecek veya dosyadan okunacak JSON dizisi doğrudan GanttGroup[] yapısında olmalıdır.'
          : 'Your backend response or JSON file should return an array matching GanttGroup[].'}
      </p>
      <CodeBlock
        title="schedule.json"
        langBadge="JSON"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`[
  {
    "id": "grp-design",
    "name": "${isTR ? 'Tasarım & Keşif' : 'Design & Discovery'}",
    "color": "#2563eb",
    "items": [
      {
        "id": "tsk-101",
        "title": "${isTR ? '3D Konsept' : '3D Concept'}",
        "startDayOffset": 0,
        "durationDays": 3,
        "progress": 100,
        "assignee": "Deniz K.",
        "tags": ["design"],
        "meta": { "dbId": 42 }
      },
      {
        "id": "tsk-102",
        "title": "${isTR ? 'Uygulama Projesi' : 'Execution Plan'}",
        "startDayOffset": 3,
        "durationDays": 5,
        "progress": 40,
        "dependencies": ["tsk-101"],
        "badge": "${isTR ? 'KRİTİK' : 'KEY'}",
        "highlight": true
      }
    ]
  }
]`}
      />

      <h3 style={h3}>{isTR ? '3. Yakın / Yerel Değişkenle Görev Ekleme' : '3. Local Variable & Adding Tasks'}</h3>
      <p style={{ ...p, color: colors.muted }}>
        {isTR
          ? 'Yerel değişkenle başlayıp React state üzerinden yeni grup veya görev ekleyebilirsiniz.'
          : 'Start from a local variable and append new tasks immutably via React state.'}
      </p>
      <CodeBlock
        title="LocalGantt.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`import { useState } from 'react';
import { GanttGL, type GanttGroup } from 'ganttgl';

const INITIAL: GanttGroup[] = [
  { id: 'g1', name: 'Phase 1', items: [] },
];

export function LocalGantt() {
  const [groups, setGroups] = useState(INITIAL);

  const addTask = () => {
    setGroups((prev) =>
      prev.map((g, idx) =>
        idx !== 0
          ? g
          : {
              ...g,
              items: [
                ...g.items,
                {
                  id: \`t-\${Date.now()}\`,
                  title: '${isTR ? 'Yeni Görev' : 'New Task'}',
                  durationDays: 3,
                  progress: 0,
                },
              ],
            }
      )
    );
  };

  return (
    <>
      <button onClick={addTask}>
        + ${isTR ? 'Görev Ekle' : 'Add Task'}
      </button>
      <GanttGL groups={groups} onChange={setGroups} />
    </>
  );
}`}
      />

      <h3 style={h3}>{isTR ? '4. Uzak Backend API Sözleşmesi (REST)' : '4. Remote Backend REST Contract'}</h3>
      <SimpleTable
        colors={colors}
        headers={['Endpoint', isTR ? 'Gönderilen Veri' : 'Payload', isTR ? 'Amaç' : 'Purpose']}
        rows={[
          ['GET /api/projects/:id/gantt', '—', isTR ? 'startDate ve GanttGroup[] yükler.' : 'Loads startDate & GanttGroup[].'],
          ['PATCH /api/gantt/tasks/:id', '{ startDayOffset, durationDays }', isTR ? 'Taşıma / süre değişimini kaydeder.' : 'Persists drag or resize updates.'],
          ['PATCH /api/gantt/groups/:id/shift', '{ deltaDays }', isTR ? 'Gruptaki tüm görevleri kaydırır.' : 'Shifts all tasks inside a group.'],
          ['PUT /api/projects/:id/gantt/sync', '{ groups }', isTR ? 'Sıralama ve toplu düzeni kaydeder.' : 'Saves reorder & batch layouts.'],
        ]}
      />

      <CodeBlock
        title="RemoteGantt.tsx"
        langBadge="TSX"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`import { useEffect, useState } from 'react';
import { GanttGL, type GanttGroup } from 'ganttgl';

export function RemoteGantt({ projectId }: {
  projectId: string;
}) {
  const [groups, setGroups] = useState<GanttGroup[]>([]);
  const [start, setStart] = useState<Date>();

  useEffect(() => {
    fetch(\`/api/projects/\${projectId}/gantt\`)
      .then((r) => r.json())
      .then((dto) => {
        setStart(new Date(dto.startDate));
        setGroups(dto.groups);
      });
  }, [projectId]);

  const patchTask = async (
    id: string,
    body: Record<string, unknown>
  ) => {
    await fetch(\`/api/gantt/tasks/\${id}\`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  };

  return (
    <GanttGL
      groups={groups}
      startDate={start}
      onChange={setGroups}
      onTaskMove={(t, _g, startDayOffset) =>
        patchTask(t.id, { startDayOffset })
      }
      onTaskResize={(t, _g, s, durationDays) =>
        patchTask(t.id, { startDayOffset: s, durationDays })
      }
    />
  );
}`}
      />

      <h3 style={h3}>{isTR ? '5. Backend API Yanıt Şeması' : '5. Backend Response DTO'}</h3>
      <CodeBlock
        title="GET /api/projects/42/gantt"
        langBadge="JSON"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`{
  "projectId": "42",
  "startDate": "2026-01-05",
  "workdaysOnly": true,
  "holidays": ["2026-04-23", "2026-05-01"],
  "groups": [
    {
      "id": "grp-1",
      "name": "Engineering",
      "color": "#0d9488",
      "items": []
    }
  ]
}`}
      />

      <h3 style={h3}>{isTR ? '6. Önerilen SQL Veritabanı Şeması' : '6. Recommended SQL Schema'}</h3>
      <CodeBlock
        title="schema.sql"
        langBadge="SQL"
        isDark={isDark}
        isTR={isTR}
        colors={colors}
        code={`CREATE TABLE gantt_groups (
  id VARCHAR(64) PRIMARY KEY,
  project_id VARCHAR(64) NOT NULL,
  name VARCHAR(180) NOT NULL,
  color VARCHAR(16),
  sort_order INT NOT NULL DEFAULT 0,
  collapsed BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE gantt_tasks (
  id VARCHAR(64) PRIMARY KEY,
  group_id VARCHAR(64) REFERENCES gantt_groups(id),
  title VARCHAR(240) NOT NULL,
  start_day_offset INT NOT NULL DEFAULT 0,
  duration_days INT NOT NULL DEFAULT 1,
  progress INT NOT NULL DEFAULT 0,
  assignee VARCHAR(120),
  badge VARCHAR(40),
  highlight BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE gantt_dependencies (
  task_id VARCHAR(64) REFERENCES gantt_tasks(id),
  depends_on_id VARCHAR(64) REFERENCES gantt_tasks(id),
  PRIMARY KEY (task_id, depends_on_id)
);`}
      />

      <Callout type="tip" title={isTR ? 'Veritabanı Anahtarlarını meta İçinde Taşıyın' : 'Store DB Keys in meta'} isDark={isDark} colors={colors}>
        {isTR
          ? 'GanttTask.meta ve GanttGroup.meta alanları sürükleme, boyutlandırma ve sıralama sırasında aynen korunur. Özel DB kimlikleri veya sürüm numaraları için idealdir.'
          : 'GanttTask.meta and GanttGroup.meta are preserved untouched across drags, resizes, and reorders—ideal for DB IDs or audit tokens.'}
      </Callout>
    </div>
  ),
};
