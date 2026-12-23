import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

function readDist(relativePath) {
  const fullPath = path.join(distDir, relativePath);
  assert.ok(fs.existsSync(fullPath), `Expected dist/${relativePath} to exist`);
  return fs.readFileSync(fullPath, 'utf8');
}

function readDistBuffer(relativePath) {
  const fullPath = path.join(distDir, relativePath);
  assert.ok(fs.existsSync(fullPath), `Expected dist/${relativePath} to exist`);
  return fs.readFileSync(fullPath);
}

function listFilesRecursive(dir, baseDir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFilesRecursive(full, baseDir));
    } else if (entry.isFile()) {
      out.push(`/${path.relative(baseDir, full).split(path.sep).join('/')}`);
    }
  }
  return out.sort();
}

function readPngDimensions(buf, label) {
  const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  assert.ok(buf.length >= 24 && buf.subarray(0, 8).equals(pngSig), `${label} must be a valid PNG`);
  assert.equal(buf.subarray(12, 16).toString('ascii'), 'IHDR', `${label} missing IHDR chunk`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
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

const paths = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => {
  assert.ok(url.startsWith('https://tools.fogapps.com/'), `Invalid sitemap URL: ${url}`);
  return url.slice('https://tools.fogapps.com'.length);
});
assert.equal(paths[0], '/');
assert.equal(new Set(paths).size, paths.length, 'Duplicate route in sitemap.xml');
for (const route of paths) assert.match(route, /^\/[a-z0-9-]*$/, `Invalid route ${route}`);

// 2. Validate dist/robots.txt
const robots = readDist('robots.txt');
assert.ok(robots.includes('User-agent: *'), 'robots.txt must declare User-agent: *');
assert.ok(robots.includes('Allow: /'), 'robots.txt must allow crawling /');
assert.ok(
  robots.includes('Sitemap: https://tools.fogapps.com/sitemap.xml'),
  'robots.txt must point to https://tools.fogapps.com/sitemap.xml',
);

// 3. Validate every registry-derived page, plus fixed markers, PWA tags, and build version sync.
const markers = {
  '/': ['Developer tools in your browser', 'href="/base64"', 'href="/jwt"'],
  '/base64': ['Base64 Workbench', 'RFC 4648', 'href="/"', 'href="/jwt"'],
  '/jwt': ['JWT &amp; JOSE Workbench', 'RFC 7515-7519', 'href="/"', 'href="/base64"'],
  '/sse': ['SSE Stream Viewer', 'WHATWG SSE', 'href="/"'],
  '/prompt-diff': ['Prompt Diff', 'TEXT DIFF', 'href="/"'],
};
for (const route of Object.keys(markers))
  assert.ok(paths.includes(route), `Missing route ${route}`);
const routeChecks = paths.map((route) => ({
  file: route === '/' ? 'index.html' : `${route.slice(1)}.html`,
  canonical: `https://tools.fogapps.com${route}`,
  titleSnippet: route === '/' ? 'tools.fogapps.com' : undefined,
  bodySnippets: markers[route] ?? ['<h1', 'href="/"'],
}));

const seenTitles = new Set();
const seenDescriptions = new Set();
let expectedBuildVersion = null;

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
  assert.ok(
    html.includes('viewport-fit=cover'),
    `dist/${check.file} must include viewport-fit=cover for mobile safe areas`,
  );
  assert.ok(
    html.includes('<link rel="manifest" href="/manifest.webmanifest" />'),
    `dist/${check.file} missing manifest link`,
  );
  assert.ok(
    html.includes('<link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />'),
    `dist/${check.file} missing apple-touch-icon link`,
  );

  const buildVersion = html.match(/<meta name="fogapps-build" content="([a-f0-9]{16})" \/>/)?.[1];
  assert.ok(buildVersion, `dist/${check.file} missing 16-char hex fogapps-build meta`);
  if (expectedBuildVersion === null) {
    expectedBuildVersion = buildVersion;
  } else {
    assert.equal(
      buildVersion,
      expectedBuildVersion,
      `dist/${check.file} has mismatched fogapps-build version`,
    );
  }

  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]+)" \/>/)?.[1];
  assert.ok(
    title && (!check.titleSnippet || title.includes(check.titleSnippet)),
    `dist/${check.file} has unexpected title: ${title}`,
  );
  assert.ok(desc && desc.length > 30, `dist/${check.file} missing descriptive meta description`);
  assert.ok(!seenTitles.has(title), `Duplicate title detected across routes: ${title}`);
  assert.ok(!seenDescriptions.has(desc), `Duplicate description detected across routes: ${desc}`);
  seenTitles.add(title);
  seenDescriptions.add(desc);

  assert.ok(
    !html.includes('<div id="root"></div>'),
    `dist/${check.file} must include pre-JS fallback content inside #root`,
  );
  for (const snippet of check.bodySnippets) {
    assert.ok(html.includes(snippet), `dist/${check.file} missing expected content: ${snippet}`);
  }
}

