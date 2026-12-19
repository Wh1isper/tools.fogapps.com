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

export function syncDocumentMeta(
  htmlLang: string,
  title: string,
  description: string,
): void {
  if (typeof document === 'undefined') {
    return;
  }

  document.documentElement.lang = htmlLang;
  document.title = title;

  let metaDescription = document.querySelector<HTMLMetaElement>(
    'meta[name="description"]',
  );
  if (!metaDescription) {
    metaDescription = document.createElement('meta');
    metaDescription.name = 'description';
    document.head.appendChild(metaDescription);
  }
  metaDescription.content = description;
}
