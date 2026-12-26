import { useCallback, useEffect, useState } from 'react';
import { detectBrowserLocale } from './gantt';
import { DocsPortal } from './DocsPortal';
import { LandingPage } from './LandingPage';
import { StudioPage } from './studio/StudioPage';
import { buildRoutePath, parseLocationPath, syncSeoMeta, type AppView, type RouteState } from './router';

export function App() {
  const [route, setRoute] = useState<RouteState>(() =>
    typeof window !== 'undefined' ? parseLocationPath(window.location.pathname) : { view: 'landing' }
  );
  const [isDark, setIsDark] = useState(true);
  const [lang, setLang] = useState<'tr' | 'en'>(() => detectBrowserLocale());

  const navigate = useCallback((view: AppView, docSection?: string) => {
    const nextPath = buildRoutePath(view, docSection);
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({ view, docSection }, '', nextPath);
    }
    setRoute({ view, docSection });
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(parseLocationPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    syncSeoMeta(route, lang);
  }, [route, lang]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }, [isDark]);

  const toggleTheme = useCallback(() => setIsDark((v) => !v), []);
  const toggleLang = useCallback(() => setLang((v) => (v === 'tr' ? 'en' : 'tr')), []);

  if (route.view === 'studio') {
    return (
      <StudioPage
        isDark={isDark}
        lang={lang}
        onOpenLanding={() => navigate('landing')}
        onOpenDocs={() => navigate('docs', 'quickstart')}
        onToggleTheme={toggleTheme}
        onToggleLang={toggleLang}
      />
    );
  }

  if (route.view === 'docs') {
    return (
      <DocsPortal
        isDark={isDark}
        lang={lang}
        initialSection={route.docSection}
        onSectionChange={(sec) => navigate('docs', sec)}
        onOpenLanding={() => navigate('landing')}
        onOpenStudio={() => navigate('studio')}
        onToggleTheme={toggleTheme}
        onToggleLang={toggleLang}
      />
    );
  }

  return (
    <LandingPage
      isDark={isDark}
      lang={lang}
      onOpenStudio={() => navigate('studio')}
      onOpenDocs={() => navigate('docs', 'quickstart')}
      onToggleTheme={toggleTheme}
      onToggleLang={toggleLang}
    />
  );
}

export default App;
