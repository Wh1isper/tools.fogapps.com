import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

function readDist(relativePath) {
  const fullPath = path.join(distDir, relativePath);
  assert.ok(fs.existsSync(fullPath), `Expected dist/${relativePath} to exist`);
  return fs.readFileSync(fullPath, 'utf8');
}

// 1. Validate dist/sitemap.xml
const sitemap = readDist('sitemap.xml');
assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
assert.ok(
  sitemap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'),
  'sitemap.xml must declare Sitemap 0.9 namespace',
);
assert.ok(!sitemap.includes('<html'), 'sitemap.xml must not contain HTML');
assert.ok(!sitemap.includes('<priority>'), 'sitemap.xml must not include unsupported priority');
assert.ok(!sitemap.includes('<changefreq>'), 'sitemap.xml must not include unsupported changefreq');
assert.ok(!sitemap.includes('<lastmod>'), 'sitemap.xml must not include synthetic lastmod');

const locs = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
assert.deepEqual(locs, [
  'https://tools.fogapps.com/',
  'https://tools.fogapps.com/base64',
  'https://tools.fogapps.com/jwt',
]);

// 2. Validate dist/robots.txt
const robots = readDist('robots.txt');
assert.ok(robots.includes('User-agent: *'), 'robots.txt must declare User-agent: *');
assert.ok(robots.includes('Allow: /'), 'robots.txt must allow crawling /');
assert.ok(
  robots.includes('Sitemap: https://tools.fogapps.com/sitemap.xml'),
  'robots.txt must point to https://tools.fogapps.com/sitemap.xml',
);

// 3. Validate distinct static HTML files
const routeChecks = [
  {
    file: 'index.html',
    canonical: 'https://tools.fogapps.com/',
    titleSnippet: 'tools.fogapps.com',
    bodySnippets: ['Developer tools that stay strictly inside your browser.', 'href="/base64"', 'href="/jwt"'],
  },
  {
    file: 'base64.html',
    canonical: 'https://tools.fogapps.com/base64',
    titleSnippet: 'Base64 Workbench',
    bodySnippets: ['Base64 Workbench', 'RFC 4648', 'href="/"', 'href="/jwt"'],
  },
  {
    file: 'jwt.html',
    canonical: 'https://tools.fogapps.com/jwt',
    titleSnippet: 'JWT &amp; JOSE Workbench',
    bodySnippets: ['JWT &amp; JOSE Workbench', 'RFC 7515-7519', 'href="/"', 'href="/base64"'],
  },
];

const seenTitles = new Set();
const seenDescriptions = new Set();

for (const check of routeChecks) {
  const html = readDist(check.file);
  assert.ok(
    html.includes(`<link rel="canonical" href="${check.canonical}" />`),
    `dist/${check.file} missing exact self canonical ${check.canonical}`,
  );
  assert.ok(
    html.includes(`<meta property="og:url" content="${check.canonical}" />`),
    `dist/${check.file} missing matching og:url ${check.canonical}`,
  );

  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]+)" \/>/)?.[1];
  assert.ok(title && title.includes(check.titleSnippet), `dist/${check.file} has unexpected title: ${title}`);
  assert.ok(desc && desc.length > 30, `dist/${check.file} missing descriptive meta description`);
  assert.ok(!seenTitles.has(title), `Duplicate title detected across routes: ${title}`);
  assert.ok(!seenDescriptions.has(desc), `Duplicate description detected across routes: ${desc}`);
  seenTitles.add(title);
  seenDescriptions.add(desc);

  assert.ok(!html.includes('<div id="root"></div>'), `dist/${check.file} must include pre-JS fallback content inside #root`);
  for (const snippet of check.bodySnippets) {
    assert.ok(html.includes(snippet), `dist/${check.file} missing expected content: ${snippet}`);
  }
}

// 4. Validate dist/404.html
const notFoundHtml = readDist('404.html');
assert.ok(notFoundHtml.includes('<meta name="robots" content="noindex" />'), 'dist/404.html must include noindex');
assert.ok(!notFoundHtml.includes('rel="canonical"'), 'dist/404.html must not emit canonical');
assert.ok(notFoundHtml.includes('Tool not found'), 'dist/404.html must include useful fallback message');
assert.ok(notFoundHtml.includes('href="/"'), 'dist/404.html must link back to /');

console.log('dist SEO verification passed: sitemap.xml, robots.txt, index.html, base64.html, jwt.html, 404.html');
