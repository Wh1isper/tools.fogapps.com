import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App, { pwaController } from './App';
import { getDefaultMessages, loadMessages } from './i18n/loader';
import {
  LOCALE_STORAGE_KEY,
  getLocaleMeta,
  normalizePathname,
  resolveInitialNavigation,
  saveLocalePreference,
} from './i18n/locale';
import './index.css';

async function bootstrap() {
  let storedRaw: string | null = null;
  try {
    storedRaw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    storedRaw = null;
  }

  const initialNav = resolveInitialNavigation({
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash,
    storedRaw,
    languages: navigator.languages,
    language: navigator.language,
  });

  if (initialNav.persistPreference) {
    saveLocalePreference(initialNav.persistPreference);
  }

  if (initialNav.replaceUrl) {
    try {
      window.history.replaceState(null, '', initialNav.replaceUrl);
    } catch {
      // Ignore history restrictions in sandboxed frames
    }
  }

  const initialMeta = getLocaleMeta(initialNav.displayLocale);
  document.documentElement.lang = initialMeta.htmlLang;
  document.documentElement.dir = initialMeta.dir;

  // Attach beforeinstallprompt/appinstalled/online listeners before awaiting locale chunks
  // so slow dictionary loads never miss early browser install events. Idempotent with App.tsx.
  pwaController.init();

  let initialMessages = getDefaultMessages();
  let initialLoadFailed = false;
  try {
    initialMessages = await loadMessages(initialNav.displayLocale);
  } catch {
    initialLoadFailed = initialNav.displayLocale !== 'en';
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App
        initialKind={initialNav.kind}
        initialToolId={initialNav.toolId}
        initialNotFoundPath={normalizePathname(window.location.pathname)}
        initialLocale={initialLoadFailed ? 'en' : initialNav.displayLocale}
        initialPreference={initialNav.preference}
        initialMessages={initialMessages}
        initialFailedLocale={initialLoadFailed ? initialNav.displayLocale : null}
      />
    </StrictMode>,
  );
}

void bootstrap();
