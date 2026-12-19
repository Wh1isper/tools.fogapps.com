export type Locale = 'en' | 'zh';

export const LOCALE_STORAGE_KEY = 'fogapps:lang';

export function parseLocale(value: string | null | undefined): Locale | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  if (normalized === 'zh' || normalized.startsWith('zh-')) {
    return 'zh';
  }
  if (normalized === 'en' || normalized.startsWith('en-')) {
    return 'en';
  }
  return null;
}

export function detectBrowserLocale(
  languages?: readonly string[],
  language?: string,
): Locale {
  const candidates =
    languages && languages.length > 0 ? languages : language ? [language] : [];

  for (const entry of candidates) {
    const trimmed = entry.trim().toLowerCase();
    if (!trimmed) {
      continue;
    }
    return trimmed.startsWith('zh') ? 'zh' : 'en';
  }

  return 'en';
}

export function resolveInitialLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'en';
  }

  try {
    const queryLang = parseLocale(
      new URLSearchParams(window.location.search).get('lang'),
    );
    if (queryLang) {
      return queryLang;
    }
  } catch {
    // Ignore malformed query state
  }

  try {
    const storedLang = parseLocale(
      window.localStorage.getItem(LOCALE_STORAGE_KEY),
    );
    if (storedLang) {
      return storedLang;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }

  return detectBrowserLocale(navigator.languages, navigator.language);
}

export function persistLocale(locale: Locale): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage access errors in restricted contexts
  }

  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', locale);
      window.history.replaceState(null, '', url.toString());
    }
  } catch {
    // Ignore history API restrictions
  }
}

export interface DocumentMetaUpdate {
  htmlLang: string;
  title: string;
  description: string;
  canonicalUrl: string | null;
  ogTitle?: string;
  ogDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  robots?: string | null;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function removeMeta(attr: 'name' | 'property', key: string): void {
  const el = document.querySelector(`meta[${attr}="${key}"]`);
  if (el) {
    el.remove();
  }
}

export function syncDocumentMeta(meta: DocumentMetaUpdate): void {
  if (typeof document === 'undefined') {
    return;
  }

  document.documentElement.lang = meta.htmlLang;
  document.title = meta.title;

  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:title', meta.ogTitle ?? meta.title);
  upsertMeta('property', 'og:description', meta.ogDescription ?? meta.description);
  upsertMeta('name', 'twitter:title', meta.twitterTitle ?? meta.title);
  upsertMeta('name', 'twitter:description', meta.twitterDescription ?? meta.description);

  const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (meta.canonicalUrl) {
    if (canonicalEl) {
      canonicalEl.href = meta.canonicalUrl;
    } else {
      const created = document.createElement('link');
      created.rel = 'canonical';
      created.href = meta.canonicalUrl;
      document.head.appendChild(created);
    }
    upsertMeta('property', 'og:url', meta.canonicalUrl);
  } else {
    canonicalEl?.remove();
    removeMeta('property', 'og:url');
  }

  if (meta.robots) {
    upsertMeta('name', 'robots', meta.robots);
  } else {
    removeMeta('name', 'robots');
  }
}
