import type {
  ClientToSwMessage,
  OfflineAssetEntry,
  OfflineAuditResult,
  SwConfig,
  SwToClientMessage,
} from './types';

export interface SwClientLike {
  postMessage(message: unknown): void;
}

export interface SwClientsLike {
  matchAll(options?: {
    includeUncontrolled?: boolean;
    type?: string;
  }): Promise<readonly SwClientLike[]>;
  claim(): Promise<void>;
}

export interface SwCacheLike {
  match(request: string): Promise<Response | undefined>;
  put(request: string, response: Response): Promise<void>;
}

export interface SwCacheStorageLike {
  open(cacheName: string): Promise<SwCacheLike>;
  keys(): Promise<string[]>;
  delete(cacheName: string): Promise<boolean>;
}

export interface SwEnv {
  origin: string;
  caches: SwCacheStorageLike;
  clients: SwClientsLike;
  fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

export class OfflineFetchError extends Error {
  readonly reason: 'version-mismatch' | 'network';

  constructor(reason: 'version-mismatch' | 'network', message: string) {
    super(message);
    this.name = 'OfflineFetchError';
    this.reason = reason;
  }
}

export function getCacheName(config: SwConfig): string {
  return `${config.cachePrefix}${config.version}`;
}

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') {
    return '/';
  }
  return pathname.replace(/\/+$/, '') || '/';
}

export function verifyHtmlBuildVersion(html: string, config: SwConfig): boolean {
  const buildMeta = `<meta name="fogapps-build" content="${config.version}"`;
  if (!html.includes(buildMeta)) {
    return false;
  }
  for (const entryAsset of config.entryAssets) {
    if (!html.includes(entryAsset)) {
      return false;
    }
  }
  return true;
}

function isJavaScriptMime(contentType: string): boolean {
  return contentType.includes('javascript') || contentType.includes('ecmascript');
}

