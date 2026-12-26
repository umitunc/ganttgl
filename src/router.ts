import { detectBrowserLocale } from './gantt';

export type AppView = 'landing' | 'studio' | 'docs';

export interface RouteState {
  view: AppView;
  docSection?: string;
}

/** Reads explicit ?lang=tr|en query parameter first (for hreflang links), else falls back to browser locale. */
export function detectInitialLang(): 'tr' | 'en' {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
    if (param === 'tr' || param === 'en') return param;
  }
  return detectBrowserLocale();
}

export function parseLocationPath(pathname: string): RouteState {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  if (clean === '/demo' || clean === '/studio') {
    return { view: 'studio' };
  }
  if (clean === '/documentation' || clean === '/docs') {
    return { view: 'docs', docSection: 'quickstart' };
  }
  if (clean.startsWith('/documentation/') || clean.startsWith('/docs/')) {
    const parts = clean.split('/').filter(Boolean);
    return { view: 'docs', docSection: parts[1] || 'quickstart' };
  }
  return { view: 'landing' };
}

export function buildRoutePath(view: AppView, docSection?: string): string {
  if (view === 'studio') return '/demo';
  if (view === 'docs') {
    const sec = docSection || 'quickstart';
    return sec !== 'quickstart' ? `/documentation/${sec}` : '/documentation';
  }
  return '/';
}

const DOC_META: Record<string, { titleEn: string; titleTr: string; descEn: string; descTr: string }> = {
  quickstart: {
    titleEn: 'Quick Start & Installation | GanttGL Docs',
    titleTr: 'Kurulum & Hızlı Başlangıç | GanttGL Dokümantasyon',
    descEn: 'Install GanttGL via npm or npx ganttgl init and render a WebGL React Gantt Chart in seconds.',
    descTr: 'npm veya npx ganttgl init ile GanttGL kurun ve saniyeler içinde WebGL React Gantt çizelgesi oluşturun.',
  },
  'data-model': {
    titleEn: 'Data Model & State Modes | GanttGL Docs',
    titleTr: 'Veri Modeli & State Modları | GanttGL Dokümantasyon',
    descEn: 'Every GanttGroup and GanttTask field, dependencies, and controlled/uncontrolled usage.',
    descTr: 'GanttGroup ve GanttTask tüm alanları, bağımlılıklar ve controlled/uncontrolled kullanım.',
  },
  'data-sources': {
    titleEn: 'Data Sources & Backend REST API | GanttGL Docs',
    titleTr: 'Veri Kaynakları & Backend API | GanttGL Dokümantasyon',
    descEn: 'Connect GanttGL to local React state, JSON payloads, or remote SQL/REST APIs with optimistic updates.',
    descTr: 'GanttGL yerel değişken, JSON veri şeması ve uzak REST/SQL backend entegrasyon rehberi.',
  },
  'calendar-layout': {
    titleEn: 'Workday Calendar & Auto-Layout | GanttGL Docs',
    titleTr: 'İş Günü Takvimi & Otomatik Yerleşim | GanttGL Dokümantasyon',
    descEn: 'Skip weekends and custom ISO holidays, mark Today, and use parallel/sequential layout helpers.',
    descTr: 'Hafta sonları ve resmi tatilleri atlayın, Bugün çizgisini gösterin ve otomatik yerleşim kullanın.',
  },
  'events-slots': {
    titleEn: 'Lifecycle Events & Custom Slots | GanttGL Docs',
    titleTr: 'Yaşam Döngüsü Olayları & Özel Slotlar | GanttGL Dokümantasyon',
    descEn: 'All 13 event callbacks and custom renderInfoPopover, renderEditPopover, renderToolbarExtra slots.',
    descTr: '13 olay callback’i ve özel popover / toolbar slot özelleştirme rehberi.',
  },
  'webgl-renderer': {
    titleEn: 'Batched WebGL Renderer | GanttGL Docs',
    titleTr: 'Toplu WebGL Render Motoru | GanttGL Dokümantasyon',
    descEn: 'How GanttGL renders hundreds of tasks in a single GPU draw call with Canvas 2D fallback.',
    descTr: 'GanttGL tek GPU draw call ile yüzlerce görevi nasıl çizer ve Canvas 2D fallback nasıl çalışır.',
  },
  interactions: {
    titleEn: 'Drag, Resize & Shortcuts | GanttGL Docs',
    titleTr: 'Sürükle, Boyutlandır & Kısayollar | GanttGL Dokümantasyon',
    descEn: 'Bar drag, edge resize, tree reordering, Space hand-pan, Ctrl+Wheel zoom, and Undo/Redo.',
    descTr: 'Çubuk sürükleme, kenar boyutlandırma, ağaç sıralama, Space el aracı, Ctrl+Tekerlek zoom ve Geri Al.',
  },
  'theming-i18n': {
    titleEn: 'Dual-Bridge Themes & i18n | GanttGL Docs',
    titleTr: 'Tema Motoru & Çoklu Dil (TR / EN) | GanttGL Dokümantasyon',
    descEn: 'Customize apple-dark, apple-light, dark, and light themes, overrides, and EN/TR locales.',
    descTr: 'apple-dark, apple-light, dark, light temaları, özel token override ve TR/EN dil desteği.',
  },
  'api-reference': {
    titleEn: 'API Reference & GanttApi | GanttGL Docs',
    titleTr: 'API Referansı & GanttApi | GanttGL Dokümantasyon',
    descEn: 'Complete props, callbacks, imperative GanttApi ref methods, and exported core engines.',
    descTr: 'Tüm props, callback olayları, GanttApi ref metodları ve çekirdek motor dışa aktarımları.',
  },
};

