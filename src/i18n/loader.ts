import type { LocaleId, NonEnglishLocaleId } from './locale';
import en, { type AppMessages } from './messages/en';

export type MessageLoader = () => Promise<{ default: AppMessages }>;

const MESSAGE_LOADERS: Record<NonEnglishLocaleId, MessageLoader> = {
  'zh-cn': () => import('./messages/zh-cn'),
  'zh-tw': () => import('./messages/zh-tw'),
  ja: () => import('./messages/ja'),
  ko: () => import('./messages/ko'),
  es: () => import('./messages/es'),
  fr: () => import('./messages/fr'),
  de: () => import('./messages/de'),
  'pt-br': () => import('./messages/pt-br'),
  ru: () => import('./messages/ru'),
  it: () => import('./messages/it'),
  hi: () => import('./messages/hi'),
  id: () => import('./messages/id'),
  vi: () => import('./messages/vi'),
  tr: () => import('./messages/tr'),
  ar: () => import('./messages/ar'),
};

export function createMessageLoader(
  loaders: Record<NonEnglishLocaleId, MessageLoader> = MESSAGE_LOADERS,
) {
  const cache = new Map<LocaleId, AppMessages>([['en', en]]);
  const inFlight = new Map<LocaleId, Promise<AppMessages>>();

  function getCachedMessages(locale: LocaleId): AppMessages | undefined {
    return cache.get(locale);
  }

  async function loadMessages(locale: LocaleId): Promise<AppMessages> {
    const cached = cache.get(locale);
    if (cached) {
      return cached;
    }

    if (locale === 'en') {
      return en;
    }

    const pending = inFlight.get(locale);
    if (pending) {
      return pending;
    }

    const promise = loaders[locale]()
      .then((mod) => {
        cache.set(locale, mod.default);
        return mod.default;
      })
      .finally(() => {
        inFlight.delete(locale);
      });

    inFlight.set(locale, promise);
    return promise;
  }

  return {
    getCachedMessages,
    loadMessages,
  };
}

const defaultLoader = createMessageLoader();

export function getCachedMessages(locale: LocaleId): AppMessages | undefined {
  return defaultLoader.getCachedMessages(locale);
}

export function getDefaultMessages(): AppMessages {
  return en;
}

export function loadMessages(locale: LocaleId): Promise<AppMessages> {
  return defaultLoader.loadMessages(locale);
}
