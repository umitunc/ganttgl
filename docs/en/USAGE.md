# GanttGL Usage Guide (EN)

## Install

```bash
npm install ganttgl
npx ganttgl init
```

## Basic Example

```tsx
import { useState } from 'react';
import { GanttGL, type GanttGroup } from 'ganttgl';

export function ProjectTimeline() {
  const [groups, setGroups] = useState<GanttGroup[]>([
    {
      id: 'core',
      name: 'Core Engineering',
      items: [
        { id: 't1', title: 'API Design', startDayOffset: 0, durationDays: 4, progress: 100 },
        { id: 't2', title: 'Frontend Integration', startDayOffset: 4, durationDays: 5, progress: 40, dependencies: ['t1'] },
      ],
    },
  ]);

  return <GanttGL groups={groups} onChange={setGroups} theme="apple-dark" locale="en" workdaysOnly />;
}
```
