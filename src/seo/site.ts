import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DebugWorkflow, ToolGuide } from '../components/WorkflowGuides';
import { ALL_MESSAGES } from '../i18n/all-messages';
import {
  SUPPORTED_LOCALES,
  buildCrossSiteUrl,
  buildToolsPath,
  getLocaleMeta,
  interpolate,
  type LocaleId,
} from '../i18n/locale';
import { hasToolGuide, JWT_TASKS } from '../tools/guides';
import { TOOL_REGISTRY, findToolById, type ToolAccent, type ToolId } from '../tools/registry';
import {
  BLOG_URL,
  FOGAPPS_ORIGIN,
  JSON_LD_ID,
  OFFLINE_SHELL_URL,
  SITE_ORIGIN,
  SITEMAP_URL,
  buildCanonicalUrl,
  getAlternateLinks,
  getPageSeo,
  getPublicPaths,
  getPublicRoutes,
  getPublicUrls,
  getStructuredData,
  serializeStructuredData,
  type AlternateLink,
  type PageSeoMeta,
  type PublicRoute,
} from './urls';

export {
  BLOG_URL,
  FOGAPPS_ORIGIN,
  OFFLINE_SHELL_URL,
  SITE_ORIGIN,
  SITEMAP_URL,
  buildCanonicalUrl,
  getAlternateLinks,
  getPageSeo,
  getPublicPaths,
  getPublicRoutes,
  getPublicUrls,
};
export type { AlternateLink, PageSeoMeta, PublicRoute };

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function getAccentBg(accent: ToolAccent): string {
  switch (accent) {
    case 'mint':
      return 'bg-mint';
    case 'sky':
      return 'bg-sky';
    case 'tangerine':
      return 'bg-tangerine';
    case 'lavender':
      return 'bg-lavender';
  }
}

/**
 * Generates a clean Sitemap 0.9 XML document covering all 208 canonical URLs
 * (16 locales x [hub + 12 tools]).
 */
export function generateSitemapXml(): string {
  const entries = getPublicUrls()
    .map((url) => `  <url>\n    <loc>${escapeXml(url)}</loc>\n  </url>`)
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    '</urlset>',
    '',
  ].join('\n');
}

