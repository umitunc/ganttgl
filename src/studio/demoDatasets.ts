import type { GanttGroup } from '../gantt';

export type DemoDatasetKey = 'architecture' | 'saas' | 'stress500';

export function getArchitectureDemo(lang: 'en' | 'tr'): GanttGroup[] {
  const isTR = lang === 'tr';
  return [
    {
      id: 'living-room',
      name: isTR ? 'Salon & Oturma Alanı' : 'Living Room & Lounge',
      color: '#2563eb',
      items: [
        { id: 'lr-1', title: isTR ? 'Rölöve & 3D Konsept' : 'Site Survey & 3D Concept', startDayOffset: 0, durationDays: 3, progress: 100, assignee: 'Deniz K.', description: isTR ? 'Lazer ölçüm ve malzeme panosu onayı' : 'Laser measurement and moodboard sign-off', tags: ['Design'] },
        { id: 'lr-2', title: isTR ? 'Elektrik & Alçıpan Altyapı' : 'Electrical & Drywall Rough-In', startDayOffset: 3, durationDays: 5, progress: 70, assignee: 'Mert Y.', dependencies: ['lr-1'], tags: ['MEP'] },
        { id: 'lr-3', title: isTR ? 'Meşe Parke & Süpürgelik' : 'Oak Flooring & Skirting', startDayOffset: 8, durationDays: 4, progress: 30, assignee: 'Ahmet S.', dependencies: ['lr-2'], tags: ['Finish'] },
        { id: 'lr-4', title: isTR ? 'Özel TV Ünitesi Montajı' : 'Bespoke Media Wall Install', startDayOffset: 11, durationDays: 3, progress: 0, highlight: true, badge: isTR ? 'EK İŞ' : 'EXTRA', assignee: 'Emre T.', dependencies: ['lr-3'] },
      ],
    },
    {
      id: 'kitchen',
      name: isTR ? 'Mutfak & Yemek' : 'Kitchen & Dining',
      color: '#0d9488',
      items: [
        { id: 'kt-1', title: isTR ? 'Tesisat Yenileme' : 'Plumbing Reroute', startDayOffset: 2, durationDays: 4, progress: 90, assignee: 'Kemal D.' },
        { id: 'kt-2', title: isTR ? 'Lake Dolap Üretimi' : 'Cabinetry Fabrication', startDayOffset: 4, durationDays: 7, progress: 55, assignee: 'Atölye A', dependencies: ['kt-1'] },
        { id: 'kt-3', title: isTR ? 'Kuvars Tezgah & Ankastre' : 'Quartz Counter & Appliances', startDayOffset: 11, durationDays: 3, progress: 10, assignee: 'Burak Ö.', dependencies: ['kt-2'] },
      ],
    },
    {
      id: 'master-suite',
      name: isTR ? 'Ebeveyn Süiti' : 'Master Suite',
      color: '#7c3aed',
      items: [
        { id: 'ms-1', title: isTR ? 'Aydınlatma & Tavan Detayı' : 'Lighting & Cove Ceiling', startDayOffset: 5, durationDays: 4, progress: 45, assignee: 'Selin A.' },
        { id: 'ms-2', title: isTR ? 'Giyinme Odası Modülleri' : 'Walk-in Closet Millwork', startDayOffset: 9, durationDays: 5, progress: 0, assignee: 'Atölye B', dependencies: ['ms-1'] },
        { id: 'ms-3', title: isTR ? 'Son Kontrol & Teslim' : 'Punch List & Handover', startDayOffset: 14, durationDays: 2, progress: 0, badge: 'VIP', assignee: 'Ümit T.', dependencies: ['ms-2', 'kt-3', 'lr-4'] },
      ],
    },
  ];
}

