import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createServer } from 'vite';
import { describe, expect, test } from 'vitest';
import { ALL_MESSAGES } from '../i18n/all-messages';
import { SUPPORTED_LOCALES } from '../i18n/locale';
import { TOOL_REGISTRY } from '../tools/registry';
import {
  OFFLINE_SHELL_URL,
  SITE_ORIGIN,
  SITEMAP_URL,
  generateRobotsTxt,
  generateSitemapXml,
  getAlternateLinks,
  getPageSeo,
  getPublicPaths,
  getPublicRoutes,
  getPublicUrls,
  renderNotFoundHtml,
  renderOfflineShellHtml,
  renderRouteHtml,
} from './site';

const TEMPLATE_HTML = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

describe('16-language SEO metadata, sitemap, static HTML, 404, and offline shell', () => {
  test('derives all 208 canonical public routes (16 locales x [hub + 12 tools]) cleanly', () => {
    const routes = getPublicRoutes();
    expect(routes).toHaveLength(SUPPORTED_LOCALES.length * (TOOL_REGISTRY.length + 1));
    expect(routes).toHaveLength(208);

    const paths = getPublicPaths();
    expect(new Set(paths).size).toBe(208);
    expect(paths).toContain('/');
    expect(paths).toContain('/jwt');
    expect(paths).toContain('/zh-cn');
    expect(paths).toContain('/zh-cn/jwt');
    expect(paths).toContain('/ar/tokenizer');
    expect(paths).not.toContain('/en');
    expect(paths).not.toContain('/en/jwt');

    const files = routes.map((r) => r.file);
    expect(new Set(files).size).toBe(208);
    expect(files).toContain('index.html');
    expect(files).toContain('jwt.html');
    expect(files).toContain('ja.html');
    expect(files).toContain('ja/jwt.html');
    expect(files).not.toContain('en.html');
    expect(files.some((f) => f.endsWith('/index.html'))).toBe(false);
  });

  test('generates valid Sitemap 0.9 XML with all 208 canonical URLs and no query params', () => {
    const xml = generateSitemapXml();
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');

    const locs = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
    expect(locs).toEqual(getPublicUrls());
    expect(locs).toHaveLength(208);
    for (const loc of locs) {
      expect(loc).not.toContain('?');
    }
    expect(xml).not.toContain('<priority>');
    expect(xml).not.toContain('<changefreq>');
    expect(xml).not.toContain('<lastmod>');
  });

  test('generates robots.txt pointing to the live sitemap URL', () => {
    const robots = generateRobotsTxt();
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain(`Sitemap: ${SITEMAP_URL}`);
  });

  test('getAlternateLinks produces 17 reciprocal links (16 locales + x-default -> English same route)', () => {
    const hubAlts = getAlternateLinks(null);
    expect(hubAlts).toHaveLength(17);
    expect(hubAlts).toContainEqual({ hreflang: 'zh-Hans', href: `${SITE_ORIGIN}/zh-cn` });
    expect(hubAlts).toContainEqual({ hreflang: 'zh-Hant', href: `${SITE_ORIGIN}/zh-tw` });
    expect(hubAlts).toContainEqual({ hreflang: 'pt-BR', href: `${SITE_ORIGIN}/pt-br` });
    expect(hubAlts).toContainEqual({ hreflang: 'x-default', href: `${SITE_ORIGIN}/` });

    const jwtAlts = getAlternateLinks('jwt');
    expect(jwtAlts).toHaveLength(17);
    expect(jwtAlts).toContainEqual({ hreflang: 'ar', href: `${SITE_ORIGIN}/ar/jwt` });
    expect(jwtAlts).toContainEqual({ hreflang: 'x-default', href: `${SITE_ORIGIN}/jwt` });
  });

  test('renders localized static HTML with accurate lang, dir, self-canonical, 17 hreflang, capabilities, and JWT exception', () => {
    const jaJwt = renderRouteHtml(TEMPLATE_HTML, 'ja', 'jwt', {
      buildVersion: '0123456789abcdef',
      preloadChunk: '/assets/ja-abc.js',
    });
    expect(jaJwt).toContain('<html lang="ja" dir="ltr">');
    expect(jaJwt).toContain('<link rel="canonical" href="https://tools.fogapps.com/ja/jwt" />');
    expect(jaJwt).toContain('<meta property="og:url" content="https://tools.fogapps.com/ja/jwt" />');
    expect(jaJwt).toContain('<meta property="og:locale" content="ja_JP" />');
    expect(jaJwt).toContain('<meta name="fogapps-build" content="0123456789abcdef" />');
    expect(jaJwt).toContain('<link rel="modulepreload" crossorigin href="/assets/ja-abc.js" />');
    expect(jaJwt.match(/rel="alternate" hreflang="/g)).toHaveLength(17);
    expect(jaJwt).toContain(ALL_MESSAGES.ja.tools.jwt.title.replaceAll('&', '&amp;'));
    expect(jaJwt).toContain(ALL_MESSAGES.ja.hub.staticJwtRuntimeNote);
    expect(jaJwt).toContain('href="/ja"');
    expect(jaJwt).toContain('href="https://fogapps.com/ja"');
    expect(jaJwt).toContain(
      'href="https://blog.wh1isper.top/" hreflang="zh-Hans" target="_blank" rel="noopener noreferrer"',
    );
    expect(jaJwt).toContain(`>${ALL_MESSAGES.ja.footer.blogLink}</a>`);
    expect(jaJwt.indexOf('href="https://blog.wh1isper.top/"')).toBeLessThan(
      jaJwt.lastIndexOf('href="https://github.com/Wh1isper/tools.fogapps.com"'),
    );
    expect(jaJwt).not.toContain('?lang=');

    const arHub = renderRouteHtml(TEMPLATE_HTML, 'ar', null, {
      buildVersion: '0123456789abcdef',
    });
    expect(arHub).toContain('<html lang="ar" dir="rtl">');
    expect(arHub).toContain('<link rel="canonical" href="https://tools.fogapps.com/ar" />');
    expect(arHub).toContain(ALL_MESSAGES.ar.hub.headline);
    expect(arHub).toContain('href="/ar/base64"');
    expect(arHub).toContain(`>${ALL_MESSAGES.ar.footer.blogLink}</a>`);

    const zhTwHub = renderRouteHtml(TEMPLATE_HTML, 'zh-tw', null);
    expect(zhTwHub).toContain('<html lang="zh-Hant" dir="ltr">');
    expect(zhTwHub).toContain(ALL_MESSAGES['zh-tw'].hub.headline);
  });

  test('renders real noindex 404.html and neutral versioned offline-shell.html without English homepage copy', () => {
    const notFound = renderNotFoundHtml(TEMPLATE_HTML, '0123456789abcdef');
    expect(notFound).toContain('<meta name="robots" content="noindex" />');
    expect(notFound).toContain('<meta name="fogapps-build" content="0123456789abcdef" />');
    expect(notFound).not.toContain('rel="canonical"');
    expect(notFound).not.toContain('property="og:url"');
    expect(notFound).not.toMatch(/<link\b[^>]*hreflang=/i);
    expect(notFound).toContain('Tool not found');

    const offlineShell = renderOfflineShellHtml(TEMPLATE_HTML, '0123456789abcdef');
    expect(OFFLINE_SHELL_URL).toBe('/offline-shell');
    expect(offlineShell).toContain('<meta name="robots" content="noindex" />');
    expect(offlineShell).toContain('<meta name="fogapps-build" content="0123456789abcdef" />');
    expect(offlineShell).not.toContain('rel="canonical"');
    expect(offlineShell).not.toContain('Developer tools in your browser');
    expect(offlineShell).toContain('dot-grid-canvas');
    expect(offlineShell).toContain('dir="rtl"');
  });

  test('getPageSeo computes localized metadata and noindex 404 cleanly', () => {
    const seo = getPageSeo('tool', 'base64', 'zh-cn', ALL_MESSAGES['zh-cn']);
    expect(seo.canonicalUrl).toBe('https://tools.fogapps.com/zh-cn/base64');
    expect(seo.title).toBe(ALL_MESSAGES['zh-cn'].tools.base64.metaTitle);
    expect(seo.alternates).toHaveLength(17);
    expect(seo.robots).toBeNull();

    const missing = getPageSeo('not-found', null, 'ja', ALL_MESSAGES.ja);
    expect(missing.canonicalUrl).toBeNull();
    expect(missing.alternates).toEqual([]);
    expect(missing.robots).toBe('noindex');
  });

  test('vite plugin closeBundle is a no-op when closing a non-build middleware dev server', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fogapps-tools-vite-'));
    const sentinelHtml = '<!doctype html><html lang="en"><head><title>sentinel</title></head><body>ok</body></html>';
    const indexPath = path.join(tmpDir, 'index.html');
    fs.writeFileSync(indexPath, sentinelHtml, 'utf8');

    try {
      const server = await createServer({
        configFile: path.resolve(process.cwd(), 'vite.config.ts'),
        logLevel: 'silent',
        server: { middlewareMode: true },
        optimizeDeps: { noDiscovery: true },
        build: { outDir: tmpDir },
      });
      await server.close();

      expect(fs.readFileSync(indexPath, 'utf8')).toBe(sentinelHtml);
      expect(fs.existsSync(path.join(tmpDir, 'sw.js'))).toBe(false);
      expect(fs.existsSync(path.join(tmpDir, '404.html'))).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
