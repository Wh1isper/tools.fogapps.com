import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const SITE_ORIGIN = 'https://tools.fogapps.com';

const LOCALES = [
  { id: 'en', htmlLang: 'en', hreflang: 'en', dir: 'ltr' },
  { id: 'zh-cn', htmlLang: 'zh-Hans', hreflang: 'zh-Hans', dir: 'ltr' },
  { id: 'zh-tw', htmlLang: 'zh-Hant', hreflang: 'zh-Hant', dir: 'ltr' },
  { id: 'ja', htmlLang: 'ja', hreflang: 'ja', dir: 'ltr' },
  { id: 'ko', htmlLang: 'ko', hreflang: 'ko', dir: 'ltr' },
  { id: 'es', htmlLang: 'es', hreflang: 'es', dir: 'ltr' },
  { id: 'fr', htmlLang: 'fr', hreflang: 'fr', dir: 'ltr' },
  { id: 'de', htmlLang: 'de', hreflang: 'de', dir: 'ltr' },
  { id: 'pt-br', htmlLang: 'pt-BR', hreflang: 'pt-BR', dir: 'ltr' },
  { id: 'ru', htmlLang: 'ru', hreflang: 'ru', dir: 'ltr' },
  { id: 'it', htmlLang: 'it', hreflang: 'it', dir: 'ltr' },
  { id: 'hi', htmlLang: 'hi', hreflang: 'hi', dir: 'ltr' },
  { id: 'id', htmlLang: 'id', hreflang: 'id', dir: 'ltr' },
  { id: 'vi', htmlLang: 'vi', hreflang: 'vi', dir: 'ltr' },
  { id: 'tr', htmlLang: 'tr', hreflang: 'tr', dir: 'ltr' },
  { id: 'ar', htmlLang: 'ar', hreflang: 'ar', dir: 'rtl' },
];

const TOOL_IDS = [
  'base64',
  'jwt',
  'sse',
  'prompt-diff',
  'data',
  'time',
  'ids',
  'schema',
  'trace',
  'mcp',
  'tokenizer',
  'messages',
];

const WORKFLOW_TOOLS = ['messages', 'sse', 'trace', 'mcp', 'prompt-diff', 'tokenizer'];
const GUIDE_LINKS = {
  mcp: ['trace', 'schema'],
  sse: ['trace', 'messages'],
  trace: ['sse', 'mcp', 'messages'],
  messages: ['tokenizer', 'sse', 'trace'],
  'prompt-diff': ['tokenizer', 'messages'],
  tokenizer: ['prompt-diff', 'messages'],
  jwt: ['base64', 'time'],
};

function decodeHtml(text) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#x27': "'" };
  return text.replace(/&(amp|lt|gt|quot|#x27);/g, (_, name) => entities[name]);
}

function sectionById(html, id) {
  return html.match(new RegExp(`<section id="${id}"[^>]*>([\\s\\S]*?)</section>`))?.[1];
}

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

function buildRoutePath(localeId, toolId) {
  if (localeId === 'en') {
    return toolId ? `/${toolId}` : '/';
  }
  return toolId ? `/${localeId}/${toolId}` : `/${localeId}`;
}

function buildRouteFile(localeId, toolId) {
  if (localeId === 'en') {
    return toolId ? `${toolId}.html` : 'index.html';
  }
  return toolId ? `${localeId}/${toolId}.html` : `${localeId}.html`;
}

// 1. Validate dist/sitemap.xml (208 canonical URLs = 16 locales x [hub + 12 tools])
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

const sitemapPaths = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => {
  assert.ok(url.startsWith(`${SITE_ORIGIN}/`), `Invalid sitemap URL: ${url}`);
  assert.ok(!url.includes('?'), `Sitemap URL must not contain query params: ${url}`);
  return url.slice(SITE_ORIGIN.length);
});

const expectedRoutes = [];
for (const locale of LOCALES) {
  expectedRoutes.push({
    locale,
    toolId: null,
    path: buildRoutePath(locale.id, null),
    file: buildRouteFile(locale.id, null),
  });
  for (const toolId of TOOL_IDS) {
    expectedRoutes.push({
      locale,
      toolId,
      path: buildRoutePath(locale.id, toolId),
      file: buildRouteFile(locale.id, toolId),
    });
  }
}