export function getSaasRoadmapDemo(lang: 'en' | 'tr'): GanttGroup[] {
  const isTR = lang === 'tr';
  return [
    {
      id: 'discovery',
      name: isTR ? 'Faz 1 · Keşif & Tasarım' : 'Phase 1 · Discovery & Design',
      color: '#0284c7',
      items: [
        { id: 's1', title: isTR ? 'Kullanıcı Araştırması' : 'User Interviews & Metrics', startDayOffset: 0, durationDays: 3, progress: 100, assignee: 'Maya' },
        { id: 's2', title: isTR ? 'Teknik Mimari & RFC' : 'Architecture RFC & API Spec', startDayOffset: 3, durationDays: 4, progress: 85, assignee: 'Liam', dependencies: ['s1'] },
        { id: 's3', title: isTR ? 'UI Tasarım Sistemi' : 'Design System & Prototypes', startDayOffset: 2, durationDays: 5, progress: 75, assignee: 'Zeynep', dependencies: ['s1'] },
      ],
    },
    {
      id: 'engineering',
      name: isTR ? 'Faz 2 · Çekirdek Geliştirme' : 'Phase 2 · Core Engineering',
      color: '#16a34a',
      items: [
        { id: 's4', title: isTR ? 'WebGL Render Hattı' : 'WebGL Rendering Pipeline', startDayOffset: 7, durationDays: 6, progress: 60, assignee: 'Noah', dependencies: ['s2'] },
        { id: 's5', title: isTR ? 'REST API & Yetkilendirme' : 'Auth & Billing Services', startDayOffset: 7, durationDays: 5, progress: 50, assignee: 'Ayşe', dependencies: ['s2'] },
        { id: 's6', title: isTR ? 'Etkileşimli Editör UI' : 'Interactive Timeline UI', startDayOffset: 10, durationDays: 5, progress: 25, assignee: 'Sophia', dependencies: ['s3', 's4'] },
      ],
    },
    {
      id: 'launch',
      name: isTR ? 'Faz 3 · QA & Lansman' : 'Phase 3 · QA & GTM Launch',
      color: '#e11d48',
      items: [
        { id: 's7', title: isTR ? 'Performans & Güvenlik Testi' : 'Load Testing & Security Audit', startDayOffset: 15, durationDays: 3, progress: 0, assignee: 'DevOps', dependencies: ['s5', 's6'] },
        { id: 's8', title: isTR ? 'Genel Yayın (GA)' : 'Public Launch & Release Notes', startDayOffset: 18, durationDays: 2, progress: 0, highlight: true, badge: 'LAUNCH', assignee: 'GTM', dependencies: ['s7'] },
      ],
    },
  ];
}

export function getStress500Demo(lang: 'en' | 'tr'): GanttGroup[] {
  const isTR = lang === 'tr';
  const colors = ['#2563eb', '#0d9488', '#7c3aed', '#d97706', '#e11d48', '#16a34a', '#0284c7', '#9333ea'];
  const groups: GanttGroup[] = [];
  const groupCount = 25;
  const tasksPerGroup = 20;

  for (let g = 0; g < groupCount; g += 1) {
    const baseStart = (g % 5) * 4;
    const items = [];
    let cursor = baseStart;
    for (let t = 0; t < tasksPerGroup; t += 1) {
      const dur = 2 + ((g + t) % 5);
      const id = `m-${g}-${t}`;
      const prevId = t > 0 && t % 4 === 0 ? `m-${g}-${t - 1}` : undefined;
      items.push({
        id,
        title: isTR ? `İş Paketi ${g + 1}.${t + 1}` : `Workstream ${g + 1}.${t + 1}`,
        startDayOffset: cursor,
        durationDays: dur,
        progress: (g * 17 + t * 13) % 101,
        highlight: t === tasksPerGroup - 1 && g % 4 === 0,
        badge: t === tasksPerGroup - 1 && g % 4 === 0 ? 'KPI' : undefined,
        dependencies: prevId ? [prevId] : undefined,
      });
      cursor += Math.max(1, dur - (t % 2));
    }
    groups.push({
      id: `grp-${g}`,
      name: isTR ? `Bölüm ${g + 1} (20 Görev)` : `Division ${g + 1} (20 Tasks)`,
      color: colors[g % colors.length],
      items,
    });
  }
  return groups;
}

export function createDemoDataset(key: DemoDatasetKey, lang: 'en' | 'tr'): GanttGroup[] {
  if (key === 'saas') return getSaasRoadmapDemo(lang);
  if (key === 'stress500') return getStress500Demo(lang);
  return getArchitectureDemo(lang);
}
