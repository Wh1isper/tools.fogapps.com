import { isToolId, type ToolId } from '../tools/registry';

export const SUPPORTED_LOCALES = [
  { id: 'en', htmlLang: 'en', hreflang: 'en', ogLocale: 'en_US', nativeName: 'English', dir: 'ltr' },
  {
    id: 'zh-cn',
    htmlLang: 'zh-Hans',
    hreflang: 'zh-Hans',
    ogLocale: 'zh_CN',
    nativeName: '简体中文',
    dir: 'ltr',
  },
  {
    id: 'zh-tw',
    htmlLang: 'zh-Hant',
    hreflang: 'zh-Hant',
    ogLocale: 'zh_TW',
    nativeName: '繁體中文',
    dir: 'ltr',
  },
  { id: 'ja', htmlLang: 'ja', hreflang: 'ja', ogLocale: 'ja_JP', nativeName: '日本語', dir: 'ltr' },
  { id: 'ko', htmlLang: 'ko', hreflang: 'ko', ogLocale: 'ko_KR', nativeName: '한국어', dir: 'ltr' },
  {
    id: 'es',
    htmlLang: 'es',
    hreflang: 'es',
    ogLocale: 'es_ES',
    nativeName: 'Español',
    dir: 'ltr',
  },
  {
    id: 'fr',
    htmlLang: 'fr',
    hreflang: 'fr',
    ogLocale: 'fr_FR',
    nativeName: 'Français',
    dir: 'ltr',
  },
  {
    id: 'de',
    htmlLang: 'de',
    hreflang: 'de',
    ogLocale: 'de_DE',
    nativeName: 'Deutsch',
    dir: 'ltr',
  },
  {
    id: 'pt-br',
    htmlLang: 'pt-BR',
    hreflang: 'pt-BR',
    ogLocale: 'pt_BR',
    nativeName: 'Português (Brasil)',
    dir: 'ltr',
  },
  {
    id: 'ru',
    htmlLang: 'ru',
    hreflang: 'ru',
    ogLocale: 'ru_RU',
    nativeName: 'Русский',
    dir: 'ltr',
  },
  {
    id: 'it',
    htmlLang: 'it',
    hreflang: 'it',
    ogLocale: 'it_IT',
    nativeName: 'Italiano',
    dir: 'ltr',
  },
  {
    id: 'hi',
    htmlLang: 'hi',
    hreflang: 'hi',
    ogLocale: 'hi_IN',
    nativeName: 'हिन्दी',
    dir: 'ltr',
  },
  {
    id: 'id',
    htmlLang: 'id',
    hreflang: 'id',
    ogLocale: 'id_ID',
    nativeName: 'Bahasa Indonesia',
    dir: 'ltr',
  },
  {
    id: 'vi',
    htmlLang: 'vi',
    hreflang: 'vi',
    ogLocale: 'vi_VN',
    nativeName: 'Tiếng Việt',
    dir: 'ltr',
  },
  {
    id: 'tr',
    htmlLang: 'tr',
    hreflang: 'tr',
    ogLocale: 'tr_TR',
    nativeName: 'Türkçe',
    dir: 'ltr',
  },
  {
    id: 'ar',
    htmlLang: 'ar',
    hreflang: 'ar',
    ogLocale: 'ar_AR',
    nativeName: 'العربية',
    dir: 'rtl',
  },
] as const;

export type LocaleMeta = (typeof SUPPORTED_LOCALES)[number];
export type LocaleId = LocaleMeta['id'];
export type NonEnglishLocaleId = Exclude<LocaleId, 'en'>;

export const DEFAULT_LOCALE: LocaleId = 'en';
export const LOCALE_STORAGE_KEY = 'fogapps:lang';

export type LocalePreference =
  | { mode: 'auto' }
  | { mode: 'explicit'; locale: LocaleId };

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const LOCALE_META_MAP = new Map<LocaleId, LocaleMeta>(
  SUPPORTED_LOCALES.map((entry) => [entry.id, entry]),
);

const NON_ENGLISH_LOCALE_SET = new Set<string>(
  SUPPORTED_LOCALES.filter((entry) => entry.id !== 'en').map((entry) => entry.id),
);

const SIMPLE_LOCALE_SET = new Set<LocaleId>(
  SUPPORTED_LOCALES.filter((entry) => !entry.id.includes('-')).map((entry) => entry.id),
);

