import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { build as viteBuild, defineConfig, type Plugin } from 'vite';
import { SUPPORTED_LOCALES, isNonEnglishLocaleId, type LocaleId } from './src/i18n/locale';
import type { OfflineAssetEntry, SwConfig } from './src/pwa/types';
import {
  OFFLINE_SHELL_URL,
  generateRobotsTxt,
  generateSitemapXml,
  getPublicRoutes,
  renderNotFoundHtml,
  renderOfflineShellHtml,
  renderRouteHtml,
} from './src/seo/site';

function listFilesRecursive(dir: string, baseDir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(full, baseDir));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, full).split(path.sep).join('/');
      results.push(`/${rel}`);
    }
  }
  return results.sort();
}

function extractEntryAssets(templateHtml: string): string[] {
  const urls = new Set<string>();
  const attrRe = /\b(?:src|href)="(\/assets\/[^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = attrRe.exec(templateHtml)) !== null) {
    urls.add(match[1]);
  }
  return Array.from(urls).sort();
}

function gzipSize(content: Buffer | string): number {
  return zlib.gzipSync(content).length;
}

function seoAndPwaBuildPlugin(): Plugin {
  let rootDir = process.cwd();
  let outDir = 'dist';
  let isBuild = false;
  const localeChunks = new Map<LocaleId, string>();

  return {
    name: 'fogapps-tools-seo-and-pwa',
    configResolved(config) {
      rootDir = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
      isBuild = config.command === 'build';
    },
    generateBundle(_options, bundle) {
      localeChunks.clear();
      for (const output of Object.values(bundle)) {
        if (output.type !== 'chunk' || !output.facadeModuleId) continue;
        const normalizedId = output.facadeModuleId.split(path.sep).join('/');
        const match = normalizedId.match(/\/src\/i18n\/messages\/([a-z-]+)\.ts$/);
        if (match && isNonEnglishLocaleId(match[1])) {
          localeChunks.set(match[1], `/${output.fileName}`);
        }
      }
    },
    async closeBundle() {
      if (!isBuild) {
        return;
      }
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) {
        return;
      }

      const expectedNonEnCount = SUPPORTED_LOCALES.length - 1;
      if (localeChunks.size !== expectedNonEnCount) {
        throw new Error(
          `Expected ${expectedNonEnCount} lazy locale chunks in dist/assets, found ${localeChunks.size}. Ensure ALL_MESSAGES is not imported from client runtime code.`,
        );
      }

      const templateHtml = fs.readFileSync(indexPath, 'utf8');
      const publicRoutes = getPublicRoutes();
      const entryAssets = extractEntryAssets(templateHtml);
      if (entryAssets.length === 0) {
        throw new Error('Could not extract built /assets/* entry URLs from dist/index.html');
      }

      const assetUrls = listFilesRecursive(path.join(outDir, 'assets'), outDir);
      const staticUrls = [
        '/favicon.svg',
        '/manifest.webmanifest',
        ...listFilesRecursive(path.join(outDir, 'icons'), outDir),
      ].filter((url) => fs.existsSync(path.join(outDir, url.slice(1))));

      // Deterministic content-addressed build version across HTML routes, neutral offline shell,
      // all built assets (including lazy locale chunks & worker), static icons/manifest, and SW code.
      const hasher = crypto.createHash('sha256');
      for (const route of publicRoutes) {
        const preloadChunk = route.locale === 'en' ? undefined : localeChunks.get(route.locale);
        hasher.update(`route:${route.path}\n`);
        hasher.update(renderRouteHtml(templateHtml, route.locale, route.toolId, { preloadChunk }));
      }
      hasher.update(`shell:${OFFLINE_SHELL_URL}\n`);
      hasher.update(renderOfflineShellHtml(templateHtml));
      for (const url of [...assetUrls, ...staticUrls]) {
        hasher.update(`file:${url}\n`);
        hasher.update(fs.readFileSync(path.join(outDir, url.slice(1))));
      }
      for (const swSource of ['src/sw.ts', 'src/pwa/sw-core.ts', 'src/pwa/types.ts']) {
        const full = path.join(rootDir, swSource);
        if (fs.existsSync(full)) {
          hasher.update(`sw:${swSource}\n`);
          hasher.update(fs.readFileSync(full));
        }
      }
      const buildVersion = hasher.digest('hex').slice(0, 16);

      // Write all 208 canonical localized HTML pages (16 locales x [hub + 12 tools]).
      for (const route of publicRoutes) {
        const preloadChunk = route.locale === 'en' ? undefined : localeChunks.get(route.locale);
        const html = renderRouteHtml(templateHtml, route.locale, route.toolId, {
          buildVersion,
          preloadChunk,
        });
        const targetPath = path.join(outDir, route.file);
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
        fs.writeFileSync(targetPath, html, 'utf8');
      }

      const offlineShellHtml = renderOfflineShellHtml(templateHtml, buildVersion);
      fs.writeFileSync(path.join(outDir, 'offline-shell.html'), offlineShellHtml, 'utf8');
      fs.writeFileSync(
        path.join(outDir, '404.html'),
        renderNotFoundHtml(templateHtml, buildVersion),
        'utf8',
      );
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), generateSitemapXml(), 'utf8');
      fs.writeFileSync(path.join(outDir, 'robots.txt'), generateRobotsTxt(), 'utf8');

      // Closed offline manifest: 1 neutral versioned shell + all dist/assets/* (tools, worker,
      // 15 locale chunks) + static icons/manifest. Never includes 404.html.
      const manifestEntries: OfflineAssetEntry[] = [
        {
          url: OFFLINE_SHELL_URL,
          bytes: gzipSize(offlineShellHtml),
          kind: 'html',
        },
      ];
      for (const url of assetUrls) {
        const bytes = gzipSize(fs.readFileSync(path.join(outDir, url.slice(1))));
        manifestEntries.push({ url, bytes, kind: 'asset' });
      }
      for (const url of staticUrls) {
        const bytes = gzipSize(fs.readFileSync(path.join(outDir, url.slice(1))));
        manifestEntries.push({ url, bytes, kind: 'static' });
      }

      const swConfig: SwConfig = {
        version: buildVersion,
        cachePrefix: 'fogapps-offline-',
        shellUrl: OFFLINE_SHELL_URL,
        entryAssets,
        routes: publicRoutes.map((route) => route.path),
        assets: manifestEntries,
      };

      await viteBuild({
        configFile: false,
        root: rootDir,
        publicDir: false,
        logLevel: 'silent',
        define: {
          __SW_CONFIG__: JSON.stringify(swConfig),
        },
        build: {
          outDir,
          emptyOutDir: false,
          sourcemap: false,
          minify: 'esbuild',
          lib: {
            entry: path.resolve(rootDir, 'src/sw.ts'),
            formats: ['iife'],
            name: 'FogappsSw',
            fileName: () => 'sw.js',
          },
        },
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://127.0.0.1');
        const pathname = url.pathname;

        if (pathname === '/sw.js') {
          res.setHeader('Cache-Control', 'no-cache');
        }
        if (pathname === '/manifest.webmanifest') {
          res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
        }

        if (pathname === '/') {
          next();
          return;
        }

        // Mirror Cloudflare auto-trailing-slash: strip `.html` extension with 307 redirect
        // (e.g. /offline-shell.html -> 307 /offline-shell, /base64.html -> 307 /base64).
        if (pathname.endsWith('.html') && pathname !== '/404.html') {
          const exactHtmlFile = path.join(outDir, pathname.slice(1));
          if (fs.existsSync(exactHtmlFile) && fs.statSync(exactHtmlFile).isFile()) {
            const cleanPath =
              pathname === '/index.html' ? '/' : pathname.slice(0, -'.html'.length);
            res.statusCode = 307;
            res.setHeader('Location', cleanPath + url.search);
            res.end();
            return;
          }
        }

        // Serve exact existing non-HTML static files (e.g., /sitemap.xml, /robots.txt, /sw.js, /assets/*)
        const exactFile = path.join(outDir, pathname.slice(1));
        if (fs.existsSync(exactFile) && fs.statSync(exactFile).isFile()) {
          next();
          return;
        }

        // Mirror Cloudflare auto-trailing-slash:
        // /offline-shell -> offline-shell.html, /base64 -> base64.html, /ja -> ja.html, /ja/base64 -> ja/base64.html, trailing slash -> 307
        const normalized = pathname.replace(/\/+$/, '');
        const candidateHtml = path.join(outDir, `${normalized.slice(1)}.html`);
        if (fs.existsSync(candidateHtml) && fs.statSync(candidateHtml).isFile()) {
          if (pathname.endsWith('/')) {
            res.statusCode = 307;
            res.setHeader('Location', normalized + url.search);
            res.end();
            return;
          }
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(fs.readFileSync(candidateHtml, 'utf8'));
          return;
        }

        // Mirror Cloudflare not_found_handling: "404-page"
        const notFoundHtml = path.join(outDir, '404.html');
        if (fs.existsSync(notFoundHtml)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(fs.readFileSync(notFoundHtml, 'utf8'));
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seoAndPwaBuildPlugin()],
});
