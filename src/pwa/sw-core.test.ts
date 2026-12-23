import { describe, expect, test, vi } from 'vitest';
import {
  auditOfflineCache,
  createSwController,
  getCacheName,
  verifyHtmlBuildVersion,
  type SwCacheLike,
  type SwCacheStorageLike,
  type SwEnv,
} from './sw-core';
import type { SwConfig, SwToClientMessage } from './types';

const CONFIG: SwConfig = {
  version: '0123456789abcdef',
  cachePrefix: 'fogapps-offline-',
  shellUrl: '/offline-shell',
  entryAssets: ['/assets/index-entry.js', '/assets/index-entry.css'],
  routes: [
    '/',
    '/base64',
    '/jwt',
    '/tokenizer',
    '/messages',
    '/zh-cn',
    '/zh-cn/jwt',
    '/ja/tokenizer',
    '/ar/jwt',
  ],
  assets: [
    { url: '/offline-shell', bytes: 1800, kind: 'html' },
    { url: '/assets/index-entry.js', bytes: 88000, kind: 'asset' },
    { url: '/assets/index-entry.css', bytes: 7000, kind: 'asset' },
    { url: '/assets/ja-locale.js', bytes: 5200, kind: 'asset' },
    { url: '/assets/ar-locale.js', bytes: 5400, kind: 'asset' },
    { url: '/assets/tokenizer.worker-abc.js', bytes: 1640000, kind: 'asset' },
    { url: '/assets/rosetta-xyz.js', bytes: 140000, kind: 'asset' },
    { url: '/favicon.svg', bytes: 600, kind: 'static' },
    { url: '/manifest.webmanifest', bytes: 500, kind: 'static' },
    { url: '/icons/icon-192.png', bytes: 800, kind: 'static' },
  ],
};

function makeHtml(version = CONFIG.version, entryJs = '/assets/index-entry.js', body = 'shell') {
  return `<!doctype html><html><head><meta name="fogapps-build" content="${version}" /><script type="module" src="${entryJs}"></script><link rel="stylesheet" href="/assets/index-entry.css"></head><body>${body}</body></html>`;
}

function createMemoryCacheStorage(): {
  storage: SwCacheStorageLike;
  store: Map<string, Map<string, Response>>;
} {
  const store = new Map<string, Map<string, Response>>();
  const storage: SwCacheStorageLike = {
    async open(name: string): Promise<SwCacheLike> {
      let bucket = store.get(name);
      if (!bucket) {
        bucket = new Map();
        store.set(name, bucket);
      }
      return {
        async match(key: string) {
          const hit = bucket.get(key);
          return hit ? hit.clone() : undefined;
        },
        async put(key: string, response: Response) {
          bucket.set(key, response.clone());
        },
      };
    },
    async keys() {
      return Array.from(store.keys());
    },
    async delete(name: string) {
      return store.delete(name);
    },
  };
  return { storage, store };
}