assert.equal(expectedRoutes.length, 208, 'Expected 208 canonical routes');
assert.deepEqual(
  sitemapPaths,
  expectedRoutes.map((r) => r.path),
  'sitemap.xml must list all 208 canonical routes in order',
);

// Ensure no /en.html and no <locale>/index.html files exist.
assert.ok(!fs.existsSync(path.join(distDir, 'en.html')), 'dist/en.html must not exist');
assert.ok(!fs.existsSync(path.join(distDir, 'en')), 'dist/en directory must not exist');
for (const locale of LOCALES) {
  if (locale.id === 'en') continue;
  assert.ok(
    !fs.existsSync(path.join(distDir, locale.id, 'index.html')),
    `dist/${locale.id}/index.html must not exist (use flat ${locale.id}.html)`,
  );
}

// 2. Validate dist/robots.txt
const robots = readDist('robots.txt');
assert.ok(robots.includes('User-agent: *'), 'robots.txt must declare User-agent: *');
assert.ok(robots.includes('Allow: /'), 'robots.txt must allow crawling /');
assert.ok(
  robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`),
  `robots.txt must point to ${SITE_ORIGIN}/sitemap.xml`,
);

// 3. Validate all 208 static HTML pages
const enTitlesByTool = new Map();
const enH1ByTool = new Map();
const seenTitlesByLocale = new Map();
const seenDescriptions = new Set();
let expectedBuildVersion = null;
const routeMeta = new Map();
const hubLists = [];
const enExamples = new Map();
const preloadedChunksByLocale = new Map();

for (const route of expectedRoutes) {
  const html = readDist(route.file);
  const canonical = `${SITE_ORIGIN}${route.path}`;

  assert.ok(
    html.includes(`<html lang="${route.locale.htmlLang}" dir="${route.locale.dir}">`),
    `dist/${route.file} missing exact <html lang="${route.locale.htmlLang}" dir="${route.locale.dir}">`,
  );
  assert.ok(
    html.includes(`<link rel="canonical" href="${canonical}" />`),
    `dist/${route.file} missing exact self canonical ${canonical}`,
  );
  assert.ok(
    html.includes(`<meta property="og:url" content="${canonical}" />`),
    `dist/${route.file} missing matching og:url ${canonical}`,
  );
  assert.ok(
    html.includes('viewport-fit=cover'),
    `dist/${route.file} must include viewport-fit=cover for mobile safe areas`,
  );
  assert.ok(
    html.includes('<link rel="manifest" href="/manifest.webmanifest" />'),
    `dist/${route.file} missing manifest link`,
  );
  assert.ok(
    html.includes('<link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />'),
    `dist/${route.file} missing apple-touch-icon link`,
  );

  // Reciprocal 17 hreflang links (16 locales + x-default -> same English route)
  const altLinks = Array.from(
    html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)" \/>/g),
    ([, hreflang, href]) => ({ hreflang, href }),
  );
  assert.equal(altLinks.length, 17, `dist/${route.file} must have 17 hreflang links`);
  for (const targetLocale of LOCALES) {
    const targetHref = `${SITE_ORIGIN}${buildRoutePath(targetLocale.id, route.toolId)}`;
    assert.ok(
      altLinks.some((a) => a.hreflang === targetLocale.hreflang && a.href === targetHref),
      `dist/${route.file} missing hreflang=${targetLocale.hreflang} -> ${targetHref}`,
    );
  }
  const xDefaultHref = `${SITE_ORIGIN}${buildRoutePath('en', route.toolId)}`;
  assert.ok(
    altLinks.some((a) => a.hreflang === 'x-default' && a.href === xDefaultHref),
    `dist/${route.file} missing x-default -> ${xDefaultHref}`,
  );

  // Build version consistency
  const buildVersion = html.match(/<meta name="fogapps-build" content="([a-f0-9]{16})" \/>/)?.[1];
  assert.ok(buildVersion, `dist/${route.file} missing 16-char hex fogapps-build meta`);
  if (expectedBuildVersion === null) {
    expectedBuildVersion = buildVersion;
  } else {
    assert.equal(
      buildVersion,
      expectedBuildVersion,
      `dist/${route.file} has mismatched fogapps-build version`,
    );
  }

  // Non-English pages must preload their lazy locale chunk; English pages must not.
  const preloadMatches = Array.from(
    html.matchAll(/<link rel="modulepreload" crossorigin href="(\/assets\/[^"]+\.js)" \/>/g),
    (m) => m[1],
  );
  if (route.locale.id === 'en') {
    assert.equal(preloadMatches.length, 0, `dist/${route.file} should not modulepreload a locale chunk`);
  } else {
    assert.equal(
      preloadMatches.length,
      1,
      `dist/${route.file} must modulepreload its lazy locale chunk`,
    );
    const chunkPath = preloadMatches[0];
    assert.ok(
      fs.existsSync(path.join(distDir, chunkPath.slice(1))),
      `dist/${route.file} modulepreload points to missing asset ${chunkPath}`,
    );
    const prev = preloadedChunksByLocale.get(route.locale.id);
    if (prev) {
      assert.equal(chunkPath, prev, `Inconsistent preload chunk for locale ${route.locale.id}`);
    } else {
      preloadedChunksByLocale.set(route.locale.id, chunkPath);
    }
  }

  // Distinct localized title, description, and pre-JS H1
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]+)" \/>/)?.[1];
  const h1 = html.match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1];
  assert.ok(title && title.length > 5, `dist/${route.file} missing <title>`);
  assert.ok(desc && desc.length > 20, `dist/${route.file} missing meta description`);
  assert.ok(h1 && h1.length > 2, `dist/${route.file} missing pre-JS <h1>`);

  // Allow identical protocol-only H1/title only for schema (JSON Schema ↔ Pydantic),
  // while every non-en description and non-schema title must differ from English.
  const routeKey = route.toolId ?? '__hub__';
  if (route.locale.id === 'en') {
    enTitlesByTool.set(routeKey, title);
    enH1ByTool.set(routeKey, h1);
  } else {
    if (route.toolId !== 'schema' && route.toolId !== 'prompt-diff') {
      assert.notEqual(
        h1,
        enH1ByTool.get(routeKey),
        `dist/${route.file} appears to fall back to English H1: ${h1}`,
      );
      assert.notEqual(
        title,
        enTitlesByTool.get(routeKey),
        `dist/${route.file} appears to fall back to English title: ${title}`,
      );
    }
  }

  assert.ok(!seenDescriptions.has(desc), `Duplicate meta description detected: ${desc}`);
  seenDescriptions.add(desc);
  let localeTitles = seenTitlesByLocale.get(route.locale.id);
  if (!localeTitles) {
    localeTitles = new Set();
    seenTitlesByLocale.set(route.locale.id, localeTitles);
  }
  assert.ok(
    !localeTitles.has(title),
    `Duplicate title detected within locale ${route.locale.id}: ${title}`,
  );
  localeTitles.add(title);

  const scripts = [...html.matchAll(/<script id="fogapps-structured-data" type="application\/ld\+json">([^<]+)<\/script>/g)];
  assert.equal(scripts.length, 1, `dist/${route.file} must emit one safe JSON-LD script`);
  const data = JSON.parse(scripts[0][1]);
  assert.equal(data['@context'], 'https://schema.org');
  const [org, person, page, list] = data['@graph'];
  assert.deepEqual([org['@type'], org.name, org.url], ['Organization', 'FogApps', 'https://fogapps.com/']);
  assert.deepEqual([person['@type'], person.name, person.url], ['Person', 'Wh1isper', 'https://fogapps.com/']);
  assert.deepEqual(person.sameAs, ['https://blog.wh1isper.top/', 'https://github.com/Wh1isper', 'https://x.com/wh1isper_']);
  assert.deepEqual(page.publisher, { '@id': org['@id'] });
  assert.deepEqual(page.creator, { '@id': person['@id'] });
  assert.equal(page.url, canonical);
  assert.equal(page.inLanguage, route.locale.htmlLang);
  assert.equal(page.description, decodeHtml(desc));
  routeMeta.set(canonical, page);

  if (!route.toolId) {
    assert.equal(page['@type'], 'WebSite');
    assert.equal(page.name, decodeHtml(title));
    assert.equal(list['@type'], 'ItemList');
    assert.equal(list.numberOfItems, TOOL_IDS.length);
    assert.equal(list.itemListElement.length, TOOL_IDS.length);
    hubLists.push({ items: list.itemListElement, localeId: route.locale.id });
    const workflow = sectionById(html, 'llm-api-debugging');
    assert.ok(workflow?.includes('<h2 ') && workflow.includes('<ul ') && workflow.includes('<p '), `dist/${route.file} missing capture workflow`);
    for (const other of WORKFLOW_TOOLS) {
      assert.ok(workflow.includes(`href="${buildRoutePath(route.locale.id, other)}"`), `dist/${route.file} workflow missing ${other}`);
    }
  } else {
    assert.equal(list, undefined);
    assert.equal(page['@type'], 'WebApplication');
    assert.equal(page.name, decodeHtml(h1));
    assert.equal(page.applicationCategory, 'DeveloperApplication');
    assert.equal(page.operatingSystem, 'Web');
    assert.equal(page.isAccessibleForFree, true);
    assert.deepEqual(page.offers, { '@type': 'Offer', price: '0', priceCurrency: 'USD' });
  }

  const guide = sectionById(html, 'workbench-guide');
  if (Object.hasOwn(GUIDE_LINKS, route.toolId)) {
    assert.ok(guide, `dist/${route.file} missing static tool guide`);
    assert.ok(decodeHtml(guide).includes(decodeHtml(desc)), `dist/${route.file} guide disagrees with meta description`);
    assert.ok(html.indexOf('<h1') < html.indexOf('id="workbench-guide"'));
    const examples = ['input', 'output'].map((kind) => {
      const fixture = guide.match(new RegExp(`<pre dir="ltr" data-guide-example="${kind}"[^>]*><code>([\\s\\S]+?)</code></pre>`))?.[1];
      assert.ok(fixture, `dist/${route.file} missing '${kind}' fixture`);
      return fixture;
    });
    if (route.locale.id === 'en') enExamples.set(route.toolId, examples);
    else assert.deepEqual(examples, enExamples.get(route.toolId), `dist/${route.file} examples differ across locales`);
    for (const other of GUIDE_LINKS[route.toolId]) {
      assert.ok(guide.includes(`href="${buildRoutePath(route.locale.id, other)}"`), `dist/${route.file} guide missing ${other} handoff`);
    }
    if (route.toolId === 'jwt') {
      for (const id of ['jwt-inspect', 'jwt-sign', 'jwt-jwe', 'jwt-keys']) {
        assert.ok(guide.includes(`href="#${id}"`) && html.includes(`id="${id}"`), `dist/${route.file} missing ${id} handoff`);
      }
    }
  } else {
    assert.equal(guide, undefined);
  }

  // Pre-JS fallback must not contain ?lang= links and must link back to its own localized hub.
  assert.ok(
    !html.includes('<div id="root"></div>'),
    `dist/${route.file} must include pre-JS fallback content inside #root`,
  );
  assert.ok(!html.includes('?lang='), `dist/${route.file} static HTML must not emit ?lang= links`);
  const localHubHref = buildRoutePath(route.locale.id, null);
  assert.ok(
    html.includes(`href="${localHubHref}"`),
    `dist/${route.file} missing localized hub link ${localHubHref}`,
  );

  // Crawl-friendly blog link before GitHub in footer (zh-Hans, no nofollow)
  const blogLinkNeedle =
    'href="https://blog.wh1isper.top/" hreflang="zh-Hans" target="_blank" rel="noopener noreferrer"';
  const blogIdx = html.indexOf(blogLinkNeedle);
  const footerGithubIdx = html.lastIndexOf('href="https://github.com/Wh1isper/tools.fogapps.com"');
  assert.ok(blogIdx !== -1, `dist/${route.file} missing crawlable zh-Hans blog link`);
  assert.ok(
    footerGithubIdx !== -1 && blogIdx < footerGithubIdx,
    `dist/${route.file} blog link must appear before GitHub in footer`,
  );
}

