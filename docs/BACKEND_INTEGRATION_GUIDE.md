# GanttGL Backend & Data Source Integration Guide

GanttGL works seamlessly with **local variables**, **React state**, **`localStorage`**, or **remote REST / SQL APIs**.

## 1. Canonical JSON Payload (`GanttGroup[]`)

```json
[
  {
    "id": "grp-design",
    "name": "Design & Discovery",
    "color": "#2563eb",
    "items": [
      {
        "id": "tsk-101",
        "title": "3D Concept",
        "startDayOffset": 0,
        "durationDays": 3,
        "progress": 100,
        "assignee": "Deniz K.",
        "tags": ["design"],
        "meta": { "dbId": 42 }
      },
      {
        "id": "tsk-102",
        "title": "Execution Plan",
        "startDayOffset": 3,
        "durationDays": 5,
        "progress": 40,
        "dependencies": ["tsk-101"],
        "badge": "KEY",
        "highlight": true
      }
    ]
  }
]
```

## 2. REST API Contract

| Method & Endpoint | Request Body | Description |
| :--- | :--- | :--- |
| `GET /api/projects/:id/gantt` | — | Returns `{ projectId, startDate, workdaysOnly, holidays, groups }`. |
| `PATCH /api/gantt/tasks/:id` | `{ startDayOffset, durationDays, progress?, title? }` | Persists single task drag, resize, or inline edit. |
| `PATCH /api/gantt/groups/:id/shift` | `{ deltaDays }` | Shifts all tasks inside a group by `deltaDays`. |
| `PUT /api/projects/:id/gantt/sync` | `{ groups }` | Saves tree drag-and-drop reorder or bulk parallel/sequential layout. |

## 3. Recommended SQL Schema

```sql
CREATE TABLE gantt_groups (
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
);
```

## 4. Tips

- Store database primary keys, revision numbers, or audit IDs inside `task.meta` / `group.meta` — GanttGL preserves them untouched across drags, resizes, and reorders.
- Always use `onChange={setGroups}` alongside granular callbacks (`onTaskMove`, `onTaskResize`, `onGroupShift`, `onReorder`) for instant optimistic UI updates.
