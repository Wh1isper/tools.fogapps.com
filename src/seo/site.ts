import { SITE_COPY } from '../i18n/copy';
import type { Locale } from '../i18n/locale';
import { TOOL_REGISTRY, findToolByPath } from '../tools/registry';

export const SITE_ORIGIN = 'https://tools.fogapps.com';
export const SITEMAP_URL = `${SITE_ORIGIN}/sitemap.xml`;

export interface PageSeoMeta {
  pathname: string;
  canonicalUrl: string | null;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  twitterTitle: string;
  twitterDescription: string;
  robots: string | null;
}

export function normalizeRoutePath(raw: string): string {
  if (!raw || raw === '/') {
    return '/';
  }
  return raw.replace(/\/+$/, '') || '/';
}

/**
 * Returns the canonical public URLs derived directly from the homepage and TOOL_REGISTRY.
 */
export function getPublicPaths(): readonly string[] {
  return ['/', ...TOOL_REGISTRY.map((tool) => normalizeRoutePath(tool.path))];
}

export function getPublicUrls(): readonly string[] {
  return getPublicPaths().map((path) =>
    path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${path}`,
  );
}

export function getPageSeo(pathname: string, locale: Locale = 'en'): PageSeoMeta {
  const normalized = normalizeRoutePath(pathname);
  const copy = SITE_COPY[locale];

  if (normalized === '/') {
    return {
      pathname: '/',
      canonicalUrl: `${SITE_ORIGIN}/`,
      title: copy.siteTitle,
      description: copy.siteDescription,
      ogTitle: copy.siteTitle,
      ogDescription: copy.siteDescription,
      twitterTitle: copy.siteTitle,
      twitterDescription: copy.siteDescription,
      robots: null,
    };
  }

  const tool = findToolByPath(normalized);
  if (tool) {
    const canonicalUrl = `${SITE_ORIGIN}${tool.path}`;
    const title = tool.metaTitle[locale];
    const description = tool.metaDescription[locale];
    return {
      pathname: tool.path,
      canonicalUrl,
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      twitterTitle: title,
      twitterDescription: description,
      robots: null,
    };
  }

  const notFoundTitle =
    locale === 'zh'
      ? '404 — 未找到工具 | tools.fogapps.com'
      : '404 — Tool Not Found | tools.fogapps.com';

  return {
    pathname: normalized,
    canonicalUrl: null,
    title: notFoundTitle,
    description: copy.notFound.description,
    ogTitle: notFoundTitle,
    ogDescription: copy.notFound.description,
    twitterTitle: notFoundTitle,
    twitterDescription: copy.notFound.description,
    robots: 'noindex',
  };
}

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

/**
 * Generates a clean Sitemap 0.9 XML document from the declarative tool registry plus /.
 * Omits unsupported <priority>/<changefreq> and synthetic <lastmod> values.
 */
export function generateSitemapXml(): string {
  const urls = getPublicUrls();
  const entries = urls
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

const TOOL_STATIC_CAPABILITIES: Record<string, readonly string[]> = {
  base64: [
    'RFC 4648 Standard (+ / =) and Base64URL (- _) encoding and decoding',
    'Bidirectional UTF-8 text and Hex bytes conversion with optional 64-char PEM or 76-char MIME line wrap',
    'Forgiving auto-padding decode plus strict RFC 4648 canonical trailing-bit validation',
    'Local file to Base64 / Data URL encoding with image thumbnail preview and Data URL / magic-byte MIME detection',
  ],
  jwt: [
    'Inspect and verify compact JWS tokens (HS256/384/512, RS256/384/512, PS256/384/512, ES256/384/512, EdDSA) with PEM, X.509, JWK, or JWKS keys',
    'Annotated RFC 7519 registered claims and OIDC claim table with independent signature and claim assertions',
    'Sign and build compact JWS tokens with browser Web Crypto key generation and one-click verification handoff',
    'Encrypt and decrypt compact JWE tokens (dir, A*KW, A*GCMKW, RSA-OAEP*, ECDH-ES P-256/X25519, PBES2) with nested JWS detection',
    'Key & JWK Studio for browser Web Crypto key generation, PEM/JWK conversion, and RFC 7638 SHA-256 JWK Thumbprints',
  ],
};

function renderStaticShell(pathname: string, bodyHtml: string): string {
  const navItems = [
    `<a href="/" class="inline-flex h-8 items-center border-2 border-ink px-3 text-xs font-extrabold no-underline ${
      pathname === '/' ? 'bg-ink text-white' : 'bg-white text-ink'
    }">All Tools</a>`,
    ...TOOL_REGISTRY.map((tool) => {
      const active = pathname === tool.path;
      const activeBg = tool.accent === 'mint' ? 'bg-mint text-ink' : 'bg-sky text-ink';
      return `<a href="${escapeHtml(tool.path)}" class="inline-flex h-8 items-center gap-1.5 border-2 border-ink px-3 font-mono text-xs font-extrabold no-underline ${
        active ? activeBg : 'bg-white text-ink'
      }"><span>${escapeHtml(tool.index)}</span><span>${escapeHtml(tool.navLabel.en)}</span></a>`;
    }),
  ].join('');

  return `<div class="dot-grid-canvas flex min-h-screen flex-col text-ink">
  <header class="w-full border-b-2 border-ink bg-white">
    <div class="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
      <div class="flex items-center gap-2">
        <a href="https://fogapps.com" class="text-sm font-black text-ink no-underline">fogapps.com</a>
        <span aria-hidden="true" class="font-mono text-sm font-black text-ink-subtle">/</span>
        <a href="/" class="border-2 border-ink bg-mint px-2 py-0.5 font-mono text-xs font-black text-ink no-underline">tools</a>
      </div>
      <nav aria-label="Tool navigation"><details><summary class="cursor-pointer border-2 border-ink bg-white px-3 py-1 text-sm font-bold">All tools</summary><div class="mt-2 flex max-w-lg flex-wrap gap-1.5">${navItems}</div></details></nav>
      <div class="hidden h-[30px] items-center border-2 border-ink bg-mint-soft px-2.5 font-mono text-[11px] font-extrabold text-ink md:inline-flex">Local Only</div>
    </div>
  </header>
  <main id="main-content" class="mx-auto w-full max-w-[1160px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
    ${bodyHtml}
  </main>
  <footer class="w-full border-t-2 border-ink/15 py-4">
    <div class="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-2 px-4 font-mono text-xs text-ink-subtle sm:flex-row sm:items-center sm:px-6 lg:px-8">
      <div><span class="font-bold text-ink">Wh1isper · tools.fogapps.com</span> / ${escapeHtml(SITE_COPY.en.footer.note)}</div>
      <div class="flex items-center gap-4">
        <a href="https://fogapps.com" class="text-ink-muted">fogapps.com</a>
        <a href="https://github.com/Wh1isper/tools.fogapps.com" class="text-ink-muted">GitHub</a>
      </div>
    </div>
  </footer>
</div>`;
}