export function generateRobotsTxt(): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITEMAP_URL}`,
    '',
  ].join('\n');
}

function renderStaticShell(
  locale: LocaleId,
  activeToolId: ToolId | null,
  bodyHtml: string,
  includeLocaleLinks: boolean,
): string {
  const msg = ALL_MESSAGES[locale];
  const staticPref = { mode: 'auto' as const };
  const hubPath = buildToolsPath(locale, null);
  const fogappsHref = buildCrossSiteUrl(FOGAPPS_ORIGIN, '/', locale, staticPref, {
    staticHtml: true,
  });

  const navItems = [
    `<a href="${escapeHtml(hubPath)}" class="inline-flex h-8 items-center border-2 border-ink px-3 text-xs font-extrabold no-underline ${
      activeToolId === null ? 'bg-ink text-white' : 'bg-white text-ink'
    }">${escapeHtml(msg.nav.allTools)}</a>`,
    ...TOOL_REGISTRY.map((tool) => {
      const toolPath = buildToolsPath(locale, tool.id);
      const toolCopy = msg.tools[tool.id];
      const active = activeToolId === tool.id;
      return `<a href="${escapeHtml(toolPath)}" class="inline-flex h-8 items-center gap-1.5 border-2 border-ink px-3 font-mono text-xs font-extrabold no-underline ${
        active ? `${getAccentBg(tool.accent)} text-ink` : 'bg-white text-ink'
      }"><span dir="ltr">${escapeHtml(tool.index)}</span><span class="font-sans">${escapeHtml(toolCopy.navLabel)}</span></a>`;
    }),
  ].join('');

  const localeLinksHtml = includeLocaleLinks
    ? `<nav aria-label="${escapeHtml(msg.nav.languageLabel)}" class="flex flex-wrap gap-x-3 gap-y-1 font-sans text-[11px]">${SUPPORTED_LOCALES.map(
        (entry) => {
          const href = buildToolsPath(entry.id, activeToolId);
          return `<a href="${escapeHtml(href)}" lang="${escapeHtml(entry.htmlLang)}" dir="${entry.dir}" class="text-ink-muted underline-offset-4 hover:text-ink hover:underline">${escapeHtml(entry.nativeName)}</a>`;
        },
      ).join(' ')}</nav>`
    : '';

  return `<div class="dot-grid-canvas flex min-h-screen flex-col text-ink">
  <header class="w-full border-b-2 border-ink bg-white">
    <div class="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
      <div dir="ltr" class="flex items-center gap-2">
        <a href="${escapeHtml(fogappsHref)}" lang="en" class="text-sm font-black text-ink no-underline">fogapps.com</a>
        <span aria-hidden="true" class="font-mono text-sm font-black text-ink-subtle">/</span>
        <a href="${escapeHtml(hubPath)}" lang="en" class="border-2 border-ink bg-mint px-2 py-0.5 font-mono text-xs font-black text-ink no-underline">tools</a>
      </div>
      <nav aria-label="${escapeHtml(msg.nav.toolNavigation)}"><details><summary class="cursor-pointer border-2 border-ink bg-white px-3 py-1 text-sm font-bold">${escapeHtml(msg.nav.allTools)}</summary><div class="mt-2 flex max-w-lg flex-wrap gap-1.5">${navItems}</div></details></nav>
      <div class="hidden h-[30px] items-center border-2 border-ink bg-mint-soft px-2.5 font-mono text-[11px] font-extrabold text-ink md:inline-flex">${escapeHtml(msg.nav.localOnly)}</div>
    </div>
  </header>
  <main id="main-content" class="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
    ${bodyHtml}
  </main>
  <footer class="w-full border-t-2 border-ink/15 py-4">
    <div class="mx-auto flex max-w-[1160px] flex-col gap-3 px-4 font-mono text-xs text-ink-subtle sm:px-6 lg:px-8">
      <div class="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <div><span lang="en" dir="ltr" class="font-bold text-ink">Wh1isper · tools.fogapps.com</span> / ${escapeHtml(msg.footer.note)}</div>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a href="${escapeHtml(fogappsHref)}" lang="en" dir="ltr" class="text-ink-muted underline-offset-4 hover:text-ink hover:underline">fogapps.com</a>
          <a href="${escapeHtml(BLOG_URL)}" hreflang="zh-Hans" target="_blank" rel="noopener noreferrer" class="text-ink-muted underline-offset-4 hover:text-ink hover:underline">${escapeHtml(msg.footer.blogLink)}</a>
          <a href="https://github.com/Wh1isper/tools.fogapps.com" lang="en" dir="ltr" target="_blank" rel="noopener noreferrer" class="text-ink-muted underline-offset-4 hover:text-ink hover:underline">GitHub</a>
        </div>
      </div>
      ${localeLinksHtml}
    </div>
  </footer>
</div>`;
}

/**
 * Generates genuine localized pre-JS HTML inside #root for any canonical route
 * (16 locales x [hub + 12 tools]) using the exact same ShellMessages dictionary as React.
 */
