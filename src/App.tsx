import {
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from 'react';
import { HubPage } from './components/HubPage';
import { PixelFogEmblem, PixelShieldIcon } from './components/Icons';
import { NotFoundPage } from './components/NotFoundPage';
import { PwaHeaderControls, PwaNoticeBanners } from './components/PwaBar';
import { StableText } from './components/StableText';
import { ToolLoadErrorBoundary } from './components/ToolLoadErrorBoundary';
import { SITE_COPY } from './i18n/copy';
import {
  parseLocale,
  persistLocale,
  resolveInitialLocale,
  syncDocumentMeta,
  type Locale,
} from './i18n/locale';
import { createPreferencesStore } from './lib/preferences';
import { createBrowserPwaController } from './pwa/controller';
import { getPageSeo, normalizeRoutePath } from './seo/site';
import { CATEGORY_LABELS, TOOL_REGISTRY, findToolByPath, type ToolId } from './tools/registry';
import { TOOL_LOADERS } from './tools/views';

const preferencesStore = createPreferencesStore();

const pwaController = createBrowserPwaController({
  readOfflineOptIn: () => preferencesStore.getSnapshot().offlineOptIn,
  persistOfflineOptIn: () => {
    preferencesStore.setOfflineOptIn(true);
  },
});

export default function App() {
  const [locale, setLocale] = useState<Locale>(resolveInitialLocale);
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizeRoutePath(window.location.pathname) : '/',
  );
  const [retryNonce, setRetryNonce] = useState(0);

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

  const copy = SITE_COPY[locale];
  const activeTool = findToolByPath(pathname);
  const activeToolId = activeTool?.id ?? null;
  const ActiveView = useMemo(
    () => (activeToolId ? lazy(TOOL_LOADERS[activeToolId]) : null),
    [activeToolId, retryNonce],
  );

  useEffect(() => {
    const stopPrefsSync = preferencesStore.startSync();
    pwaController.init();
    return () => {
      stopPrefsSync();
      pwaController.dispose();
    };
  }, []);

  useEffect(() => {
    function handlePopState() {
      setPathname(normalizeRoutePath(window.location.pathname));
      setRetryNonce(0);
      const queryLang = parseLocale(new URLSearchParams(window.location.search).get('lang'));
      if (queryLang) {
        setLocale(queryLang);
      }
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
    const seo = getPageSeo(pathname, locale);
    syncDocumentMeta({
      htmlLang: copy.htmlLang,
      title: seo.title,
      description: seo.description,
      canonicalUrl: seo.canonicalUrl,
      ogTitle: seo.ogTitle,
      ogDescription: seo.ogDescription,
      twitterTitle: seo.twitterTitle,
      twitterDescription: seo.twitterDescription,
      robots: seo.robots,
    });
  }, [copy.htmlLang, locale, pathname]);

  function handleLocaleChange(nextLocale: Locale) {
    if (nextLocale === locale) return;
    setLocale(nextLocale);
    persistLocale(nextLocale);
  }

  function handleToggleFavorite(id: ToolId) {
    preferencesStore.toggleFavorite(id);
  }

  function navigate(targetPath: string) {
    const normalized = normalizeRoutePath(targetPath);
    if (normalized === pathname) return;
    const url = new URL(window.location.href);
    url.pathname = normalized;
    window.history.pushState(null, '', url.toString());
    setPathname(normalized);
    setRetryNonce(0);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function handleSpaLinkClick(e: MouseEvent<HTMLAnchorElement>, path: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigate(path);
  }

  return (
    <div className="dot-grid-canvas flex min-h-dvh flex-col overflow-x-clip text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border-2 focus:border-ink focus:bg-mint focus:px-3 focus:py-1.5 focus:text-sm focus:font-bold focus:text-ink"
      >
        {copy.nav.skipToContent}
      </a>

      {/* Shared Persistent Header with additive mobile safe-area insets */}
      <header
        data-testid="site-header"
        className="safe-top safe-x w-full border-b-2 border-ink bg-white/95 backdrop-blur-xs"
      >
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6 lg:px-8">
          {/* Left: Brand Breadcrumb */}
          <div className="flex min-w-0 items-center gap-2">
            <a
              href="https://fogapps.com"
              lang="en"
              className="inline-flex items-center gap-2 text-ink no-underline hover:opacity-85"
            >
              <PixelFogEmblem className="h-7 w-7 shrink-0 shadow-[2px_2px_0_#111111]" />
              <span className="text-sm font-black tracking-[-0.03em] text-ink sm:text-[15px]">
                fogapps.com
              </span>
            </a>
            <span aria-hidden="true" className="font-mono text-sm font-black text-ink-subtle">
              /
            </span>
            <a
              href="/"
              lang="en"
              onClick={(e) => handleSpaLinkClick(e, '/')}
              className="border-2 border-ink bg-mint px-2 py-0.5 font-mono text-xs font-black text-ink no-underline shadow-[2px_2px_0_#111111] transition-colors hover:bg-mint-hover"
            >
              tools
            </a>
          </div>

          {/* Compact native select remains keyboard-accessible at every viewport size. */}
          <nav
            aria-label={locale === 'zh' ? '工具导航' : 'Tool navigation'}
            className="order-3 w-full sm:order-2 sm:w-auto"
          >
            <label className="sr-only" htmlFor="tool-navigation">
              {locale === 'zh' ? '选择工具' : 'Choose a tool'}
            </label>
            <select
              id="tool-navigation"
              value={activeTool?.path ?? '/'}
              onChange={(e) => navigate(e.target.value)}
              className="neo-input h-9 w-full max-w-full px-2 text-sm font-bold sm:w-52"
            >
              <option value="/">{locale === 'zh' ? '全部工具' : 'All tools'}</option>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
                const tools = TOOL_REGISTRY.filter((tool) => tool.category === key);
                return tools.length ? (
                  <optgroup key={key} label={label[locale]}>
                    {tools.map((tool) => (
                      <option key={tool.id} value={tool.path}>
                        {tool.navLabel[locale]}
                      </option>
                    ))}
                  </optgroup>
                ) : null;
              })}
            </select>
          </nav>

          {/* Right: PWA Controls + Local Only Badge + Language Switch */}
          <div className="order-2 flex flex-wrap items-center justify-end gap-2 sm:order-3">
            <PwaHeaderControls
              locale={locale}
              snapshot={pwaSnapshot}
              onInstall={() => {
                void pwaController.promptInstall();
              }}
              onToggleIosGuide={() => {
                pwaController.setIosGuideOpen(!pwaSnapshot.iosGuideOpen);
              }}
              onPrepareOffline={() => {
                void pwaController.prepareOffline();
              }}
            />

            <div
              title={copy.nav.localOnlyTitle}
              className="hidden h-[30px] items-center gap-1.5 border-2 border-ink bg-mint-soft px-2.5 font-mono text-[11px] font-extrabold text-ink shadow-[2px_2px_0_#111111] lg:inline-flex"
            >
              <PixelShieldIcon className="h-3.5 w-3.5 shrink-0" />
              <StableText
                locale={locale}
                className="inline-grid place-items-center whitespace-nowrap"
                en={SITE_COPY.en.nav.localOnly}
                zh={SITE_COPY.zh.nav.localOnly}
              />
            </div>

            <div
              role="group"
              aria-label={copy.nav.languageGroupLabel}
              className="inline-flex h-[30px] border-2 border-ink bg-white text-xs font-bold shadow-[2px_2px_0_#111111]"
            >
              <button
                type="button"
                lang="en"
                data-testid="lang-en"
                onClick={() => handleLocaleChange('en')}
                aria-pressed={locale === 'en'}
                className={`flex w-[40px] cursor-pointer items-center justify-center transition-colors ${
                  locale === 'en' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/45'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                lang="zh-CN"
                data-testid="lang-zh"
                onClick={() => handleLocaleChange('zh')}
                aria-pressed={locale === 'zh'}
                className={`flex w-[40px] cursor-pointer items-center justify-center border-l-2 border-ink transition-colors ${
                  locale === 'zh' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/45'
                }`}
              >
                中文
              </button>
            </div>
          </div>
        </div>
      </header>

      <PwaNoticeBanners
        locale={locale}
        snapshot={pwaSnapshot}
        onDismissIosGuide={() => pwaController.setIosGuideOpen(false)}
        onRetryOffline={() => {
          void pwaController.prepareOffline();
        }}
      />

      {/* Main Content: safe-x sits on outer wrapper so inner px-* stays intact */}
      <main id="main-content" className="safe-x w-full flex-1">
        <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {pathname === '/' && (
            <HubPage
              locale={locale}
              favorites={preferences.favorites}
              recents={preferences.recents}
              onToggleFavorite={handleToggleFavorite}
              onNavigate={navigate}
            />
          )}
          {ActiveView && (
            <ToolLoadErrorBoundary
              key={`${pathname}:${retryNonce}`}
              locale={locale}
              isOnline={pwaSnapshot.isOnline}
              onRetry={() => setRetryNonce((n) => n + 1)}
              onNavigateHome={() => navigate('/')}
            >
              <Suspense
                fallback={<p role="status">{locale === 'zh' ? '加载中…' : 'Loading…'}</p>}
              >
                <ActiveView locale={locale} />
              </Suspense>
            </ToolLoadErrorBoundary>
          )}
          {pathname !== '/' && !activeTool && (
            <NotFoundPage locale={locale} pathname={pathname} onNavigate={navigate} />
          )}
        </div>
      </main>

      {/* Grounded Footer: safe-bottom sits on outer wrapper so inner py-4 stays intact */}
      <footer className="safe-x safe-bottom w-full border-t-2 border-ink/15">
        <div className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-2 px-4 py-4 font-mono text-xs text-ink-subtle sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span lang="en" className="font-bold text-ink">
              Wh1isper · tools.fogapps.com
            </span>
            <span aria-hidden="true">/</span>
            <StableText
              locale={locale}
              className="inline-grid items-center whitespace-nowrap"
              en={SITE_COPY.en.footer.note}
              zh={SITE_COPY.zh.footer.note}
            />
          </div>

          <div lang="en" className="flex items-center gap-4">
            <a
              href="https://fogapps.com"
              className="text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              fogapps.com
            </a>
            <a
              href="https://github.com/Wh1isper/tools.fogapps.com"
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
  );
}
