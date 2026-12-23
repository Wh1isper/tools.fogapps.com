import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { TOOL_REGISTRY } from '../tools/registry';
import {
  SITE_ORIGIN,
  SITEMAP_URL,
  generateRobotsTxt,
  generateSitemapXml,
  getPageSeo,
  getPublicPaths,
  getPublicUrls,
  renderRouteHtml,
} from './site';

const TEMPLATE_HTML = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

describe('SEO site metadata, sitemap, and static HTML generation', () => {
  test('derives public routes strictly from / plus TOOL_REGISTRY without query params', () => {
    expect(getPublicPaths()).toEqual(['/', ...TOOL_REGISTRY.map((tool) => tool.path)]);
    expect(getPublicPaths()).toEqual(
      expect.arrayContaining([
        '/',
        '/base64',
        '/jwt',
        '/sse',
        '/prompt-diff',
        '/data',
        '/time',
        '/ids',
        '/schema',
        '/trace',
        '/mcp',
        '/tokenizer',
        '/messages',
      ]),
    );
    expect(getPublicUrls()).toEqual(getPublicPaths().map((route) => `${SITE_ORIGIN}${route}`));
    expect(new Set(getPublicPaths()).size).toBe(getPublicPaths().length);
  });

  test('generates valid Sitemap 0.9 XML with only canonical URLs and no fake metadata', () => {
    const xml = generateSitemapXml();
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');

    const locs = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
    expect(locs).toEqual(getPublicUrls());

    for (const loc of locs) {
      expect(loc).not.toContain('?');
    }
    expect(xml).not.toContain('<priority>');
    expect(xml).not.toContain('<changefreq>');
    expect(xml).not.toContain('<lastmod>');
    expect(xml).not.toContain('<html');
  });

  test('generates robots.txt pointing to the live sitemap URL', () => {
    const robots = generateRobotsTxt();
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain(`Sitemap: ${SITEMAP_URL}`);
  });

  test('renders distinct static HTML per route with self canonical, social metadata, and crawlable links', () => {
    const homeHtml = renderRouteHtml(TEMPLATE_HTML, '/');
    const base64Html = renderRouteHtml(TEMPLATE_HTML, '/base64');
    const jwtHtml = renderRouteHtml(TEMPLATE_HTML, '/jwt');
    const notFoundHtml = renderRouteHtml(TEMPLATE_HTML, '/missing');

    // Distinct self canonicals and matching og:url
    expect(homeHtml).toContain('<link rel="canonical" href="https://tools.fogapps.com/" />');
    expect(homeHtml).toContain('<meta property="og:url" content="https://tools.fogapps.com/" />');
    expect(base64Html).toContain(
      '<link rel="canonical" href="https://tools.fogapps.com/base64" />',
    );
    expect(base64Html).toContain(
      '<meta property="og:url" content="https://tools.fogapps.com/base64" />',
    );
    expect(jwtHtml).toContain('<link rel="canonical" href="https://tools.fogapps.com/jwt" />');
    expect(jwtHtml).toContain('<meta property="og:url" content="https://tools.fogapps.com/jwt" />');

    // Distinct titles and descriptions
    const extractTitle = (html: string) => html.match(/<title>([^<]+)<\/title>/)?.[1];
    const titles = [extractTitle(homeHtml), extractTitle(base64Html), extractTitle(jwtHtml)];
    expect(new Set(titles).size).toBe(3);

    // Pre-JS visible content and crawlable internal links inside #root
    expect(homeHtml).toContain('href="/base64"');
    expect(homeHtml).toContain('href="/jwt"');
    expect(base64Html).toContain('Base64 Workbench');
    expect(base64Html).toContain('RFC 4648');
    expect(base64Html).toContain('href="/"');
    expect(base64Html).toContain('href="/jwt"');
    expect(jwtHtml).toContain('JWT &amp; JOSE Workbench');
    expect(jwtHtml).toContain('RFC 7515-7519');
    expect(jwtHtml).toContain('href="/"');
    expect(jwtHtml).toContain('href="/base64"');

    // Every registered route has distinct metadata, visible static content and links.
    const allHtml = getPublicPaths().map((route) => renderRouteHtml(TEMPLATE_HTML, route));
    expect(new Set(allHtml.map(extractTitle)).size).toBe(allHtml.length);
    for (const tool of TOOL_REGISTRY) {
      const html = renderRouteHtml(TEMPLATE_HTML, tool.path);
      expect(html).toContain(`href="${SITE_ORIGIN}${tool.path}"`);
      expect(html).toContain(tool.rfcBadge);
      expect(html).toContain('href="/"');
    }

    // 404 page has noindex, no misleading canonical, and useful fallback link
    expect(notFoundHtml).toContain('<meta name="robots" content="noindex" />');
    expect(notFoundHtml).not.toContain('rel="canonical"');
    expect(notFoundHtml).not.toContain('property="og:url"');
    expect(notFoundHtml).toContain('Tool not found');
    expect(notFoundHtml).toContain('href="/"');
  });

  test('computes localized metadata while keeping clean canonical URLs without query params', () => {
    const base64Zh = getPageSeo('/base64/', 'zh');
    expect(base64Zh.canonicalUrl).toBe('https://tools.fogapps.com/base64');
    expect(base64Zh.title).toContain('Base64 编解码工作台');
    expect(base64Zh.robots).toBeNull();

    const missingEn = getPageSeo('/unknown-tool', 'en');
    expect(missingEn.canonicalUrl).toBeNull();
    expect(missingEn.robots).toBe('noindex');
  });

  test('injects fogapps-build meta when buildVersion is supplied without altering canonicals', () => {
    const stamped = renderRouteHtml(TEMPLATE_HTML, '/base64', '0123456789abcdef');
    expect(stamped).toContain('<meta name="fogapps-build" content="0123456789abcdef" />');
    expect(stamped).toContain('<link rel="canonical" href="https://tools.fogapps.com/base64" />');
  });
});
