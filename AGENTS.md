# AGENTS.md — tools.fogapps.com

## Architecture Decision

Keep **Vite 7 + React 19 + TypeScript 5.9 + Tailwind CSS v4**, a single declarative tool registry (`src/tools/registry.ts`), build-time static SEO route generation (`vite.config.ts`), and a **native Service Worker** (`src/sw.ts` + `src/pwa/sw-core.ts`) deployed to Cloudflare Workers Static Assets (`wrangler.jsonc`).

### Why keep this stack
- **Payload and migration cost**: At the PWA rollout, entry JS and CSS totaled ~96 KB gzipped. Tool-specific libraries dominated the offline bundle (`tokenizer.worker` ~1.64 MB gzipped, `@zenmux/rosetta-ai` ~140 KB, `TimeTool` ~80 KB). Replacing React would put all 12 workbenches through migration and revalidation without shrinking those dependencies.
- **Zero-backend fit**: The site has 13 flat canonical routes (`/` + 12 tools), no backend API, no auth, and a lightweight `pnpm verify` gate. Although meta-frameworks such as Astro or Next.js can be configured for static output and client transitions, adding their adapter, routing, and build layers brings extra migration and maintenance cost with no net benefit for this scope.
- **Native SW over Workbox/`vite-plugin-pwa`**: Normal visits do not register a Service Worker and keep standard HTTP lazy loading. Only installed/standalone users (`display-mode: standalone`, `appinstalled`, or existing enabled users) register `/sw.js`, which embeds one closed, content-versioned manifest generated directly from `dist/` in `closeBundle`. A small native SW keeps cache verification, non-redirected HTML checks, real-404 preservation, and `waiting`-only updates explicit and directly testable in Vitest.

### When to re-evaluate
Revisit the framework choice only if product scope changes materially—for example:
1. Adding server-side APIs, user accounts, or persistent server data;
2. Growing beyond flat tool workbenches into a large multi-section documentation/content site where static HTML templating in `src/seo/site.ts` becomes a bottleneck;
3. Sharing a multi-app design system or routing contract that standardizes on a different framework.

## Development Invariants

1. **Single-source tool registry**: Add or update tools in `src/tools/registry.ts` and map lazy loaders in `src/tools/views.ts`. Static HTML routes, `sitemap.xml`, `robots.txt`, closed SW manifest routes, and ID-only preferences derive automatically from this registry.
2. **Pure logic, thin UI**: Put parsing, crypto, conversion, preferences, and PWA/SW state machines in `src/lib/*` and `src/pwa/*`. Write function-style Vitest unit tests (`test(...)` / `it(...)`, no test classes).
3. **No internal cache-management UI in the product**:
   - Never expose manual offline-preparation buttons, cache download progress indicators, cache-readiness pills, manual cache-retry buttons, or cache/storage diagnostic banners in public UI.
   - Public PWA UI is strictly limited to standard install opportunities (`beforeinstallprompt` / iOS Home Screen guide), normal tool load error recovery (`ToolLoadErrorBoundary`), and non-interruptive update notices.
4. **Lazy normal browsing + silent offline bundle for installed users**:
   - Do not register `/sw.js` on normal first-time visits; keep standard on-demand HTTP lazy loading.
   - Silently register, audit, and repair `/sw.js` only for standalone launches (including iOS), `appinstalled`, or previously enabled users; if background caching fails, recover silently on next launch or reconnect (`online`) without surfacing debug UI.
   - `closeBundle` generates one content-addressed `buildVersion`, stamps `<meta name="fogapps-build" content="..." />` into built HTML, collects all `dist/assets/*`, canonical routes, manifest, and icons into the closed manifest embedded in `dist/sw.js`, and excludes `/404.html` from required install entries (Cloudflare `auto-trailing-slash` / `404-page` behavior).
   - Never cache unhashed HTML without verifying `fogapps-build` and entry asset URLs match the SW version, and never cache JS/CSS responses with non-matching MIME types.
5. **Non-interruptive native updates**:
   - Never call `skipWaiting()` and never auto-reload pages.
   - Keep new versions in native `waiting` until all site tabs/windows close and reopen.
   - Wrap lazy tool views in `ToolLoadErrorBoundary` with a fresh lazy retry loader and reload fallback.
6. **Privacy & network boundary**:
   - Never persist tool inputs, outputs, tokens, keys, or search queries to `localStorage`, `sessionStorage`, `IndexedDB`, URLs, or Cache Storage.
   - Only `fogapps:lang` and `fogapps:prefs` (validated `ToolId[]` favorites/recents and `offlineOptIn` boolean) may be stored in `localStorage`.
   - Zero third-party scripts, analytics, ads, or external web fonts.
   - The sole remote runtime request is the explicit "Fetch JWKS URL" action in `src/components/jwt/InspectVerifyTab.tsx` (using `cache: 'no-store'`). The SW must completely bypass cross-origin and non-`GET` requests and never cache remote JWKS responses.
7. **UI, accessibility, and bilingual parity**:
   - Preserve the pixel / neo-brutalist styling (`src/index.css`), mobile safe-area insets (`viewport-fit=cover`, `min-h-dvh`, `.safe-top/.safe-x/.safe-bottom` on outer wrappers), and full EN/中文 copy parity.
   - Use shared `PixelSelect` (built on `@radix-ui/react-select`), `PixelCombobox`, and `PixelCheckbox` from `src/components/PixelControls.tsx` for all dropdowns, free-form suggestion inputs, and checkboxes. Do not introduce raw `<select>`, `<datalist>`, unstyled checkboxes, or heavy multi-component UI suites.
   - Never nest `<button>` inside `<a>` (use `<article>` + sibling `<button>` for card actions).

## Verification & Deployment

- Run `pnpm verify` (`pnpm typecheck && pnpm test && pnpm build && pnpm verify:dist`) before finalizing changes.
- `scripts/verify-dist.mjs` enforces canonical static HTML, `sitemap.xml`, `robots.txt`, real `404.html`, manifest + PNG icon dimensions, `fogapps-build` version sync, closed SW asset coverage (`dist/assets/*` 100% included), no `/404.html` in required SW assets, and no `skipWaiting`.
- For changes to loading, routing, or offline behavior, test `pnpm preview` on a fresh local origin. Check that first visits skip heavy chunks, installed sessions run tools from offline deep links, and upgrades preserve unsaved input across open tabs. Use a narrow viewport and check both languages.
- Keep CI lightweight: no headless browser test suite in GitHub Actions; preserve `.github/workflows/deploy.yml` and Cloudflare Workers Static Assets (`wrangler.jsonc`).
