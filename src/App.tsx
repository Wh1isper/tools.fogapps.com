import {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from 'react';
import { HubPage } from './components/HubPage';
import { PixelFogEmblem, PixelShieldIcon } from './components/Icons';
import { LanguageSwitcher, type LanguageChoice } from './components/LanguageSwitcher';
import { NotFoundPage } from './components/NotFoundPage';
import { PixelSelect, PixelUiProvider, type SelectGroup } from './components/PixelControls';
import { PwaHeaderControls, PwaNoticeBanners } from './components/PwaBar';
import { ToolLoadErrorBoundary } from './components/ToolLoadErrorBoundary';
import { ToolGuide } from './components/WorkflowGuides';
import { loadMessages } from './i18n/loader';
import {
  buildCrossSiteUrl,
  buildToolsPath,
  buildUrlPreservingOtherParams,
  detectBrowserLocale,
  getLocaleMeta,
  normalizePathname,
  parseToolsPath,
  planLocaleLoad,
  saveLocalePreference,
  syncDocumentMeta,
  type LocaleId,
  type LocaleLoadAction,
  type LocalePreference,
} from './i18n/locale';
import type { AppMessages } from './i18n/messages/en';
import { createPreferencesStore } from './lib/preferences';
import { createBrowserPwaController } from './pwa/controller';
import { BLOG_URL, FOGAPPS_ORIGIN, JSON_LD_ID, getPageSeo, getStructuredData, serializeStructuredData } from './seo/urls';
import { hasToolGuide } from './tools/guides';
import { TOOL_CATEGORIES, TOOL_REGISTRY, type ToolId } from './tools/registry';
import { TOOL_LOADERS } from './tools/views';

const HUB_SELECT_VALUE = '__hub__';

const preferencesStore = createPreferencesStore();

export const pwaController = createBrowserPwaController({
  readOfflineOptIn: () => preferencesStore.getSnapshot().offlineOptIn,
  persistOfflineOptIn: () => {
    preferencesStore.setOfflineOptIn(true);
  },
});

export interface AppProps {
  initialKind: 'hub' | 'tool' | 'not-found';
  initialToolId: ToolId | null;
  initialNotFoundPath: string;
  initialLocale: LocaleId;
  initialPreference: LocalePreference;
  initialMessages: AppMessages;
  initialFailedLocale: LocaleId | null;
}

export default function App({
  initialKind,
  initialToolId,
  initialNotFoundPath,
  initialLocale,
  initialPreference,
  initialMessages,
  initialFailedLocale,
}: AppProps) {
  const [routeKind, setRouteKind] = useState<'hub' | 'tool' | 'not-found'>(initialKind);
  const [activeToolId, setActiveToolId] = useState<ToolId | null>(initialToolId);
  const [notFoundPath, setNotFoundPath] = useState<string>(initialNotFoundPath);
  const [locale, setLocale] = useState<LocaleId>(initialLocale);
  const [preference, setPreference] = useState<LocalePreference>(initialPreference);
  const [messages, setMessages] = useState<AppMessages>(initialMessages);
  const [loadingLocale, setLoadingLocale] = useState(false);
  const [failedLoad, setFailedLoad] = useState<LocaleLoadAction | null>(() =>
    initialFailedLocale ? { kind: 'passive', locale: initialFailedLocale } : null,
  );
  const [retryNonce, setRetryNonce] = useState(0);

  const switchSeqRef = useRef(0);
  const routeKindRef = useRef<'hub' | 'tool' | 'not-found'>(routeKind);
  routeKindRef.current = routeKind;
  const activeToolIdRef = useRef<ToolId | null>(activeToolId);
  activeToolIdRef.current = activeToolId;
  const preferenceRef = useRef<LocalePreference>(preference);
  preferenceRef.current = preference;

  const preferences = useSyncExternalStore(
    preferencesStore.subscribe,
    preferencesStore.getSnapshot,
    preferencesStore.getSnapshot,
  );

  const pwaSnapshot = useSyncExternalStore(
    pwaController.subscribe,
    pwaController.getSnapshot,
    pwaController.getSnapshot,
  );

  const browserLocale = detectBrowserLocale(
    typeof navigator !== 'undefined' ? navigator.languages : undefined,
    typeof navigator !== 'undefined' ? navigator.language : undefined,
  );
  const localeMeta = getLocaleMeta(locale);

  // Memoize by activeToolId + retryNonce (NOT pathname) so language switches keep
  // the current workbench mounted and preserve user drafts.
  const ActiveView = useMemo(
    () => (activeToolId ? lazy(TOOL_LOADERS[activeToolId]) : null),
    [activeToolId, retryNonce],
  );

  const navGroups = useMemo<SelectGroup<string>[]>(
    () =>
      TOOL_CATEGORIES.map((category) => ({
        label: messages.categories[category],
        options: TOOL_REGISTRY.filter((tool) => tool.category === category).map((tool) => ({
          value: tool.id,
          label: messages.tools[tool.id].navLabel,
        })),
      })).filter((group) => group.options.length > 0),
    [messages],
  );

  useEffect(() => {
    const stopPrefsSync = preferencesStore.startSync();
    pwaController.init();
    return () => {
      stopPrefsSync();
      pwaController.dispose();
    };
  }, []);

  async function applyLocaleLoad(action: LocaleLoadAction) {
    const browser = detectBrowserLocale(navigator.languages, navigator.language);
    const plan = planLocaleLoad(action, browser);

    const seq = ++switchSeqRef.current;
    setLoadingLocale(true);

    try {
      const loaded = await loadMessages(plan.targetLocale);
      if (seq !== switchSeqRef.current) {
        return;
      }

      if (plan.persistPreference) {
        saveLocalePreference(plan.persistPreference);
        setPreference(plan.persistPreference);
      }
      setLocale(plan.targetLocale);
      setMessages(loaded);
      setFailedLoad(null);
      setLoadingLocale(false);

      if (plan.updateUrl && routeKindRef.current !== 'not-found') {
        const nextPath = buildToolsPath(plan.targetLocale, activeToolIdRef.current);
        const nextUrl = buildUrlPreservingOtherParams(
          nextPath,
          window.location.search,
          window.location.hash,
        );
        try {
          window.history.replaceState(null, '', nextUrl);
        } catch {
          // Ignore history API restrictions
        }
      }
    } catch {
      if (seq !== switchSeqRef.current) {
        return;
      }
      // Keep current language, URL, and stored preference intact on failure.
      setFailedLoad(action);
      setLoadingLocale(false);
    }
  }

  useEffect(() => {
    function handlePopState() {
      const normalized = normalizePathname(window.location.pathname);
      const parsed = parseToolsPath(normalized);
      const toolChanged = parsed.toolId !== activeToolIdRef.current;

      routeKindRef.current = parsed.kind;
      activeToolIdRef.current = parsed.toolId;
      setRouteKind(parsed.kind);
      setActiveToolId(parsed.toolId);
      setNotFoundPath(normalized);
      if (toolChanged) {
        setRetryNonce(0);
      }

      const currentPref = preferenceRef.current;
      const targetLocale: LocaleId =
        parsed.kind === 'not-found'
          ? (parsed.pathLocale ??
            (currentPref.mode === 'explicit'
              ? currentPref.locale
              : detectBrowserLocale(navigator.languages, navigator.language)))
          : (parsed.pathLocale ?? 'en');

      void applyLocaleLoad({ kind: 'passive', locale: targetLocale });
    }

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!activeToolId) {
      return;
    }
    preferencesStore.recordRecent(activeToolId);
  }, [activeToolId]);

  useEffect(() => {
    const seo = getPageSeo(routeKind, activeToolId, locale, messages);
    syncDocumentMeta({
      locale,
      title: seo.title,
      description: seo.description,
      canonicalUrl: seo.canonicalUrl,
      ogTitle: seo.ogTitle,
      ogDescription: seo.ogDescription,
      twitterTitle: seo.twitterTitle,
      twitterDescription: seo.twitterDescription,
      alternates: seo.alternates,
      robots: seo.robots,
    });
    const existing = document.getElementById(JSON_LD_ID);
    if (!seo.canonicalUrl) {
      existing?.remove();
    } else {
      const script = existing ?? document.createElement('script');
      script.id = JSON_LD_ID;
      script.setAttribute('type', 'application/ld+json');
      script.textContent = serializeStructuredData(getStructuredData(locale, activeToolId, messages));
      if (!existing) document.head.append(script);
    }
  }, [activeToolId, locale, messages, routeKind]);

  function handleLanguageSelect(choice: LanguageChoice) {
    void applyLocaleLoad({ kind: 'manual', choice });
  }

  function handleToggleFavorite(id: ToolId) {
    preferencesStore.toggleFavorite(id);
  }

  function navigateTo(targetToolId: ToolId | null) {
    const targetKind: 'hub' | 'tool' = targetToolId ? 'tool' : 'hub';
    if (routeKind === targetKind && activeToolId === targetToolId) {
      return;
    }

    // Cancel any in-flight language switch so its stale route/locale cannot overwrite this navigation.
    switchSeqRef.current += 1;
    setLoadingLocale(false);
    setFailedLoad(null);

    const nextPath = buildToolsPath(locale, targetToolId);
    try {
      window.history.pushState(null, '', nextPath);
    } catch {
      // Ignore history API restrictions
    }
    routeKindRef.current = targetKind;
    activeToolIdRef.current = targetToolId;
    setRouteKind(targetKind);
    setActiveToolId(targetToolId);
    setRetryNonce(0);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function handleHubLinkClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigateTo(null);
  }

  const fogappsHref = buildCrossSiteUrl(FOGAPPS_ORIGIN, '/', locale, preference);
  const hubHref = buildToolsPath(locale, null);

  return (
    <PixelUiProvider
      dir={localeMeta.dir}
      comboboxToggleLabel={messages.workbenches.common.comboboxToggle}
      comboboxEmptyText={messages.workbenches.common.comboboxEmpty}
    >
      <div
        lang={localeMeta.htmlLang}
        dir={localeMeta.dir}
        className="dot-grid-canvas flex min-h-dvh flex-col overflow-x-clip text-ink"
      >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:border-2 focus:border-ink focus:bg-mint focus:px-3 focus:py-1.5 focus:text-sm focus:font-bold focus:text-ink"
      >
        {messages.nav.skipToContent}
      </a>

      {/* Shared Persistent Header with additive mobile safe-area insets */}
      <header
        data-testid="site-header"
        className="safe-top safe-x w-full border-b-2 border-ink bg-white/95 backdrop-blur-xs"
      >
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-x-3 lg:px-8">
          {/* Start: Brand Breadcrumb */}
          <div
            dir="ltr"
            className="order-1 flex shrink-0 items-center gap-2 lg:order-none lg:col-start-1 lg:row-start-1 lg:justify-self-start"
          >
            <a
              href={fogappsHref}
              lang="en"
              className="inline-flex items-center gap-2 text-ink no-underline hover:opacity-85"
            >
              <PixelFogEmblem className="h-7 w-7 shrink-0 shadow-[2px_2px_0_#111111]" />
              <span className="text-sm font-black tracking-[-0.03em] whitespace-nowrap text-ink sm:text-[15px]">
                fogapps.com
              </span>
            </a>
            <span aria-hidden="true" className="font-mono text-sm font-black text-ink-subtle">
              /
            </span>
            <a
              href={hubHref}
              lang="en"
              onClick={handleHubLinkClick}
              className="border-2 border-ink bg-mint px-2 py-0.5 font-mono text-xs font-black text-ink no-underline shadow-[2px_2px_0_#111111] transition-colors hover:bg-mint-hover"
            >
              tools
            </a>
          </div>

          {/* Compact accessible select remains keyboard-friendly at every viewport size. */}
          <nav
            aria-label={messages.nav.toolNavigation}
            className="order-3 w-full lg:order-none lg:col-start-2 lg:row-start-1 lg:w-52 lg:justify-self-center"
          >
            <label className="sr-only" htmlFor="tool-navigation">
              {messages.nav.chooseTool}
            </label>
            <PixelSelect
              id="tool-navigation"
              dir={localeMeta.dir}
              value={activeToolId ?? HUB_SELECT_VALUE}
              onValueChange={(value) =>
                navigateTo(value === HUB_SELECT_VALUE ? null : (value as ToolId))
              }
              options={[{ value: HUB_SELECT_VALUE, label: messages.nav.allTools }]}
              groups={navGroups}
              ariaLabel={messages.nav.chooseTool}
              contentAlign="center"
              className="h-9 w-full"
            />
          </nav>

          {/* End: PWA Controls + Local Only Badge + Language Switcher */}
          <div className="order-2 ms-auto flex min-w-0 flex-wrap items-center justify-end gap-2 lg:order-none lg:col-start-3 lg:row-start-1 lg:ms-0 lg:justify-self-end">
            <PwaHeaderControls
              messages={messages}
              snapshot={pwaSnapshot}
              onInstall={() => {
                void pwaController.promptInstall();
              }}
              onToggleIosGuide={() => {
                pwaController.setIosGuideOpen(!pwaSnapshot.iosGuideOpen);
              }}
            />

            <div
              title={messages.nav.localOnlyTitle}
              className="hidden h-[30px] shrink-0 items-center gap-1.5 border-2 border-ink bg-mint-soft px-2.5 font-mono text-[11px] font-extrabold text-ink shadow-[2px_2px_0_#111111] xl:inline-flex"
            >
              <PixelShieldIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">{messages.nav.localOnly}</span>
            </div>

            <LanguageSwitcher
              displayLocale={locale}
              preference={preference}
              browserLocale={browserLocale}
              ariaLabel={messages.nav.languageLabel}
              followBrowserTemplate={messages.nav.followBrowser}
              loading={loadingLocale}
              onSelect={handleLanguageSelect}
            />
          </div>
        </div>
      </header>

      {failedLoad && (
        <div className="safe-x w-full">
          <div className="mx-auto w-full max-w-[1160px] px-4 pt-3 sm:px-6 lg:px-8">
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 border-2 border-ink bg-rose-soft px-3.5 py-2 text-xs font-bold text-ink shadow-[3px_3px_0_#111111]"
            >
              <span>{messages.nav.loadError}</span>
              <button
                type="button"
                onClick={() => {
                  void applyLocaleLoad(failedLoad);
                }}
                className="cursor-pointer border-2 border-ink bg-white px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-ink hover:bg-mint-soft"
              >
                {messages.nav.retry}
              </button>
            </div>
          </div>
        </div>
      )}

      <PwaNoticeBanners
        messages={messages}
        snapshot={pwaSnapshot}
        onDismissIosGuide={() => pwaController.setIosGuideOpen(false)}
      />

      {/* Main Content: safe-x sits on outer wrapper so inner px-* stays intact */}
      <main id="main-content" className="safe-x w-full flex-1">
        <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {routeKind === 'hub' && (
            <HubPage
              locale={locale}
              messages={messages}
              favorites={preferences.favorites}
              recents={preferences.recents}
              onToggleFavorite={handleToggleFavorite}
              onNavigate={navigateTo}
            />
          )}
          {routeKind === 'tool' && ActiveView && activeToolId && (
            <ToolLoadErrorBoundary
              key={`${activeToolId}:${retryNonce}`}
              messages={messages}
              isOnline={pwaSnapshot.isOnline}
              onRetry={() => setRetryNonce((n) => n + 1)}
              onNavigateHome={() => navigateTo(null)}
            >
              <Suspense fallback={<p role="status">{messages.nav.loading}</p>}>
                <ActiveView locale={locale} messages={messages} onNavigate={navigateTo} />
                {hasToolGuide(activeToolId) && (
                  <ToolGuide locale={locale} messages={messages} tool={activeToolId} onNavigate={navigateTo} />
                )}
              </Suspense>
            </ToolLoadErrorBoundary>
          )}
          {routeKind === 'not-found' && (
            <NotFoundPage
              locale={locale}
              messages={messages}
              pathname={notFoundPath}
              onNavigateHome={() => navigateTo(null)}
            />
          )}
        </div>
      </main>

      {/* Grounded Footer: safe-bottom sits on outer wrapper so inner py-4 stays intact */}
      <footer className="safe-x safe-bottom w-full border-t-2 border-ink/15">
        <div className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-2 px-4 py-4 font-mono text-xs text-ink-subtle sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span lang="en" dir="ltr" className="font-bold text-ink">
              Wh1isper · tools.fogapps.com
            </span>
            <span aria-hidden="true">/</span>
            <span>{messages.footer.note}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href={fogappsHref}
              lang="en"
              dir="ltr"
              className="text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              fogapps.com
            </a>
            <a
              href={BLOG_URL}
              hrefLang="zh-Hans"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              {messages.footer.blogLink}
            </a>
            <a
              href="https://github.com/Wh1isper/tools.fogapps.com"
              lang="en"
              dir="ltr"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
    </PixelUiProvider>
  );
}
