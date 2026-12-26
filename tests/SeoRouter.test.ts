import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildRoutePath,
  detectInitialLang,
  parseLocationPath,
  syncSeoMeta,
} from '../src/router';

describe('router & SEO/GEO metadata', () => {
  beforeEach(() => {
    document.head.innerHTML = `
      <meta name="description" content="" />
      <meta id="og-title" property="og:title" content="" />
      <meta id="og-description" property="og:description" content="" />
      <meta id="og-url" property="og:url" content="" />
      <meta property="og:locale" content="en_US" />
      <meta property="og:locale:alternate" content="tr_TR" />
      <meta id="twitter-title" name="twitter:title" content="" />
      <meta id="twitter-description" name="twitter:description" content="" />
      <link id="canonical-link" rel="canonical" href="" />
      <link id="hreflang-en" rel="alternate" hreflang="en" href="" />
      <link id="hreflang-tr" rel="alternate" hreflang="tr" href="" />
      <link id="hreflang-default" rel="alternate" hreflang="x-default" href="" />
    `;
  });

  it('parses and builds SPA paths accurately', () => {
    expect(parseLocationPath('/')).toEqual({ view: 'landing' });
    expect(parseLocationPath('/demo')).toEqual({ view: 'studio' });
    expect(parseLocationPath('/documentation/api-reference')).toEqual({
      view: 'docs',
      docSection: 'api-reference',
    });
    expect(buildRoutePath('studio')).toBe('/demo');
    expect(buildRoutePath('docs', 'calendar-layout')).toBe('/documentation/calendar-layout');
  });

  it('reads explicit ?lang query parameter for hreflang landings', () => {
    window.history.pushState({}, '', '/?lang=tr');
    expect(detectInitialLang()).toBe('tr');
    window.history.pushState({}, '', '/demo?lang=en');
    expect(detectInitialLang()).toBe('en');
  });

  it('updates title, canonical, hreflang, and og:locale via syncSeoMeta', () => {
    syncSeoMeta({ view: 'docs', docSection: 'api-reference' }, 'tr');
    expect(document.documentElement.lang).toBe('tr');
    expect(document.title).toContain('API Referansı');
    expect(document.querySelector('#canonical-link')?.getAttribute('href')).toBe(
      'https://ganttgl.truncgil.com/documentation/api-reference'
    );
    expect(document.querySelector('#hreflang-tr')?.getAttribute('href')).toBe(
      'https://ganttgl.truncgil.com/documentation/api-reference?lang=tr'
    );
    expect(document.querySelector('meta[property="og:locale"]')?.getAttribute('content')).toBe('tr_TR');
    expect(document.querySelector('meta[property="og:locale:alternate"]')?.getAttribute('content')).toBe('en_US');
  });
});
