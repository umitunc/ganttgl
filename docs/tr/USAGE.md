# GanttGL Kullanım Kılavuzu (TR)

## Kurulum

```bash
npm install ganttgl
npx ganttgl init
```

## Temel Örnek

```tsx
import { useState } from 'react';
import { GanttGL, type GanttGroup } from 'ganttgl';

export function ProjeTakvimi() {
  const [groups, setGroups] = useState<GanttGroup[]>([
    {
      id: 'core',
      name: 'Çekirdek Geliştirme',
      items: [
        { id: 't1', title: 'API Tasarımı', startDayOffset: 0, durationDays: 4, progress: 100 },
        { id: 't2', title: 'Arayüz Entegrasyonu', startDayOffset: 4, durationDays: 5, progress: 40, dependencies: ['t1'] },
      ],
    },
  ]);

  return <GanttGL groups={groups} onChange={setGroups} theme="apple-dark" locale="tr" workdaysOnly />;
}
```