/**
 * Generates meaningful, page-specific initial HTML inside #root before JS runs,
 * with real crawlable internal links and accurate copy for every route.
 */
export function renderStaticFallbackHtml(pathname: string): string {
  const normalized = normalizeRoutePath(pathname);

  if (normalized === '/') {
    const cards = TOOL_REGISTRY.map(
      (tool) => `<article class="neo-bento-card flex flex-col bg-white">
        <div class="flex h-10 items-center justify-between border-b-2 border-ink px-4 ${
          `bg-${tool.accent}`
        }">
          <span class="border-[1.5px] border-ink bg-white px-1.5 py-0.5 font-mono text-[10.5px] font-extrabold text-ink">${escapeHtml(
            tool.rfcBadge,
          )}</span>
          <span class="font-mono text-xs font-black text-ink">${escapeHtml(tool.index)}</span>
        </div>
        <div class="flex flex-1 flex-col p-6">
          <h2 class="text-lg font-black text-ink"><a href="${escapeHtml(tool.path)}" class="text-ink no-underline">${escapeHtml(
            tool.title.en,
          )}</a></h2>
          <p class="mt-2.5 text-sm leading-relaxed text-ink-muted">${escapeHtml(
            tool.shortDescription.en,
          )}</p>
          <p class="mt-4 font-mono text-xs font-bold text-ink-subtle"><a href="${escapeHtml(
            tool.path,
          )}" class="text-ink">Open ${escapeHtml(tool.title.en)} (${escapeHtml(tool.path)})</a></p>
        </div>
      </article>`,
    ).join('\n');

    return renderStaticShell(
      '/',
      `<div class="flex flex-col gap-6">
        <section class="neo-hero-card bg-white p-6 sm:p-8">
          <h1 class="text-3xl font-black tracking-tight text-ink">${escapeHtml(SITE_COPY.en.hub.headline)}</h1>
          <p class="mt-3.5 max-w-2xl text-[15px] leading-relaxed text-ink-muted">${escapeHtml(
            SITE_COPY.en.hub.description,
          )}</p>
        </section>
        <section aria-label="Available tools" class="grid grid-cols-1 gap-5 md:grid-cols-2">${cards}</section>
      </div>`,
    );
  }

  const tool = findToolByPath(normalized);
  if (tool) {
    const capabilities = TOOL_STATIC_CAPABILITIES[tool.id] ?? tool.highlights.en;
    const otherTools = TOOL_REGISTRY.filter((other) => other.id !== tool.id);
    const listHtml = capabilities
      .map((item) => `<li class="text-sm leading-relaxed text-ink-muted">${escapeHtml(item)}</li>`)
      .join('\n');
    const relatedHtml = otherTools
      .map(
        (other) =>
          `<a href="${escapeHtml(other.path)}" class="neo-btn-sm inline-flex h-9 items-center bg-white px-3 text-xs font-extrabold text-ink no-underline">${escapeHtml(
            other.title.en,
          )}</a>`,
      )
      .join('');

    return renderStaticShell(
      tool.path,
      `<article class="neo-panel bg-white p-6 sm:p-8">
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="border-2 border-ink ${
            `bg-${tool.accent}`
          } px-2 py-0.5 font-mono text-xs font-black text-ink">${escapeHtml(tool.index)}</span>
          <span class="border-2 border-ink bg-mist-panel px-2 py-0.5 font-mono text-xs font-extrabold text-ink">${escapeHtml(
            tool.rfcBadge,
          )}</span>
        </div>
        <h1 class="mt-4 text-2xl font-black tracking-tight text-ink sm:text-3xl">${escapeHtml(
          tool.title.en,
        )}</h1>
        <p class="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-muted">${escapeHtml(
          tool.shortDescription.en,
        )}</p>
        <ul class="mt-5 list-disc space-y-2 pl-5">${listHtml}</ul>
        <p class="mt-5 font-mono text-xs text-ink-subtle">Runs 100% locally in your browser via native Web APIs and Web Crypto. Enable JavaScript to use the interactive workbench.</p>
        <div class="mt-6 flex flex-wrap items-center gap-2.5 border-t-2 border-ink/15 pt-4">
          <a href="/" class="neo-btn-sm inline-flex h-9 items-center bg-mint px-3 text-xs font-extrabold text-ink no-underline">All Tools</a>
          ${relatedHtml}
        </div>
      </article>`,
    );
  }

  return renderStaticShell(
    '/404',
    `<section class="neo-hero-card mx-auto my-8 max-w-xl bg-white">
      <div class="flex items-center justify-between border-b-2 border-ink bg-tangerine px-5 py-2.5">
        <span class="font-mono text-xs font-black text-ink">STATUS 404</span>
        <span class="font-mono text-xs font-bold text-ink">tools.fogapps.com</span>
      </div>
      <div class="p-6 sm:p-8">
        <h1 class="text-2xl font-black text-ink">Tool not found</h1>
        <p class="mt-3 text-sm leading-relaxed text-ink-muted">${escapeHtml(
          SITE_COPY.en.notFound.description,
        )}</p>
        <div class="mt-6 flex flex-wrap gap-2.5">
          <a href="/" class="neo-btn inline-flex h-10 items-center bg-mint px-4 text-xs font-extrabold text-ink no-underline">Back to All Tools</a>
          <a href="/base64" class="neo-btn inline-flex h-10 items-center bg-white px-4 text-xs font-extrabold text-ink no-underline">Base64 Workbench</a>
          <a href="/jwt" class="neo-btn inline-flex h-10 items-center bg-white px-4 text-xs font-extrabold text-ink no-underline">JWT &amp; JOSE Workbench</a>
        </div>
      </div>
    </section>`,
  );
}