export function getLocaleMeta(locale: LocaleId): LocaleMeta {
  return LOCALE_META_MAP.get(locale) ?? SUPPORTED_LOCALES[0];
}

export function isLocaleId(value: string | null | undefined): value is LocaleId {
  return Boolean(value && LOCALE_META_MAP.has(value as LocaleId));
}

export function isNonEnglishLocaleId(value: string | null | undefined): value is NonEnglishLocaleId {
  return Boolean(value && NON_ENGLISH_LOCALE_SET.has(value));
}

/**
 * Matches a BCP-47 language tag (or legacy short code like `zh` / `in`) to a supported LocaleId.
 * For Chinese, explicit script subtags (`Hans` / `Hant`) take precedence over region subtags.
 */
export function parseLocaleTag(value: string | null | undefined): LocaleId | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim().toLowerCase().replaceAll('_', '-');
  if (!normalized) {
    return null;
  }

  if (isLocaleId(normalized)) {
    return normalized;
  }

  const subtags = normalized.split('-').filter(Boolean);
  if (subtags.length === 0) {
    return null;
  }

  const primary = subtags[0];

  if (primary === 'zh') {
    if (subtags.includes('hant')) {
      return 'zh-tw';
    }
    if (subtags.includes('hans')) {
      return 'zh-cn';
    }
    if (subtags.includes('tw') || subtags.includes('hk') || subtags.includes('mo')) {
      return 'zh-tw';
    }
    return 'zh-cn';
  }

  if (primary === 'pt') {
    return 'pt-br';
  }

  // Legacy ISO 639-1 code for Indonesian.
  if (primary === 'in') {
    return 'id';
  }

  if (SIMPLE_LOCALE_SET.has(primary as LocaleId)) {
    return primary as LocaleId;
  }

  return null;
}

/**
 * Picks the first supported locale from the browser preference list; defaults to `en`.
 */
export function detectBrowserLocale(
  languages?: readonly string[],
  language?: string,
): LocaleId {
  const candidates =
    languages && languages.length > 0 ? languages : language ? [language] : [];

  for (const entry of candidates) {
    const matched = parseLocaleTag(entry);
    if (matched) {
      return matched;
    }
  }

  return DEFAULT_LOCALE;
}