export function renderStaticFallbackHtml(locale: LocaleId, toolId: ToolId | null): string {
  const msg = ALL_MESSAGES[locale];

  if (toolId === null) {
    const cards = TOOL_REGISTRY.map((tool) => {
      const toolCopy = msg.tools[tool.id];
      const href = buildToolsPath(locale, tool.id);
      const openLabel = interpolate(msg.hub.openTool, { tool: toolCopy.title });
      return `<article class="neo-bento-card flex flex-col bg-white">
        <div class="flex h-10 items-center justify-between border-b-2 border-ink px-4 ${getAccentBg(
          tool.accent,
        )}">
          <span lang="en" dir="ltr" class="border-[1.5px] border-ink bg-white px-1.5 py-0.5 font-mono text-[10.5px] font-extrabold text-ink">${escapeHtml(
            tool.rfcBadge,
          )}</span>
          <span dir="ltr" class="font-mono text-xs font-black text-ink">${escapeHtml(tool.index)}</span>
        </div>
        <div class="flex flex-1 flex-col p-6">
          <h2 class="text-lg font-black text-ink"><a href="${escapeHtml(href)}" class="text-ink no-underline">${escapeHtml(
            toolCopy.title,
          )}</a></h2>
          <p class="mt-2.5 text-sm leading-relaxed text-ink-muted">${escapeHtml(
            toolCopy.shortDescription,
          )}</p>
          <p class="mt-4 font-mono text-xs font-bold text-ink-subtle"><a href="${escapeHtml(
            href,
          )}" class="text-ink">${escapeHtml(openLabel)}</a></p>
        </div>
      </article>`;
    }).join('\n');

    return renderStaticShell(
      locale,
      null,
      `<div class="flex flex-col gap-6">
        <section class="neo-hero-card bg-white p-6 sm:p-8">
          <h1 class="text-3xl font-black tracking-tight text-ink">${escapeHtml(msg.hub.headline)}</h1>
          <p class="mt-3.5 max-w-2xl text-[15px] leading-relaxed text-ink-muted">${escapeHtml(
            msg.hub.description,
          )}</p>
        </section>
        ${renderToStaticMarkup(createElement(DebugWorkflow, { locale, messages: msg }))}
        <section aria-label="${escapeHtml(msg.hub.availableTools)}" class="grid grid-cols-1 gap-5 md:grid-cols-2">${cards}</section>
      </div>`,
      true,
    );
  }

  const tool = findToolById(toolId)!;
  const toolCopy = msg.tools[toolId];
  const hubPath = buildToolsPath(locale, null);
  const guideHtml = hasToolGuide(toolId)
    ? renderToStaticMarkup(createElement(ToolGuide, { locale, messages: msg, tool: toolId }))
    : '';
  const otherTools = guideHtml ? [] : TOOL_REGISTRY.filter((other) => other.id !== toolId);
  const listHtml = toolCopy.capabilities
    .map((item) => `<li class="text-sm leading-relaxed text-ink-muted">${escapeHtml(item)}</li>`)
    .join('\n');
  const relatedHtml = otherTools
    .map((other) => {
      const otherHref = buildToolsPath(locale, other.id);
      return `<a href="${escapeHtml(otherHref)}" class="neo-btn-sm inline-flex h-9 items-center bg-white px-3 text-xs font-extrabold text-ink no-underline">${escapeHtml(
        msg.tools[other.id].title,
      )}</a>`;
    })
    .join('');

  const runtimeNote =
    toolId === 'jwt' ? msg.hub.staticJwtRuntimeNote : msg.hub.staticRuntimeNote;

  return renderStaticShell(
    locale,
    toolId,
    `<article class="neo-panel bg-white p-6 sm:p-8">
      <div dir="ltr" class="flex flex-wrap items-center gap-2.5">
        <span class="border-2 border-ink ${getAccentBg(
          tool.accent,
        )} px-2 py-0.5 font-mono text-xs font-black text-ink">${escapeHtml(tool.index)}</span>
        <span lang="en" class="border-2 border-ink bg-mist-panel px-2 py-0.5 font-mono text-xs font-extrabold text-ink">${escapeHtml(
          tool.rfcBadge,
        )}</span>
      </div>
      <h1 class="mt-4 text-2xl font-black tracking-tight text-ink sm:text-3xl">${escapeHtml(
        toolCopy.title,
      )}</h1>
      <p class="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-muted">${escapeHtml(
        toolCopy.shortDescription,
      )}</p>
      ${toolId === 'jwt' ? `<ul class="mt-4 flex flex-wrap gap-2 text-xs font-extrabold">${JWT_TASKS.map(
        (task) => `<li id="jwt-${task}" class="border-2 border-ink bg-mist-panel px-2 py-1">${escapeHtml(msg.workbenches.jwt.tabs[task])}</li>`,
      ).join('')}</ul>` : ''}
      <ul class="mt-5 list-disc space-y-2 ps-5">${listHtml}</ul>
      <p class="mt-5 font-mono text-xs text-ink-subtle">${escapeHtml(runtimeNote)}</p>
      <div class="mt-6 flex flex-wrap items-center gap-2.5 border-t-2 border-ink/15 pt-4">
        <a href="${escapeHtml(hubPath)}" class="neo-btn-sm inline-flex h-9 items-center bg-mint px-3 text-xs font-extrabold text-ink no-underline">${escapeHtml(
          msg.nav.allTools,
        )}</a>
        ${relatedHtml}
      </div>
    </article>
    ${guideHtml}`,
    true,
  );
}

