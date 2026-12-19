import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import {
  generateRobotsTxt,
  generateSitemapXml,
  getPublicPaths,
  renderRouteHtml,
} from './src/seo/site';

function seoStaticRoutesPlugin(): Plugin {
  let outDir = 'dist';

  return {
    name: 'fogapps-tools-seo-static-routes',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) {
        return;
      }

      const templateHtml = fs.readFileSync(indexPath, 'utf8');

      for (const routePath of getPublicPaths()) {
        const html = renderRouteHtml(templateHtml, routePath);
        const filename = routePath === '/' ? 'index.html' : `${routePath.slice(1)}.html`;
        fs.writeFileSync(path.join(outDir, filename), html, 'utf8');
      }

      fs.writeFileSync(path.join(outDir, '404.html'), renderRouteHtml(templateHtml, '/404'), 'utf8');
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), generateSitemapXml(), 'utf8');
      fs.writeFileSync(path.join(outDir, 'robots.txt'), generateRobotsTxt(), 'utf8');
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://127.0.0.1');
        const pathname = url.pathname;

        if (pathname === '/') {
          next();
          return;
        }

        // Serve exact existing static files (e.g., /sitemap.xml, /robots.txt, /assets/*)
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
  plugins: [react(), tailwindcss(), seoStaticRoutesPlugin()],
});