for (const { items, localeId } of hubLists) {
  for (const [index, toolId] of TOOL_IDS.entries()) {
    const expectedUrl = `${SITE_ORIGIN}${buildRoutePath(localeId, toolId)}`;
    const { position, item } = items[index];
    assert.equal(position, index + 1);
    assert.equal(item.url, expectedUrl);
    assert.equal(item.name, routeMeta.get(expectedUrl).name);
    assert.ok(item.description);
  }
}

assert.ok(readDist('index.html').includes('href="/base64"'), 'Deploy smoke marker for Hub');
assert.ok(readDist('base64.html').includes('Base64 Workbench'), 'Deploy smoke marker for Base64');
assert.ok(readDist('jwt.html').includes('JWT &amp; JOSE Workbench'), 'Deploy smoke marker for JWT');

// All 15 non-English locales must map to 15 distinct lazy chunks (no ALL_MESSAGES bundle leak).
assert.equal(preloadedChunksByLocale.size, 15, 'Expected 15 non-English locale chunks');
assert.equal(
  new Set(preloadedChunksByLocale.values()).size,
  15,
  'Each non-English locale must have its own distinct lazy chunk',
);

// Verify main entry JS does not inline non-English headlines.
const indexHtml = readDist('index.html');
const entryJsMatch = indexHtml.match(/<script type="module" crossorigin src="(\/assets\/[^"]+\.js)"><\/script>/);
assert.ok(entryJsMatch, 'Could not locate main entry JS script in dist/index.html');
const entryJsContent = readDist(entryJsMatch[1].slice(1));
for (const nonEnSample of ['ブラウザで動く開発者ツール', 'أدوات المطورين داخل متصفحك', 'आपके ब्राउज़र में डेवलपर टूल']) {
  assert.ok(
    !entryJsContent.includes(nonEnSample),
    `Main entry JS leaked non-English dictionary string: ${nonEnSample}`,
  );
}