export interface RenderRouteOptions {
  buildVersion?: string;
  preloadChunk?: string;
}

/**
 * Rewrites built Vite HTML template for a specific canonical (locale, toolId) route with
 * exact <html lang dir>, self-canonical, 17 reciprocal hreflang alternates, localized
 * title/description/OG/Twitter, fogapps-build, optional locale chunk preload, and
 * localized pre-JS #root markup.
 */
export function renderRouteHtml(
  templateHtml: string,
  locale: LocaleId,
  toolId: ToolId | null,
  options?: RenderRouteOptions,
): string {
  const meta = getLocaleMeta(locale);
  const msg = ALL_MESSAGES[locale];
  const seo = getPageSeo(toolId ? 'tool' : 'hub', toolId, locale, msg);
  const alternatesHtml = seo.alternates
    .map(
      (alt) =>
        `    <link rel="alternate" hreflang="${escapeHtml(alt.hreflang)}" href="${escapeHtml(alt.href)}" />`,
    )
    .join('\n');

  let html = templateHtml;

  html = html.replace(
    /<html\b[^>]*>/,
    `<html lang="${escapeHtml(meta.htmlLang)}" dir="${meta.dir}">`,
  );

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`);

  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
  );

  if (options?.buildVersion) {
    html = html.replace(
      /<meta\s+name="author"[\s\S]*?\/>/,
      (match) =>
        `${match}\n    <meta name="fogapps-build" content="${escapeHtml(options.buildVersion!)}" />`,
    );
  }

  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${escapeHtml(seo.canonicalUrl!)}" />\n${alternatesHtml}`,
  );

  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${escapeHtml(seo.canonicalUrl!)}" />`,
  );

  html = html.replace(
    /<meta\s+property="og:locale"[\s\S]*?\/>/,
    `<meta property="og:locale" content="${escapeHtml(meta.ogLocale)}" />`,
  );

  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeHtml(seo.ogTitle)}" />`,
  );

  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(seo.ogDescription)}" />`,
  );

  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapeHtml(seo.twitterTitle)}" />`,
  );

  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeHtml(seo.twitterDescription)}" />`,
  );

  if (options?.preloadChunk) {
    html = html.replace(
      '</head>',
      `    <link rel="modulepreload" crossorigin href="${escapeHtml(options.preloadChunk)}" />\n  </head>`,
    );
  }

  const jsonLd = serializeStructuredData(getStructuredData(locale, toolId, msg));
  html = html.replace('</head>', () =>
    `    <script id="${JSON_LD_ID}" type="application/ld+json">${jsonLd}</script>\n  </head>`,
  );
  const fallbackMarkup = renderStaticFallbackHtml(locale, toolId);
  html = html.replace('<div id="root"></div>', () => `<div id="root">${fallbackMarkup}</div>`);

  return html;
}

/**
 * Generates dist/404.html from the built Vite app shell with static noindex,
 * no canonical/hreflang, pixel fallback markup, and full JS hydration so unknown
 * paths (including `/<locale>/missing`) localize on mount without ever rendering
 * as the homepage.
 */
