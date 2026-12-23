import { describe, expect, test } from 'vitest';
import { resolveSwitcherSelectValue } from '../components/LanguageSwitcher';
import { createMessageLoader } from './loader';
import {
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  buildCrossSiteUrl,
  buildToolsPath,
  detectBrowserLocale,
  loadLocalePreference,
  parseLocaleTag,
  parseToolsPath,
  planLocaleLoad,
  resolveInitialNavigation,
  saveLocalePreference,
  type LocaleId,
  type StorageLike,
} from './locale';
import en from './messages/en';

function createMemoryStorage(initial?: Record<string, string>): StorageLike {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe('tools.fogapps.com 16-language locale contract', () => {
  test('defines all 16 supported locales with accurate BCP-47 hreflang and RTL dir', () => {
    expect(SUPPORTED_LOCALES).toHaveLength(16);
    const byId = new Map(SUPPORTED_LOCALES.map((entry) => [entry.id, entry]));

    expect(byId.get('en')?.hreflang).toBe('en');
    expect(byId.get('zh-cn')?.hreflang).toBe('zh-Hans');
    expect(byId.get('zh-tw')?.hreflang).toBe('zh-Hant');
    expect(byId.get('pt-br')?.hreflang).toBe('pt-BR');
    expect(byId.get('ar')?.dir).toBe('rtl');

    for (const entry of SUPPORTED_LOCALES) {
      if (entry.id !== 'ar') {
        expect(entry.dir).toBe('ltr');
      }
    }
  });

  test('parseLocaleTag prioritizes Chinese script subtags over region and supports legacy tags', () => {
    expect(parseLocaleTag('zh-Hant-CN')).toBe('zh-tw');
    expect(parseLocaleTag('zh-Hans-TW')).toBe('zh-cn');
    expect(parseLocaleTag('zh-HK')).toBe('zh-tw');
    expect(parseLocaleTag('zh-MO')).toBe('zh-tw');
    expect(parseLocaleTag('zh-TW')).toBe('zh-tw');
    expect(parseLocaleTag('zh-SG')).toBe('zh-cn');
    expect(parseLocaleTag('zh')).toBe('zh-cn');
    expect(parseLocaleTag('pt-PT')).toBe('pt-br');
    expect(parseLocaleTag('pt-BR')).toBe('pt-br');
    expect(parseLocaleTag('in-ID')).toBe('id');
    expect(parseLocaleTag('ar-SA')).toBe('ar');
    expect(parseLocaleTag('xx-YY')).toBeNull();
  });

  test('detectBrowserLocale selects the first supported candidate and falls back to en', () => {
    expect(detectBrowserLocale(['sv-SE', 'fr-CA', 'ja'])).toBe('fr');
    expect(detectBrowserLocale(['nl', 'zh-Hant-HK', 'en'])).toBe('zh-tw');
    expect(detectBrowserLocale(['sv-SE', 'pl-PL'])).toBe('en');
    expect(detectBrowserLocale([], 'de-AT')).toBe('de');
  });

  test('parseToolsPath and buildToolsPath handle all canonical routes and reject invalid prefixes', () => {
    expect(parseToolsPath('/')).toEqual({ kind: 'hub', pathLocale: null, toolId: null });
    expect(parseToolsPath('/jwt')).toEqual({ kind: 'tool', pathLocale: null, toolId: 'jwt' });
    expect(parseToolsPath('/jwt/')).toEqual({ kind: 'tool', pathLocale: null, toolId: 'jwt' });
    expect(parseToolsPath('/ja')).toEqual({ kind: 'hub', pathLocale: 'ja', toolId: null });
    expect(parseToolsPath('/zh-tw/base64')).toEqual({
      kind: 'tool',
      pathLocale: 'zh-tw',
      toolId: 'base64',
    });
    expect(parseToolsPath('/ar/tokenizer/')).toEqual({
      kind: 'tool',
      pathLocale: 'ar',
      toolId: 'tokenizer',
    });

    // Invalid paths remain 404, preserving valid locale prefix hints for localized 404 UI.
    expect(parseToolsPath('/en')).toEqual({ kind: 'not-found', pathLocale: null, toolId: null });
    expect(parseToolsPath('/en/jwt')).toEqual({
      kind: 'not-found',
      pathLocale: null,
      toolId: null,
    });
    expect(parseToolsPath('/zh/jwt')).toEqual({
      kind: 'not-found',
      pathLocale: null,
      toolId: null,
    });
    expect(parseToolsPath('/ja/missing')).toEqual({
      kind: 'not-found',
      pathLocale: 'ja',
      toolId: null,
    });
    expect(parseToolsPath('/de/jwt/extra')).toEqual({
      kind: 'not-found',
      pathLocale: 'de',
      toolId: null,
    });

    expect(buildToolsPath('en', null)).toBe('/');
    expect(buildToolsPath('en', 'jwt')).toBe('/jwt');
    expect(buildToolsPath('pt-br', null)).toBe('/pt-br');
    expect(buildToolsPath('pt-br', 'jwt')).toBe('/pt-br/jwt');
  });

  test('resolveInitialNavigation enforces path prefix priority and cleans conflicting ?lang', () => {
    // Explicit prefixed route wins over conflicting stored pref and conflicting ?lang,
    // cleans ?lang while preserving other search params and hash, and leaves stored pref untouched.
    const conflict = resolveInitialNavigation({
      pathname: '/de/jwt',
      search: '?lang=fr&ref=test',
      hash: '#verify',
      storedRaw: 'ja',
      languages: ['ko'],
    });
    expect(conflict).toEqual({
      kind: 'tool',
      toolId: 'jwt',
      displayLocale: 'de',
      preference: { mode: 'explicit', locale: 'ja' },
      persistPreference: null,
      replaceUrl: '/de/jwt?ref=test#verify',
    });

    // Matching ?lang on prefixed route persists explicit choice and cleans ?lang.
    const matching = resolveInitialNavigation({
      pathname: '/ja/base64',
      search: '?lang=ja&tab=file',
      hash: '#top',
      storedRaw: null,
      languages: ['en-US'],
    });
    expect(matching).toEqual({
      kind: 'tool',
      toolId: 'base64',
      displayLocale: 'ja',
      preference: { mode: 'explicit', locale: 'ja' },
      persistPreference: { mode: 'explicit', locale: 'ja' },
      replaceUrl: '/ja/base64?tab=file#top',
    });

    // Shared prefixed link without ?lang displays path locale without overwriting stored pref.
    const shared = resolveInitialNavigation({
      pathname: '/ar',
      search: '',
      hash: '',
      storedRaw: 'fr',
      languages: ['en-US'],
    });
    expect(shared.displayLocale).toBe('ar');
    expect(shared.preference).toEqual({ mode: 'explicit', locale: 'fr' });
    expect(shared.persistPreference).toBeNull();
    expect(shared.replaceUrl).toBeNull();
  });

  test('resolveInitialNavigation handles unprefixed ?lang, ?lang=auto, stored pref, browser fallback, and 404', () => {
    // Legacy ?lang=zh on unprefixed tool redirects via replaceState to /zh-cn/data and persists.
    const legacyZh = resolveInitialNavigation({
      pathname: '/data',
      search: '?lang=zh&foo=1',
      hash: '#diff',
      storedRaw: null,
      languages: ['en-US'],
    });
    expect(legacyZh).toEqual({
      kind: 'tool',
      toolId: 'data',
      displayLocale: 'zh-cn',
      preference: { mode: 'explicit', locale: 'zh-cn' },
      persistPreference: { mode: 'explicit', locale: 'zh-cn' },
      replaceUrl: '/zh-cn/data?foo=1#diff',
    });

    // Explicit ?lang=en overrides stale stored preference on unprefixed route.
    const explicitEn = resolveInitialNavigation({
      pathname: '/jwt',
      search: '?lang=en',
      hash: '',
      storedRaw: 'ja',
      languages: ['ja'],
    });
    expect(explicitEn).toEqual({
      kind: 'tool',
      toolId: 'jwt',
      displayLocale: 'en',
      preference: { mode: 'explicit', locale: 'en' },
      persistPreference: { mode: 'explicit', locale: 'en' },
      replaceUrl: '/jwt',
    });

    // ?lang=auto clears stored preference and follows browser locale.
    const autoHandoff = resolveInitialNavigation({
      pathname: '/',
      search: '?lang=auto',
      hash: '',
      storedRaw: 'zh-cn',
      languages: ['es-MX'],
    });
    expect(autoHandoff).toEqual({
      kind: 'hub',
      toolId: null,
      displayLocale: 'es',
      preference: { mode: 'auto' },
      persistPreference: { mode: 'auto' },
      replaceUrl: '/es',
    });

    // Unprefixed route without ?lang resolves from stored preference.
    const storedHit = resolveInitialNavigation({
      pathname: '/tokenizer',
      search: '',
      hash: '',
      storedRaw: 'ko',
      languages: ['en-US'],
    });
    expect(storedHit.displayLocale).toBe('ko');
    expect(storedHit.replaceUrl).toBe('/ko/tokenizer');
    expect(storedHit.persistPreference).toBeNull();

    // Invalid path under /fr/missing uses fr hint and never rewrites URL.
    const missingFr = resolveInitialNavigation({
      pathname: '/fr/missing',
      search: '',
      hash: '',
      storedRaw: 'en',
      languages: ['en-US'],
    });
    expect(missingFr.kind).toBe('not-found');
    expect(missingFr.displayLocale).toBe('fr');
    expect(missingFr.replaceUrl).toBeNull();
  });

  test('buildCrossSiteUrl emits clean canonical URLs statically and safe English handoff at runtime', () => {
    expect(
      buildCrossSiteUrl('https://fogapps.com', '/', 'ja', { mode: 'explicit', locale: 'ja' }),
    ).toBe('https://fogapps.com/ja');
    expect(
      buildCrossSiteUrl('https://fogapps.com', '/', 'en', { mode: 'explicit', locale: 'en' }),
    ).toBe('https://fogapps.com/?lang=en');
    expect(
      buildCrossSiteUrl('https://fogapps.com', '/', 'en', { mode: 'auto' }),
    ).toBe('https://fogapps.com/?lang=auto');
    expect(
      buildCrossSiteUrl('https://fogapps.com', '/', 'en', { mode: 'explicit', locale: 'en' }, {
        staticHtml: true,
      }),
    ).toBe('https://fogapps.com/');
  });

  test('storage helpers persist explicit locale and remove key on auto', () => {
    const storage = createMemoryStorage();
    expect(loadLocalePreference(storage)).toEqual({ mode: 'auto' });

    saveLocalePreference({ mode: 'explicit', locale: 'zh-tw' }, storage);
    expect(storage.getItem(LOCALE_STORAGE_KEY)).toBe('zh-tw');
    expect(loadLocalePreference(storage)).toEqual({ mode: 'explicit', locale: 'zh-tw' });

    saveLocalePreference({ mode: 'auto' }, storage);
    expect(storage.getItem(LOCALE_STORAGE_KEY)).toBeNull();
    expect(loadLocalePreference(storage)).toEqual({ mode: 'auto' });
  });

  test('resolveSwitcherSelectValue allows persisting current locale and clearing to auto', () => {
    expect(resolveSwitcherSelectValue('ja', { mode: 'auto' }, 'ja')).toBe('auto');
    expect(resolveSwitcherSelectValue('ja', { mode: 'explicit', locale: 'ja' }, 'ja')).toBe('ja');
    expect(resolveSwitcherSelectValue('de', { mode: 'explicit', locale: 'ja' }, 'ja')).toBe('');
    expect(resolveSwitcherSelectValue('de', { mode: 'auto' }, 'ja')).toBe('');
  });

  test('createMessageLoader deduplicates in-flight loads and recovers cleanly after a transient failure', async () => {
    let attempts = 0;
    const loader = createMessageLoader({
      ja: async () => {
        attempts += 1;
        if (attempts === 1) {
          throw new Error('offline');
        }
        return { default: en };
      },
    } as Record<Exclude<LocaleId, 'en'>, () => Promise<{ default: typeof en }>>);

    await expect(loader.loadMessages('ja')).rejects.toThrow('offline');
    const recovered = await loader.loadMessages('ja');
    expect(recovered).toBe(en);
    expect(attempts).toBe(2);

    // Cached on subsequent calls
    expect(await loader.loadMessages('ja')).toBe(en);
    expect(attempts).toBe(2);
  });

  test('planLocaleLoad keeps passive retries non-persisting while manual selections persist and update URL', () => {
    expect(planLocaleLoad({ kind: 'passive', locale: 'fr' }, 'en')).toEqual({
      targetLocale: 'fr',
      persistPreference: null,
      updateUrl: false,
    });
    expect(planLocaleLoad({ kind: 'passive', locale: 'ar' }, 'ar')).toEqual({
      targetLocale: 'ar',
      persistPreference: null,
      updateUrl: false,
    });

    expect(planLocaleLoad({ kind: 'manual', choice: 'de' }, 'en')).toEqual({
      targetLocale: 'de',
      persistPreference: { mode: 'explicit', locale: 'de' },
      updateUrl: true,
    });
    expect(planLocaleLoad({ kind: 'manual', choice: 'auto' }, 'ja')).toEqual({
      targetLocale: 'ja',
      persistPreference: { mode: 'auto' },
      updateUrl: true,
    });
  });
});