// 4. Validate dist/404.html
const notFoundHtml = readDist('404.html');
assert.ok(
  notFoundHtml.includes('<meta name="robots" content="noindex" />'),
  'dist/404.html must include noindex',
);
assert.ok(!notFoundHtml.includes('rel="canonical"'), 'dist/404.html must not emit canonical');
assert.ok(
  notFoundHtml.includes('Tool not found'),
  'dist/404.html must include useful fallback message',
);
assert.ok(notFoundHtml.includes('href="/"'), 'dist/404.html must link back to /');
assert.ok(
  notFoundHtml.includes(`<meta name="fogapps-build" content="${expectedBuildVersion}" />`),
  'dist/404.html must share the same fogapps-build version',
);

// 5. Validate dist/manifest.webmanifest and pixel PNG icons
const manifest = JSON.parse(readDist('manifest.webmanifest'));
assert.equal(manifest.display, 'standalone', 'manifest.display must be standalone');
assert.equal(manifest.start_url, '/', 'manifest.start_url must be /');
assert.equal(manifest.scope, '/', 'manifest.scope must be /');
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3, 'manifest must declare icons');

const purposes = new Set();
const sizes = new Set();
for (const icon of manifest.icons) {
  assert.ok(icon.src.startsWith('/icons/'), `Icon must live under /icons/: ${icon.src}`);
  const [w, h] = icon.sizes.split('x').map(Number);
  const dims = readPngDimensions(readDistBuffer(icon.src.slice(1)), icon.src);
  assert.equal(dims.width, w, `${icon.src} width mismatch`);
  assert.equal(dims.height, h, `${icon.src} height mismatch`);
  purposes.add(icon.purpose);
  sizes.add(icon.sizes);
}
assert.ok(sizes.has('192x192'), 'manifest must include a 192x192 icon');
assert.ok(sizes.has('512x512'), 'manifest must include a 512x512 icon');
assert.ok(purposes.has('maskable'), 'manifest must include a maskable icon');

const appleIconDims = readPngDimensions(
  readDistBuffer('icons/apple-touch-icon.png'),
  '/icons/apple-touch-icon.png',
);
assert.equal(appleIconDims.width, 180, 'apple-touch-icon.png must be 180x180');
assert.equal(appleIconDims.height, 180, 'apple-touch-icon.png must be 180x180');

// 6. Validate dist/sw.js embedded closed manifest, version sync, and no skipWaiting
const swCode = readDist('sw.js');
assert.ok(!swCode.includes('skipWaiting'), 'sw.js must never call skipWaiting');
assert.ok(
  swCode.includes(`"${expectedBuildVersion}"`),
  'sw.js must embed the exact same fogapps-build version as built HTML files',
);
assert.ok(
  !swCode.includes('"/404.html"'),
  'sw.js required manifest must not include /404.html (Cloudflare redirect/404 quirk)',
);

const actualAssets = listFilesRecursive(path.join(distDir, 'assets'), distDir);
assert.ok(actualAssets.length > 0, 'Expected built assets in dist/assets');
for (const assetUrl of actualAssets) {
  assert.ok(
    swCode.includes(`"${assetUrl}"`),
    `sw.js closed manifest missing built asset ${assetUrl}`,
  );
}
assert.ok(
  actualAssets.some((url) => url.includes('tokenizer.worker-')),
  'Expected tokenizer.worker chunk in dist/assets',
);
assert.ok(
  actualAssets.some((url) => url.includes('MessagesTool-')),
  'Expected MessagesTool chunk in dist/assets',
);

for (const route of paths) {
  assert.ok(
    swCode.includes(`"${route}"`),
    `sw.js closed manifest missing canonical route ${route}`,
  );
}
for (const requiredStatic of [
  '/favicon.svg',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
]) {
  assert.ok(
    swCode.includes(`"${requiredStatic}"`),
    `sw.js closed manifest missing static asset ${requiredStatic}`,
  );
}

console.log(
  `dist SEO + PWA verification passed for ${paths.length} canonical routes, ${actualAssets.length} assets, build ${expectedBuildVersion}, manifest, icons, sw.js, sitemap, robots and 404`,
);