// From the route chunk and entry, walk only static imports (not import() or Vite's lazy dependency map).
const assetNames = fs.readdirSync(path.join(distDir, 'assets'));
function uniqueChunk(pattern) {
  const matches = assetNames.filter((name) => pattern.test(name));
  assert.equal(matches.length, 1, `Expected one built chunk matching ${pattern}`);
  return matches[0];
}
const diffChunk = uniqueChunk(/^PromptDiffTool-.*\.js$/);
const clientChunk = uniqueChunk(/^create-tokenizer-client-.*\.js$/);
const workerChunk = uniqueChunk(/^tokenizer\.worker-.*\.js$/);
const diffJs = readDist(`assets/${diffChunk}`);
assert.ok(diffJs.includes(`import("./${clientChunk}")`), 'Prompt Diff must dynamically import the tokenizer client');
assert.ok(readDist(`assets/${clientChunk}`).includes(`/assets/${workerChunk}`), 'Lazy client must reference the shared worker');
const visited = new Set();
function assertLightChunk(name) {
  if (visited.has(name)) return;
  visited.add(name);
  assert.notEqual(name, clientChunk, 'Tokenizer client is in the static Prompt Diff dependency graph');
  assert.notEqual(name, workerChunk, 'Tokenizer worker is in the static Prompt Diff dependency graph');
  const code = readDist(`assets/${name}`);
  assert.ok(!code.includes(`/assets/${workerChunk}`), `Worker reference leaked to ${name}`);
  assert.doesNotMatch(code, /bpe_ranks|js-tiktoken/, `Tokenizer implementation leaked to ${name}`);
  for (const [, dependency] of code.matchAll(/(?:\bfrom\s*|\bimport\s*)["']\.\/([^"']+\.js)["']/g)) {
    assertLightChunk(dependency);
  }
}
assertLightChunk(path.basename(entryJsMatch[1]));
assertLightChunk(diffChunk);