async function validateAndPrepareResponse(
  entry: OfflineAssetEntry,
  response: Response,
  config: SwConfig,
): Promise<Response> {
  if (response.redirected) {
    throw new OfflineFetchError('version-mismatch', `Unexpected redirect for ${entry.url}`);
  }
  if (response.status === 404 && entry.kind === 'asset') {
    throw new OfflineFetchError('version-mismatch', `Asset ${entry.url} no longer exists (404)`);
  }
  if (!response.ok || response.status !== 200) {
    throw new OfflineFetchError('network', `HTTP ${response.status} while fetching ${entry.url}`);
  }

  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();

  if (entry.kind === 'html') {
    if (!contentType.includes('text/html')) {
      throw new OfflineFetchError('version-mismatch', `Unexpected content type for ${entry.url}`);
    }
    const html = await response.text();
    if (!verifyHtmlBuildVersion(html, config)) {
      throw new OfflineFetchError(
        'version-mismatch',
        `HTML build version mismatch for ${entry.url}`,
      );
    }
    return new Response(html, {
      status: 200,
      statusText: 'OK',
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  }

  if (entry.kind === 'asset') {
    if (entry.url.endsWith('.js') || entry.url.endsWith('.mjs')) {
      if (!isJavaScriptMime(contentType)) {
        throw new OfflineFetchError(
          'version-mismatch',
          `Unexpected MIME type "${contentType || 'missing'}" for JS asset ${entry.url}`,
        );
      }
      return response;
    }
    if (entry.url.endsWith('.css')) {
      if (!contentType.includes('text/css')) {
        throw new OfflineFetchError(
          'version-mismatch',
          `Unexpected MIME type "${contentType || 'missing'}" for CSS asset ${entry.url}`,
        );
      }
      return response;
    }
    if (contentType.includes('text/html')) {
      throw new OfflineFetchError(
        'version-mismatch',
        `Received HTML instead of asset for ${entry.url}`,
      );
    }
    return response;
  }

  if (entry.url.endsWith('.webmanifest')) {
    if (contentType.includes('text/html')) {
      throw new OfflineFetchError('version-mismatch', `Received HTML for ${entry.url}`);
    }
    const text = await response.text();
    try {
      const parsed = JSON.parse(text) as { start_url?: unknown };
      if (typeof parsed.start_url !== 'string') {
        throw new Error('Missing start_url');
      }
    } catch {
      throw new OfflineFetchError('version-mismatch', `Invalid webmanifest at ${entry.url}`);
    }
    return new Response(text, {
      status: 200,
      statusText: 'OK',
      headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
    });
  }

  if (entry.url.endsWith('.png') && !contentType.includes('image/png')) {
    throw new OfflineFetchError('network', `Unexpected content type for ${entry.url}`);
  }

  if (entry.url.endsWith('.svg') && !contentType.includes('image/svg+xml')) {
    throw new OfflineFetchError('network', `Unexpected content type for ${entry.url}`);
  }

  return response;
}

async function safeOpenCache(env: SwEnv, cacheName: string): Promise<SwCacheLike | null> {
  try {
    return await env.caches.open(cacheName);
  } catch {
    return null;
  }
}

async function safeCacheMatch(
  cache: SwCacheLike | null,
  key: string,
): Promise<Response | undefined> {
  if (!cache) return undefined;
  try {
    return await cache.match(key);
  } catch {
    return undefined;
  }
}

async function safeCachePut(
  cache: SwCacheLike | null,
  key: string,
  response: Response,
): Promise<void> {
  if (!cache) return;
  try {
    await cache.put(key, response);
  } catch {
    // Ignore storage/quota write failures during runtime pass-through.
  }
}

async function broadcast(env: SwEnv, message: SwToClientMessage): Promise<void> {
  try {
    const clients = await env.clients.matchAll({ includeUncontrolled: true, type: 'window' });
    for (const client of clients) {
      client.postMessage(message);
    }
  } catch {
    // Ignore client messaging failures while closing/starting tabs.
  }
}

export async function auditOfflineCache(
  env: SwEnv,
  config: SwConfig,
): Promise<OfflineAuditResult> {
  const totalFiles = config.assets.length;
  const totalBytes = config.assets.reduce((sum, entry) => sum + entry.bytes, 0);
  const cache = await safeOpenCache(env, getCacheName(config));

  if (!cache) {
    return {
      version: config.version,
      ready: false,
      cachedFiles: 0,
      totalFiles,
      cachedBytes: 0,
      totalBytes,
      missingCount: totalFiles,
    };
  }

  let cachedFiles = 0;
  let cachedBytes = 0;

  for (const entry of config.assets) {
    const match = await safeCacheMatch(cache, entry.url);
    if (match) {
      cachedFiles += 1;
      cachedBytes += entry.bytes;
    }
  }

  const missingCount = totalFiles - cachedFiles;

  return {
    version: config.version,
    ready: missingCount === 0 && totalFiles > 0,
    cachedFiles,
    totalFiles,
    cachedBytes,
    totalBytes,
    missingCount,
  };
}

export async function populateOfflineCache(
  env: SwEnv,
  config: SwConfig,
  concurrency = 4,
): Promise<OfflineAuditResult> {
  const cache = await env.caches.open(getCacheName(config));
  const totalFiles = config.assets.length;
  const totalBytes = config.assets.reduce((sum, entry) => sum + entry.bytes, 0);

  let completedFiles = 0;
  let completedBytes = 0;
  const missing: OfflineAssetEntry[] = [];

  for (const entry of config.assets) {
    const existing = await cache.match(entry.url);
    if (existing) {
      completedFiles += 1;
      completedBytes += entry.bytes;
    } else {
      missing.push(entry);
    }
  }

  await broadcast(env, {
    type: 'OFFLINE_PROGRESS',
    version: config.version,
    completedFiles,
    totalFiles,
    completedBytes,
    totalBytes,
  });

  let cursor = 0;
  let firstError: OfflineFetchError | null = null;

  async function worker() {
    while (!firstError) {
      const idx = cursor++;
      if (idx >= missing.length) return;
      const entry = missing[idx];

      try {
        const res = await env.fetch(entry.url, {
          cache: entry.kind === 'asset' ? 'default' : 'no-cache',
        });
        const validated = await validateAndPrepareResponse(entry, res, config);
        await cache.put(entry.url, validated);
        completedFiles += 1;
        completedBytes += entry.bytes;
        await broadcast(env, {
          type: 'OFFLINE_PROGRESS',
          version: config.version,
          completedFiles,
          totalFiles,
          completedBytes,
          totalBytes,
        });
      } catch (err) {
        if (!firstError) {
          firstError =
            err instanceof OfflineFetchError
              ? err
              : new OfflineFetchError(
                  'network',
                  err instanceof Error ? err.message : `Failed to fetch ${entry.url}`,
                );
        }
        return;
      }
    }
  }

  const workerCount = Math.min(Math.max(1, concurrency), Math.max(1, missing.length));
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  if (firstError) {
    const failure: OfflineFetchError = firstError;
    await broadcast(env, {
      type: 'OFFLINE_ERROR',
      version: config.version,
      reason: failure.reason,
      message: failure.message,
      completedFiles,
      totalFiles,
      completedBytes,
      totalBytes,
    });
    throw failure;
  }

  const audit = await auditOfflineCache(env, config);
  if (!audit.ready) {
    const incomplete = new OfflineFetchError(
      'network',
      `Offline cache incomplete (${audit.missingCount} files missing).`,
    );
    await broadcast(env, {
      type: 'OFFLINE_ERROR',
      version: config.version,
      reason: 'network',
      message: incomplete.message,
      completedFiles: audit.cachedFiles,
      totalFiles: audit.totalFiles,
      completedBytes: audit.cachedBytes,
      totalBytes: audit.totalBytes,
    });
    throw incomplete;
  }

  await broadcast(env, {
    type: 'OFFLINE_READY',
    version: config.version,
    totalFiles: audit.totalFiles,
    totalBytes: audit.totalBytes,
  });

  return audit;
}

export async function handleActivate(env: SwEnv, config: SwConfig): Promise<void> {
  const activeCache = getCacheName(config);
  const keys = await env.caches.keys();
  await Promise.all(
    keys
      .filter((key) => key.startsWith(config.cachePrefix) && key !== activeCache)
      .map((key) => env.caches.delete(key)),
  );
  await env.clients.claim();
}

export function createSwController(env: SwEnv, config: SwConfig) {
  const routeSet = new Set(config.routes.map(normalizePathname));
  const assetByUrl = new Map<string, OfflineAssetEntry>(
    config.assets.map((entry) => [entry.url, entry]),
  );
  const cacheName = getCacheName(config);
  let repairInFlight: Promise<OfflineAuditResult> | null = null;

  function runRepair(): Promise<OfflineAuditResult> {
    if (!repairInFlight) {
      repairInFlight = populateOfflineCache(env, config).finally(() => {
        repairInFlight = null;
      });
    }
    return repairInFlight;
  }

  function onInstall(): Promise<OfflineAuditResult> {
    return populateOfflineCache(env, config);
  }

  function onActivate(): Promise<void> {
    return handleActivate(env, config);
  }

  async function serveCanonicalNavigation(
    entry: OfflineAssetEntry,
  ): Promise<Response> {
    const cache = await safeOpenCache(env, cacheName);
    const cached = await safeCacheMatch(cache, entry.url);
    if (cached) {
      return cached;
    }

    try {
      const res = await env.fetch(entry.url, { cache: 'no-cache' });
      let validated: Response | null = null;
      try {
        validated = await validateAndPrepareResponse(entry, res.clone(), config);
      } catch {
        validated = null;
      }

      if (validated) {
        await safeCachePut(cache, entry.url, validated.clone());
        return validated;
      }

      // Response did not match this SW version (e.g., server deployed v2).
      // Do not pollute this version's cache: prefer a usable same-version shell
      // if still cached, otherwise pass through the live online response.
      const homeShell = entry.url !== '/' ? await safeCacheMatch(cache, '/') : undefined;
      if (homeShell) {
        return homeShell;
      }
      return res;
    } catch {
      const homeFallback = await safeCacheMatch(cache, '/');
      if (homeFallback) {
        return homeFallback;
      }
      return new Response('Offline cache unavailable.', {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }
  }

  async function serveManifestSubresource(
    request: Request,
    entry: OfflineAssetEntry,
  ): Promise<Response> {
    const cache = await safeOpenCache(env, cacheName);
    const cached = await safeCacheMatch(cache, entry.url);
    if (cached) {
      return cached;
    }

    const res = await env.fetch(request);
    try {
      const validated = await validateAndPrepareResponse(entry, res.clone(), config);
      await safeCachePut(cache, entry.url, validated);
    } catch {
      // Do not pollute cache or fail a live online response on validation/quota errors.
    }
    return res;
  }

  function onFetch(request: Request): Promise<Response> | null {
    if (request.method !== 'GET') {
      return null;
    }

    let url: URL;
    try {
      url = new URL(request.url);
    } catch {
      return null;
    }

    // Bypass all cross-origin requests (including explicit remote JWKS fetches).
    if (url.origin !== env.origin) {
      return null;
    }

    if (request.mode === 'navigate') {
      const normalized = normalizePathname(url.pathname);
      if (routeSet.has(normalized)) {
        const entry = assetByUrl.get(normalized);
        if (!entry) return null;
        return serveCanonicalNavigation(entry);
      }

      // Unknown path: pass through to network online for real Cloudflare 404,
      // and return status 404 HTML when offline so NotFoundPage renders locally.
      return env.fetch(request).catch(async () => {
        const cache = await safeOpenCache(env, cacheName);
        const homeFallback = await safeCacheMatch(cache, '/');
        if (homeFallback) {
          const html = await homeFallback.text();
          return new Response(html, {
            status: 404,
            statusText: 'Not Found',
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        }
        return new Response('<!doctype html><title>404</title><h1>Tool not found</h1>', {
          status: 404,
          statusText: 'Not Found',
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      });
    }

    // Closed-manifest subresources only; never cache arbitrary URLs or query-string variants.
    if (url.search) {
      return null;
    }
    const entry = assetByUrl.get(url.pathname);
    if (!entry || entry.kind === 'html') {
      return null;
    }

    return serveManifestSubresource(request, entry);
  }

  async function onMessage(
    data: unknown,
    replyPort?: { postMessage(message: unknown): void },
  ): Promise<void> {
    if (!data || typeof data !== 'object' || !('type' in data)) {
      return;
    }
    const message = data as ClientToSwMessage;

    if (message.type === 'GET_OFFLINE_STATUS') {
      const status = await auditOfflineCache(env, config);
      const reply: SwToClientMessage = { type: 'OFFLINE_STATUS', ...status };
      if (replyPort) {
        replyPort.postMessage(reply);
      } else {
        await broadcast(env, reply);
      }
      return;
    }

    if (message.type === 'REPAIR_OFFLINE_CACHE') {
      try {
        const status = await runRepair();
        if (replyPort) {
          replyPort.postMessage({ type: 'OFFLINE_STATUS', ...status } satisfies SwToClientMessage);
        }
      } catch {
        const status = await auditOfflineCache(env, config);
        if (replyPort) {
          replyPort.postMessage({ type: 'OFFLINE_STATUS', ...status } satisfies SwToClientMessage);
        }
      }
    }
  }

  return {
    onInstall,
    onActivate,
    onFetch,
    onMessage,
  };
}