export function parseStoredPreference(raw: string | null | undefined): LocalePreference {
  if (!raw) {
    return { mode: 'auto' };
  }
  const normalized = raw.trim().toLowerCase();
  if (!normalized || normalized === 'auto' || normalized === 'system') {
    return { mode: 'auto' };
  }
  const parsed = parseLocaleTag(normalized);
  if (parsed) {
    return { mode: 'explicit', locale: parsed };
  }
  return { mode: 'auto' };
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadLocalePreference(
  storage: StorageLike | null = getDefaultStorage(),
): LocalePreference {
  if (!storage) {
    return { mode: 'auto' };
  }
  try {
    return parseStoredPreference(storage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return { mode: 'auto' };
  }
}

export function saveLocalePreference(
  preference: LocalePreference,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) {
    return;
  }
  try {
    if (preference.mode === 'auto') {
      storage.removeItem(LOCALE_STORAGE_KEY);
    } else {
      storage.setItem(LOCALE_STORAGE_KEY, preference.locale);
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}

export function normalizePathname(raw: string): string {
  if (!raw || raw === '/') {
    return '/';
  }
  return raw.replace(/\/+$/, '') || '/';
}

export interface ParsedToolsPath {
  kind: 'hub' | 'tool' | 'not-found';
  pathLocale: NonEnglishLocaleId | null;
  toolId: ToolId | null;
}

/**
 * Parses tools.fogapps.com routes:
 * - `/` -> unprefixed English hub
 * - `/<toolId>` -> unprefixed English tool
 * - `/<non-en-locale>` -> localized hub
 * - `/<non-en-locale>/<toolId>` -> localized tool
 * - `/<non-en-locale>/<unknown>` -> not-found with pathLocale hint for localized 404
 * - anything else (including `/en`, `/en/base64`, `/zh`) -> not-found (`pathLocale: null`)
 */
export function parseToolsPath(pathname: string): ParsedToolsPath {
  const normalized = normalizePathname(pathname);
  if (normalized === '/') {
    return { kind: 'hub', pathLocale: null, toolId: null };
  }

  const segments = normalized.slice(1).split('/');
  if (segments.length === 1) {
    const [first] = segments;
    if (isNonEnglishLocaleId(first)) {
      return { kind: 'hub', pathLocale: first, toolId: null };
    }
    if (isToolId(first)) {
      return { kind: 'tool', pathLocale: null, toolId: first };
    }
    return { kind: 'not-found', pathLocale: null, toolId: null };
  }

  if (segments.length === 2) {
    const [first, second] = segments;
    if (isNonEnglishLocaleId(first)) {
      if (isToolId(second)) {
        return { kind: 'tool', pathLocale: first, toolId: second };
      }
      return { kind: 'not-found', pathLocale: first, toolId: null };
    }
  }

  if (segments.length > 2 && isNonEnglishLocaleId(segments[0])) {
    return { kind: 'not-found', pathLocale: segments[0], toolId: null };
  }

  return { kind: 'not-found', pathLocale: null, toolId: null };
}

export function buildToolsPath(locale: LocaleId, toolId: ToolId | null): string {
  if (locale === 'en') {
    return toolId ? `/${toolId}` : '/';
  }
  return toolId ? `/${locale}/${toolId}` : `/${locale}`;
}

export function buildUrlPreservingOtherParams(
  pathname: string,
  search: string,
  hash: string,
): string {
  const params = new URLSearchParams(search);
  params.delete('lang');
  const nextSearch = params.toString();
  return `${pathname}${nextSearch ? `?${nextSearch}` : ''}${hash}`;
}

export interface InitialNavigationInput {
  pathname: string;
  search: string;
  hash: string;
  storedRaw: string | null | undefined;
  languages?: readonly string[];
  language?: string;
}

export interface InitialNavigationResult {
  kind: 'hub' | 'tool' | 'not-found';
  toolId: ToolId | null;
  displayLocale: LocaleId;
  preference: LocalePreference;
  persistPreference: LocalePreference | null;
  replaceUrl: string | null;
}

/**
 * Pure URL & language priority resolver matching fogapps.com's exact cross-site contract.
 */
export function resolveInitialNavigation(
  input: InitialNavigationInput,
): InitialNavigationResult {
  const parsedPath = parseToolsPath(input.pathname);
  const storedPreference = parseStoredPreference(input.storedRaw);
  const browserLocale = detectBrowserLocale(input.languages, input.language);

  if (parsedPath.kind === 'not-found') {
    const displayLocale =
      parsedPath.pathLocale ??
      (storedPreference.mode === 'explicit' ? storedPreference.locale : browserLocale);
    return {
      kind: 'not-found',
      toolId: null,
      displayLocale,
      preference: storedPreference,
      persistPreference: null,
      replaceUrl: null,
    };
  }

  const params = new URLSearchParams(input.search);
  const rawQueryLang = params.get('lang')?.trim().toLowerCase() ?? null;
  const isQueryAuto = rawQueryLang === 'auto' || rawQueryLang === 'system';
  const queryLocale = rawQueryLang && !isQueryAuto ? parseLocaleTag(rawQueryLang) : null;

  // Explicit localized path prefix always controls displayed language.
  if (parsedPath.pathLocale !== null) {
    const pathLocale = parsedPath.pathLocale;
    const canonicalPath = buildToolsPath(pathLocale, parsedPath.toolId);

    if (queryLocale === pathLocale) {
      const nextPref: LocalePreference = { mode: 'explicit', locale: pathLocale };
      return {
        kind: parsedPath.kind,
        toolId: parsedPath.toolId,
        displayLocale: pathLocale,
        preference: nextPref,
        persistPreference: nextPref,
        replaceUrl: buildUrlPreservingOtherParams(canonicalPath, input.search, input.hash),
      };
    }

    return {
      kind: parsedPath.kind,
      toolId: parsedPath.toolId,
      displayLocale: pathLocale,
      preference: storedPreference,
      persistPreference: null,
      replaceUrl: params.has('lang')
        ? buildUrlPreservingOtherParams(canonicalPath, input.search, input.hash)
        : null,
    };
  }

  // Unprefixed English route (`/` or `/<toolId>`)
  if (isQueryAuto) {
    const nextPref: LocalePreference = { mode: 'auto' };
    const nextPath = buildToolsPath(browserLocale, parsedPath.toolId);
    return {
      kind: parsedPath.kind,
      toolId: parsedPath.toolId,
      displayLocale: browserLocale,
      preference: nextPref,
      persistPreference: nextPref,
      replaceUrl: buildUrlPreservingOtherParams(nextPath, input.search, input.hash),
    };
  }

  if (queryLocale !== null) {
    const nextPref: LocalePreference = { mode: 'explicit', locale: queryLocale };
    const nextPath = buildToolsPath(queryLocale, parsedPath.toolId);
    return {
      kind: parsedPath.kind,
      toolId: parsedPath.toolId,
      displayLocale: queryLocale,
      preference: nextPref,
      persistPreference: nextPref,
      replaceUrl: buildUrlPreservingOtherParams(nextPath, input.search, input.hash),
    };
  }

  const displayLocale =
    storedPreference.mode === 'explicit' ? storedPreference.locale : browserLocale;
  const targetPath = buildToolsPath(displayLocale, parsedPath.toolId);
  const currentNormalized = normalizePathname(input.pathname);
  const replaceUrl =
    targetPath !== currentNormalized
      ? `${targetPath}${input.search}${input.hash}`
      : null;

  return {
    kind: parsedPath.kind,
    toolId: parsedPath.toolId,
    displayLocale,
    preference: storedPreference,
    persistPreference: null,
    replaceUrl,
  };
}

export function buildCrossSiteUrl(
  targetOrigin: string,
  targetPath: string,
  displayLocale: LocaleId,
  preference: LocalePreference,
  options?: { staticHtml?: boolean },
): string {
  const cleanOrigin = targetOrigin.replace(/\/+$/, '');
  const normalizedTarget = normalizePathname(targetPath);
  const localizedPath =
    displayLocale === 'en'
      ? normalizedTarget
      : normalizedTarget === '/'
        ? `/${displayLocale}`
        : `/${displayLocale}${normalizedTarget}`;

  if (options?.staticHtml || displayLocale !== 'en') {
    return `${cleanOrigin}${localizedPath}`;
  }

  const handoff = preference.mode === 'explicit' ? 'en' : 'auto';
  return `${cleanOrigin}${localizedPath}?lang=${handoff}`;
}

export interface DocumentMetaUpdate {
  locale: LocaleId;
  title: string;
  description: string;
  canonicalUrl: string | null;
  ogTitle?: string;
  ogDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  alternates?: readonly { hreflang: string; href: string }[];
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
  document.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

export function syncDocumentMeta(meta: DocumentMetaUpdate): void {
  if (typeof document === 'undefined') {
    return;
  }

  const localeMeta = getLocaleMeta(meta.locale);
  document.documentElement.lang = localeMeta.htmlLang;
  document.documentElement.dir = localeMeta.dir;
  document.title = meta.title;

  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:locale', localeMeta.ogLocale);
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

  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  if (meta.alternates) {
    for (const alt of meta.alternates) {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = alt.hreflang;
      link.href = alt.href;
      document.head.appendChild(link);
    }
  }

  if (meta.robots) {
    upsertMeta('name', 'robots', meta.robots);
  } else {
    removeMeta('name', 'robots');
  }
}

export type LocaleLoadAction =
  | { kind: 'passive'; locale: LocaleId }
  | { kind: 'manual'; choice: 'auto' | LocaleId };

export interface LocaleLoadPlan {
  targetLocale: LocaleId;
  persistPreference: LocalePreference | null;
  updateUrl: boolean;
}

/**
 * Separates passive locale loads (initial route resolution, popstate history navigation,
 * and retrying either) from explicit manual selections in the language switcher.
 * Passive loads must never overwrite stored preferences or mutate the URL.
 */
export function planLocaleLoad(
  action: LocaleLoadAction,
  browserLocale: LocaleId,
): LocaleLoadPlan {
  if (action.kind === 'passive') {
    return {
      targetLocale: action.locale,
      persistPreference: null,
      updateUrl: false,
    };
  }
  const nextPreference: LocalePreference =
    action.choice === 'auto'
      ? { mode: 'auto' }
      : { mode: 'explicit', locale: action.choice };
  return {
    targetLocale: nextPreference.mode === 'auto' ? browserLocale : nextPreference.locale,
    persistPreference: nextPreference,
    updateUrl: true,
  };
}

export function interpolate(
  template: string,
  params: Record<string, string | number>,
): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) =>
    key in params ? String(params[key]) : match,
  );
}
