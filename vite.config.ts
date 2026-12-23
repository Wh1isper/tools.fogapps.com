import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { build as viteBuild, defineConfig, type Plugin } from 'vite';
import type { OfflineAssetEntry, SwConfig } from './src/pwa/types';
import {
  generateRobotsTxt,
  generateSitemapXml,
  getPublicPaths,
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

  return {
    name: 'fogapps-tools-seo-and-pwa',
    configResolved(config) {
      rootDir = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) {
        return;
      }

      const templateHtml = fs.readFileSync(indexPath, 'utf8');
      const publicPaths = getPublicPaths();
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

      // Deterministic content-addressed build version across HTML, assets, static icons/manifest, and SW logic.
      const hasher = crypto.createHash('sha256');
      for (const routePath of publicPaths) {
        hasher.update(`route:${routePath}\n`);
        hasher.update(renderRouteHtml(templateHtml, routePath));
      }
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

      const manifestEntries: OfflineAssetEntry[] = [];

      for (const routePath of publicPaths) {
        const html = renderRouteHtml(templateHtml, routePath, buildVersion);
        const filename = routePath === '/' ? 'index.html' : `${routePath.slice(1)}.html`;
        fs.writeFileSync(path.join(outDir, filename), html, 'utf8');
        manifestEntries.push({
          url: routePath,
          bytes: gzipSize(html),
          kind: 'html',
        });
      }

      fs.writeFileSync(
        path.join(outDir, '404.html'),
        renderRouteHtml(templateHtml, '/404', buildVersion),
        'utf8',
      );
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), generateSitemapXml(), 'utf8');
      fs.writeFileSync(path.join(outDir, 'robots.txt'), generateRobotsTxt(), 'utf8');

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
        entryAssets,
        routes: publicPaths,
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

        // Serve exact existing static files (e.g., /sitemap.xml, /robots.txt, /sw.js, /assets/*)
        const exactFile = path.join(outDir, pathname.slice(1));
        if (fs.existsSync(exactFile) && fs.statSync(exactFile).isFile()) {
          next();
          return;
        }

        // Mirror Cloudflare auto-trailing-slash: /base64 -> base64.html, /base64/ -> 307 /base64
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