export function syncSeoMeta(route: RouteState, lang: 'tr' | 'en'): void {
  if (typeof document === 'undefined') return;
  const isTR = lang === 'tr';
  document.documentElement.lang = isTR ? 'tr' : 'en';

  const baseUrl = 'https://ganttgl.truncgil.com';
  const path = buildRoutePath(route.view, route.docSection);
  const canonicalBase = `${baseUrl}${path}`;
  const fullUrl = isTR ? `${canonicalBase}?lang=tr` : canonicalBase;

  let title = isTR
    ? 'GanttGL — React İçin WebGL & Canvas Gantt Çizelgesi (MIT)'
    : 'GanttGL — WebGL & Canvas Gantt Chart for React (MIT)';
  let desc = isTR
    ? 'Sıfır bağımlılıklı, MIT lisanslı WebGL & Canvas React Gantt çizelgesi. Tek draw call GPU render, sürükle-bırak, bağımlılıklar ve TR/EN dil desteği.'
    : 'Zero-dependency, MIT-licensed WebGL & Canvas Gantt Chart for React. Single-draw-call GPU rendering, drag/resize, dependencies & EN/TR i18n.';

  if (route.view === 'studio') {
    title = isTR ? 'Canlı Stüdyo | GanttGL' : 'Live Studio | GanttGL';
    desc = isTR
      ? 'GanttGL canlı stüdyosu: Mimari proje, SaaS yol haritası ve 500 görevlik WebGL stres testi.'
      : 'Interactive GanttGL studio featuring Architecture, SaaS Roadmap, and 500-Task WebGL Stress Test.';
  } else if (route.view === 'docs') {
    const meta = route.docSection ? DOC_META[route.docSection] : undefined;
    if (meta) {
      title = isTR ? meta.titleTr : meta.titleEn;
      desc = isTR ? meta.descTr : meta.descEn;
    } else {
      title = isTR ? 'Dokümantasyon | GanttGL' : 'Documentation | GanttGL';
    }
  }

  document.title = title;
  const setMeta = (sel: string, attr: string, val: string) => {
    const el = document.querySelector(sel);
    if (el) el.setAttribute(attr, val);
  };
  setMeta('meta[name="description"]', 'content', desc);
  setMeta('#og-title', 'content', title);
  setMeta('#og-description', 'content', desc);
  setMeta('#og-url', 'content', fullUrl);
  setMeta('meta[property="og:locale"]', 'content', isTR ? 'tr_TR' : 'en_US');
  setMeta('meta[property="og:locale:alternate"]', 'content', isTR ? 'en_US' : 'tr_TR');
  setMeta('#twitter-title', 'content', title);
  setMeta('#twitter-description', 'content', desc);
  setMeta('#canonical-link', 'href', canonicalBase);
  setMeta('#hreflang-en', 'href', canonicalBase);
  setMeta('#hreflang-tr', 'href', `${canonicalBase}?lang=tr`);
  setMeta('#hreflang-default', 'href', canonicalBase);
}