/**
 * Rewrites built Vite HTML template for a specific static route with accurate
 * per-route canonical, title, description, OG/Twitter tags, optional robots meta,
 * and pre-JS visible HTML content inside #root.
 */
export function renderRouteHtml(
  templateHtml: string,
  pathname: string,
  buildVersion?: string,
): string {
  const seo = getPageSeo(pathname, 'en');
  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`);

  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
  );

  if (seo.canonicalUrl) {
    html = html.replace(
      /<link\s+rel="canonical"[\s\S]*?\/>/,
      `<link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />`,
    );
  } else {
    html = html.replace(/\s*<link\s+rel="canonical"[\s\S]*?\/>/, '');
  }

  const extraHeadMeta: string[] = [];
  if (buildVersion) {
    extraHeadMeta.push(`<meta name="fogapps-build" content="${escapeHtml(buildVersion)}" />`);
  }
  if (seo.robots) {
    extraHeadMeta.push(`<meta name="robots" content="${escapeHtml(seo.robots)}" />`);
  }
  if (extraHeadMeta.length > 0) {
    html = html.replace(
      /<meta\s+name="author"[\s\S]*?\/>/,
      (match) => `${match}\n    ${extraHeadMeta.join('\n    ')}`,
    );
  }

  if (seo.canonicalUrl) {
    html = html.replace(
      /<meta\s+property="og:url"[\s\S]*?\/>/,
      `<meta property="og:url" content="${escapeHtml(seo.canonicalUrl)}" />`,
    );
  } else {
    html = html.replace(/\s*<meta\s+property="og:url"[\s\S]*?\/>/, '');
  }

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

  const fallbackMarkup = renderStaticFallbackHtml(pathname);
  html = html.replace('<div id="root"></div>', `<div id="root">${fallbackMarkup}</div>`);

  return html;
}