// 4. Validate dist/404.html
const notFoundHtml = readDist('404.html');
assert.ok(!notFoundHtml.includes('application/ld+json'));
assert.ok(
  notFoundHtml.includes('<meta name="robots" content="noindex" />'),
  'dist/404.html must include noindex',
);
assert.ok(!notFoundHtml.includes('rel="canonical"'), 'dist/404.html must not emit canonical');
assert.ok(
  !/<link\b[^>]*hreflang=/i.test(notFoundHtml),
  'dist/404.html must not emit hreflang link alternates',
);
assert.ok(notFoundHtml.includes('Tool not found'), 'dist/404.html must include fallback message');
assert.ok(notFoundHtml.includes('href="/"'), 'dist/404.html must link back to /');
assert.ok(
  notFoundHtml.includes(`<meta name="fogapps-build" content="${expectedBuildVersion}" />`),
  'dist/404.html must share the same fogapps-build version',
);
assert.ok(
  notFoundHtml.includes(entryJsMatch[1]),
  'dist/404.html must include the built app bundle for client-side localized 404 rendering',
);

// 5. Validate dist/offline-shell.html (neutral versioned SW shell)
const offlineShellHtml = readDist('offline-shell.html');
assert.ok(!offlineShellHtml.includes('application/ld+json'));
assert.ok(
  offlineShellHtml.includes('<meta name="robots" content="noindex" />'),
  'dist/offline-shell.html must include noindex',
);
assert.ok(
  offlineShellHtml.includes(`<meta name="fogapps-build" content="${expectedBuildVersion}" />`),
  'dist/offline-shell.html must share the exact fogapps-build version',
);
assert.ok(
  offlineShellHtml.includes(entryJsMatch[1]),
  'dist/offline-shell.html must include entry JS asset',
);
assert.ok(
  !offlineShellHtml.includes('Developer tools in your browser'),
  'dist/offline-shell.html must remain language-neutral (no English homepage text)',
);