export function renderNotFoundHtml(templateHtml: string, buildVersion?: string): string {
  const msg = ALL_MESSAGES.en;
  const seo = getPageSeo('not-found', null, 'en', msg);
  let html = templateHtml;

  html = html.replace(/<html\b[^>]*>/, '<html lang="en" dir="ltr">');
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
  );
  html = html.replace(/\s*<link\s+rel="canonical"[\s\S]*?\/>/, '');
  html = html.replace(/\s*<meta\s+property="og:url"[\s\S]*?\/>/, '');

  const extraMeta: string[] = [];
  if (buildVersion) {
    extraMeta.push(`<meta name="fogapps-build" content="${escapeHtml(buildVersion)}" />`);
  }
  extraMeta.push('<meta name="robots" content="noindex" />');
  html = html.replace(
    /<meta\s+name="author"[\s\S]*?\/>/,
    (match) => `${match}\n    ${extraMeta.join('\n    ')}`,
  );

  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeHtml(seo.ogTitle)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(seo.ogDescription)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapeHtml(seo.twitterTitle)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeHtml(seo.twitterDescription)}" />`,
  );

  const fallback = renderStaticShell(
    'en',
    null,
    `<section class="neo-hero-card mx-auto my-8 max-w-xl bg-white">
      <div dir="ltr" class="flex items-center justify-between border-b-2 border-ink bg-tangerine px-5 py-2.5">
        <span class="font-mono text-xs font-black text-ink">STATUS 404</span>
        <span class="font-mono text-xs font-bold text-ink">tools.fogapps.com</span>
      </div>
      <div class="p-6 sm:p-8">
        <h1 class="text-2xl font-black text-ink">${escapeHtml(msg.notFound.title)}</h1>
        <p class="mt-3 text-sm leading-relaxed text-ink-muted">${escapeHtml(
          msg.notFound.description,
        )}</p>
        <div class="mt-6 flex flex-wrap gap-2.5">
          <a href="/" class="neo-btn inline-flex h-10 items-center bg-mint px-4 text-xs font-extrabold text-ink no-underline">${escapeHtml(
            msg.notFound.backButton,
          )}</a>
        </div>
      </div>
    </section>`,
    false,
  );

  html = html.replace('<div id="root"></div>', `<div id="root">${fallback}</div>`);
  return html;
}

/**
 * Generates dist/offline-shell.html: a single version-stamped neutral HTML shell
 * cached by the Service Worker for all 208 canonical routes. Contains no English
 * homepage copy so installed users cold-starting localized deep links offline
 * never flash wrong-language content before JS mounts.
 */
export function renderOfflineShellHtml(templateHtml: string, buildVersion?: string): string {
  let html = templateHtml;

  html = html.replace(/<html\b[^>]*>/, '<html lang="en" dir="ltr">');
  html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>tools.fogapps.com</title>');
  html = html.replace(/\s*<link\s+rel="canonical"[\s\S]*?\/>/, '');
  html = html.replace(/\s*<meta\s+property="og:url"[\s\S]*?\/>/, '');

  const extraMeta: string[] = [];
  if (buildVersion) {
    extraMeta.push(`<meta name="fogapps-build" content="${escapeHtml(buildVersion)}" />`);
  }
  extraMeta.push('<meta name="robots" content="noindex" />');
  html = html.replace(
    /<meta\s+name="author"[\s\S]*?\/>/,
    (match) => `${match}\n    ${extraMeta.join('\n    ')}`,
  );

  const rtlInitScript =
    '<script>(function(){var p=location.pathname;if(p==="/ar"||p.startsWith("/ar/")){document.documentElement.lang="ar";document.documentElement.dir="rtl";}})();</script>';
  html = html.replace('</head>', `    ${rtlInitScript}\n  </head>`);
  html = html.replace(
    '<div id="root"></div>',
    '<div id="root"><div class="dot-grid-canvas min-h-dvh"></div></div>',
  );

  return html;
}