function makeResponseForUrl(url: string, version = CONFIG.version): Response {
  if (url === CONFIG.shellUrl || CONFIG.routes.includes(url)) {
    return new Response(makeHtml(version, '/assets/index-entry.js', `route:${url}`), {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }
  if (url.endsWith('.js')) {
    return new Response('console.log("ok");', {
      status: 200,
      headers: { 'Content-Type': 'application/javascript; charset=utf-8' },
    });
  }
  if (url.endsWith('.css')) {
    return new Response('body{}', {
      status: 200,
      headers: { 'Content-Type': 'text/css; charset=utf-8' },
    });
  }
  if (url.endsWith('.webmanifest')) {
    return new Response(JSON.stringify({ start_url: '/', display: 'standalone' }), {
      status: 200,
      headers: { 'Content-Type': 'application/manifest+json' },
    });
  }
  if (url.endsWith('.svg')) {
    return new Response('<svg/>', {
      status: 200,
      headers: { 'Content-Type': 'image/svg+xml' },
    });
  }
  if (url.endsWith('.png')) {
    return new Response(new Uint8Array([137, 80, 78, 71]), {
      status: 200,
      headers: { 'Content-Type': 'image/png' },
    });
  }
  return new Response('Not found', { status: 404 });
}

function createTestEnv(
  fetchImpl?: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
) {
  const { storage, store } = createMemoryCacheStorage();
  const messages: SwToClientMessage[] = [];
  const claim = vi.fn(async () => {});
  const fetchSpy = vi.fn(
    fetchImpl ??
      (async (input: RequestInfo | URL) => {
        const url =
          typeof input === 'string'
            ? input
            : input instanceof URL
              ? input.pathname
              : new URL(input.url).pathname;
        return makeResponseForUrl(url);
      }),
  );

  const env: SwEnv = {
    origin: 'https://tools.fogapps.com',
    caches: storage,
    clients: {
      matchAll: async () => [{ postMessage: (msg) => messages.push(msg as SwToClientMessage) }],
      claim,
    },
    fetch: fetchSpy,
  };

  return { env, store, messages, claim, fetchSpy };
}

describe('sw-core neutral offline shell, 208-route allowlist, validation, and resilience', () => {
  test('verifyHtmlBuildVersion requires exact build version and all entry assets', () => {
    expect(verifyHtmlBuildVersion(makeHtml(CONFIG.version), CONFIG)).toBe(true);
    expect(verifyHtmlBuildVersion(makeHtml('ffffffffffffffff'), CONFIG)).toBe(false);
    expect(verifyHtmlBuildVersion(makeHtml(CONFIG.version, '/assets/index-other.js'), CONFIG)).toBe(
      false,
    );
  });

  test('install caches neutral shell, locale chunks, worker, and static assets, emitting ready', async () => {
    const { env, store, messages } = createTestEnv();
    const sw = createSwController(env, CONFIG);

    const audit = await sw.onInstall();
    expect(audit.ready).toBe(true);
    expect(audit.cachedFiles).toBe(CONFIG.assets.length);
    expect(audit.missingCount).toBe(0);

    const bucket = store.get(getCacheName(CONFIG));
    expect(bucket?.size).toBe(CONFIG.assets.length);
    expect(bucket?.has('/offline-shell')).toBe(true);
    expect(bucket?.has('/assets/ja-locale.js')).toBe(true);
    expect(messages.some((m) => m.type === 'OFFLINE_PROGRESS')).toBe(true);
    expect(messages[messages.length - 1]).toMatchObject({
      type: 'OFFLINE_READY',
      version: CONFIG.version,
      totalFiles: CONFIG.assets.length,
    });
  });

  test('install rejects if neutral offline shell has a mismatched build version', async () => {
    const { env, messages } = createTestEnv(async (input) => {
      const url = typeof input === 'string' ? input : String(input);
      if (url === '/offline-shell') {
        return makeResponseForUrl('/offline-shell', '9999999999999999');
      }
      return makeResponseForUrl(url);
    });
    const sw = createSwController(env, CONFIG);

    await expect(sw.onInstall()).rejects.toThrow(/version mismatch/i);
    const errorMsg = messages.find((m) => m.type === 'OFFLINE_ERROR');
    expect(errorMsg).toMatchObject({
      type: 'OFFLINE_ERROR',
      reason: 'version-mismatch',
    });
  });

  test('install rejects redirected responses and HTML/text-plain responses disguised as JS/CSS assets', async () => {
    const { env } = createTestEnv(async (input) => {
      const url = typeof input === 'string' ? input : String(input);
      if (url === '/assets/rosetta-xyz.js') {
        return new Response('<html>404</html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        });
      }
      return makeResponseForUrl(url);
    });
    await expect(createSwController(env, CONFIG).onInstall()).rejects.toThrow(
      /Unexpected MIME type/i,
    );

    const redirectedEnv = createTestEnv(async (input) => {
      const url = typeof input === 'string' ? input : String(input);
      const res = makeResponseForUrl(url);
      if (url === '/offline-shell') {
        Object.defineProperty(res, 'redirected', { value: true });
      }
      return res;
    });
    await expect(createSwController(redirectedEnv.env, CONFIG).onInstall()).rejects.toThrow(
      /redirect/i,
    );

    const jsPlain = createTestEnv(async (input) => {
      const url = typeof input === 'string' ? input : String(input);
      if (url === '/assets/index-entry.js') {
        return new Response('console.log(1)', {
          status: 200,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
      return makeResponseForUrl(url);
    });
    await expect(createSwController(jsPlain.env, CONFIG).onInstall()).rejects.toThrow(
      /Unexpected MIME type/i,
    );

    const cssPlain = createTestEnv(async (input) => {
      const url = typeof input === 'string' ? input : String(input);
      if (url === '/assets/index-entry.css') {
        return new Response('body{}', {
          status: 200,
          headers: { 'Content-Type': 'text/plain' },
        });
      }
      return makeResponseForUrl(url);
    });
    await expect(createSwController(cssPlain.env, CONFIG).onInstall()).rejects.toThrow(
      /Unexpected MIME type/i,
    );
  });

  test('install retry reuses already-cached entries from the same version', async () => {
    let failOnce = true;
    const { env, fetchSpy } = createTestEnv(async (input) => {
      const url = typeof input === 'string' ? input : String(input);
      if (url === '/assets/rosetta-xyz.js' && failOnce) {
        failOnce = false;
        throw new Error('network down');
      }
      return makeResponseForUrl(url);
    });
    const sw = createSwController(env, CONFIG);

    await expect(sw.onInstall()).rejects.toThrow(/network down/);
    fetchSpy.mockClear();
    const audit = await sw.onInstall();
    expect(audit.ready).toBe(true);
    const retriedUrls = fetchSpy.mock.calls.map(([u]) => String(u));
    expect(retriedUrls).toContain('/assets/rosetta-xyz.js');
    expect(retriedUrls.length).toBeLessThan(CONFIG.assets.length);
  });

  test('activate removes older version caches, keeps current cache, and claims clients', async () => {
    const { env, store, claim } = createTestEnv();
    await env.caches.open('fogapps-offline-oldversion000000');
    await env.caches.open('unrelated-cache');
    const sw = createSwController(env, CONFIG);

    await sw.onInstall();
    await sw.onActivate();

    expect(store.has('fogapps-offline-oldversion000000')).toBe(false);
    expect(store.has(getCacheName(CONFIG))).toBe(true);
    expect(store.has('unrelated-cache')).toBe(true);
    expect(claim).toHaveBeenCalledOnce();
  });

  test('fetch bypasses cross-origin JWKS, non-GET requests, sw.js, and query-bearing assets', async () => {
    const { env } = createTestEnv();
    const sw = createSwController(env, CONFIG);
    await sw.onInstall();

    expect(
      sw.onFetch(new Request('https://issuer.example.com/.well-known/jwks.json')),
    ).toBeNull();
    expect(
      sw.onFetch(new Request('https://tools.fogapps.com/base64', { method: 'POST' })),
    ).toBeNull();
    expect(sw.onFetch(new Request('https://tools.fogapps.com/sw.js'))).toBeNull();
    expect(sw.onFetch(new Request('https://tools.fogapps.com/sitemap.xml'))).toBeNull();
    expect(
      sw.onFetch(new Request('https://tools.fogapps.com/assets/index-entry.js?secret=1')),
    ).toBeNull();
  });

  test('fetch serves localized canonical offline navigations via neutral shell and cached locale/worker chunks', async () => {
    const { env, fetchSpy } = createTestEnv();
    const sw = createSwController(env, CONFIG);
    await sw.onInstall();
    fetchSpy.mockClear();
    fetchSpy.mockRejectedValue(new Error('offline'));

    const navArJwt = new Request('https://tools.fogapps.com/ar/jwt?lang=ar');
    Object.defineProperty(navArJwt, 'mode', { value: 'navigate' });
    const arRes = await sw.onFetch(navArJwt);
    expect(arRes?.status).toBe(200);
    expect(await arRes?.text()).toContain('route:/offline-shell');

    const navJaTok = new Request('https://tools.fogapps.com/ja/tokenizer/');
    Object.defineProperty(navJaTok, 'mode', { value: 'navigate' });
    const jaRes = await sw.onFetch(navJaTok);
    expect(jaRes?.status).toBe(200);

    const localeRes = await sw.onFetch(
      new Request('https://tools.fogapps.com/assets/ja-locale.js'),
    );
    expect(localeRes?.status).toBe(200);

    const workerRes = await sw.onFetch(
      new Request('https://tools.fogapps.com/assets/tokenizer.worker-abc.js'),
    );
    expect(workerRes?.status).toBe(200);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test('unknown navigation (including /en/jwt and /zh-cn/missing) preserves real HTTP 404 online and offline', async () => {
    const { env, fetchSpy } = createTestEnv();
    const sw = createSwController(env, CONFIG);
    await sw.onInstall();

    fetchSpy.mockResolvedValueOnce(
      new Response('<html>Not Found</html>', {
        status: 404,
        headers: { 'Content-Type': 'text/html' },
      }),
    );
    const navOnline = new Request('https://tools.fogapps.com/zh-cn/missing');
    Object.defineProperty(navOnline, 'mode', { value: 'navigate' });
    const onlineRes = await sw.onFetch(navOnline);
    expect(onlineRes?.status).toBe(404);

    fetchSpy.mockRejectedValueOnce(new Error('offline'));
    const navOffline = new Request('https://tools.fogapps.com/en/jwt');
    Object.defineProperty(navOffline, 'mode', { value: 'navigate' });
    const offlineRes = await sw.onFetch(navOffline);
    expect(offlineRes?.status).toBe(404);
    expect(offlineRes?.headers.get('content-type')).toContain('text/html');
    expect(await offlineRes?.text()).toContain('route:/offline-shell');
  });

  test('audit and repair detect evicted files and restore only missing assets', async () => {
    const { env, store, fetchSpy } = createTestEnv();
    const sw = createSwController(env, CONFIG);
    await sw.onInstall();

    store.get(getCacheName(CONFIG))?.delete('/assets/tokenizer.worker-abc.js');
    const before = await auditOfflineCache(env, CONFIG);
    expect(before.ready).toBe(false);
    expect(before.missingCount).toBe(1);

    const replies: unknown[] = [];
    const replyPort = { postMessage: (msg: unknown) => replies.push(msg) };
    await sw.onMessage({ type: 'GET_OFFLINE_STATUS' }, replyPort);
    expect(replies[0]).toMatchObject({ type: 'OFFLINE_STATUS', ready: false, missingCount: 1 });

    fetchSpy.mockClear();
    await Promise.all([
      sw.onMessage({ type: 'REPAIR_OFFLINE_CACHE' }, replyPort),
      sw.onMessage({ type: 'REPAIR_OFFLINE_CACHE' }, replyPort),
    ]);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(String(fetchSpy.mock.calls[0][0])).toBe('/assets/tokenizer.worker-abc.js');
    const after = await auditOfflineCache(env, CONFIG);
    expect(after.ready).toBe(true);
  });

  test('evicted shell passes through live v2 navigation online without polluting v1 cache', async () => {
    const v2Version = 'ffffffffffffffff';
    const { env, store, fetchSpy } = createTestEnv();
    const sw = createSwController(env, CONFIG);
    await sw.onInstall();

    store.get(getCacheName(CONFIG))?.delete('/offline-shell');
    fetchSpy.mockImplementation(async (input) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.pathname
            : new URL(input.url).pathname;
      return makeResponseForUrl(url, v2Version);
    });

    const nav = new Request('https://tools.fogapps.com/ja/tokenizer');
    Object.defineProperty(nav, 'mode', { value: 'navigate' });
    const res = await sw.onFetch(nav);
    expect(res?.status).toBe(200);
    const body = await res?.text();
    expect(body).toContain(v2Version);
    expect(body).toContain('route:/ja/tokenizer');
    expect(store.get(getCacheName(CONFIG))?.has('/offline-shell')).toBe(false);
  });

  test('cache read/write or quota failures never swallow live online HTML or JS responses', async () => {
    const { env } = createTestEnv();
    const failingCaches: SwCacheStorageLike = {
      async open() {
        return {
          async match() {
            throw new Error('Cache read error');
          },
          async put() {
            throw new Error('QuotaExceededError');
          },
        };
      },
      async keys() {
        return [];
      },
      async delete() {
        return false;
      },
    };
    const faultyEnv: SwEnv = { ...env, caches: failingCaches };
    const sw = createSwController(faultyEnv, CONFIG);

    const nav = new Request('https://tools.fogapps.com/base64');
    Object.defineProperty(nav, 'mode', { value: 'navigate' });
    const htmlRes = await sw.onFetch(nav);
    expect(htmlRes?.status).toBe(200);
    expect(await htmlRes?.text()).toContain(CONFIG.version);

    const jsRes = await sw.onFetch(
      new Request('https://tools.fogapps.com/assets/index-entry.js'),
    );
    expect(jsRes?.status).toBe(200);
    expect(await jsRes?.text()).toContain('console.log');
  });

  test('evicted shell falls back to live canonical navigation when /offline-shell fetch throws, without caching', async () => {
    const { env, store, fetchSpy } = createTestEnv();
    const sw = createSwController(env, CONFIG);
    await sw.onInstall();

    store.get(getCacheName(CONFIG))?.delete('/offline-shell');
    fetchSpy.mockImplementation(async (input) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.pathname
            : new URL(input.url).pathname;
      if (url === '/offline-shell') {
        throw new Error('transient shell fetch error');
      }
      return makeResponseForUrl(url);
    });

    const nav = new Request('https://tools.fogapps.com/zh-cn/jwt');
    Object.defineProperty(nav, 'mode', { value: 'navigate' });
    const res = await sw.onFetch(nav);
    expect(res?.status).toBe(200);
    expect(await res?.text()).toContain('route:/zh-cn/jwt');
    expect(store.get(getCacheName(CONFIG))?.has('/offline-shell')).toBe(false);
  });

  test('evicted shell returns 503 instead of an unvalidated shell when live navigation fallback also fails', async () => {
    const v2Version = 'ffffffffffffffff';
    const { env, store, fetchSpy } = createTestEnv();
    const sw = createSwController(env, CONFIG);
    await sw.onInstall();

    store.get(getCacheName(CONFIG))?.delete('/offline-shell');
    fetchSpy.mockImplementation(async (input) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.pathname
            : new URL(input.url).pathname;
      if (url === '/offline-shell') {
        return makeResponseForUrl('/offline-shell', v2Version);
      }
      throw new Error('navigation network failed');
    });

    const nav = new Request('https://tools.fogapps.com/ar/jwt');
    Object.defineProperty(nav, 'mode', { value: 'navigate' });
    const res = await sw.onFetch(nav);
    expect(res?.status).toBe(503);
    const body = await res?.text();
    expect(body).not.toContain(v2Version);
    expect(store.get(getCacheName(CONFIG))?.has('/offline-shell')).toBe(false);
  });
});