// 6. Validate dist/manifest.webmanifest and pixel PNG icons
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

// 7. Validate dist/sw.js embedded closed manifest, neutral shell, 208 routes, all assets, and no skipWaiting
const swCode = readDist('sw.js');
assert.ok(!swCode.includes('skipWaiting'), 'sw.js must never call skipWaiting');
assert.ok(
  swCode.includes(`"${expectedBuildVersion}"`),
  'sw.js must embed the exact same fogapps-build version as built HTML files',
);
assert.ok(
  swCode.includes('"/offline-shell"'),
  'sw.js must embed the extensionless neutral /offline-shell URL (avoids Cloudflare .html 307 redirect)',
);
assert.ok(
  !swCode.includes('"/offline-shell.html"'),
  'sw.js must never fetch /offline-shell.html (Cloudflare auto-trailing-slash redirects .html with 307)',
);
assert.ok(
  !swCode.includes('"/404.html"'),
  'sw.js required manifest must not include /404.html',
);

const actualAssets = listFilesRecursive(path.join(distDir, 'assets'), distDir);
assert.ok(actualAssets.length > 0, 'Expected built assets in dist/assets');
for (const assetUrl of actualAssets) {
  assert.ok(
    swCode.includes(`"${assetUrl}"`),
    `sw.js closed manifest missing built asset ${assetUrl}`,
  );
}
for (const chunkUrl of preloadedChunksByLocale.values()) {
  assert.ok(
    swCode.includes(`"${chunkUrl}"`),
    `sw.js closed manifest missing locale chunk ${chunkUrl}`,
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

for (const route of expectedRoutes) {
  assert.ok(
    swCode.includes(`"${route.path}"`),
    `sw.js closed manifest missing canonical route ${route.path}`,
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
  `dist SEO + i18n + PWA verification passed for ${expectedRoutes.length} canonical routes (16 locales x 13), ${actualAssets.length} assets (incl. 15 lazy locale chunks), neutral offline shell, build ${expectedBuildVersion}, manifest, icons, sw.js, sitemap, robots and 404`,
);
