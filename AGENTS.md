# AGENTS.md — tools.fogapps.com

## Architecture Decision

Keep **Vite 7 + React 19 + TypeScript 5.9 + Tailwind CSS v4**, a single declarative tool registry (`src/tools/registry.ts`), 16-language code-split dictionaries (`src/i18n/*`), build-time static SEO generation (`vite.config.ts`), and a **native Service Worker** (`src/sw.ts` + `src/pwa/sw-core.ts`) deployed to Cloudflare Workers Static Assets (`wrangler.jsonc`).

### Why keep this stack
- **Payload and migration cost**: Entry JS and CSS stay compact while non-English locale dictionaries and all 12 tool workbenches load on demand. Tool-specific libraries dominate the offline bundle (`tokenizer.worker` ~1.64 MB gzipped, `@zenmux/rosetta-ai` ~140 KB, `TimeTool` ~80 KB). Replacing React would put all 12 workbenches through migration and revalidation without shrinking those dependencies.
- **Zero-backend fit**: The site has 208 flat canonical routes (16 locales × [hub + 12 tools]), no backend API, no auth, and a lightweight `pnpm verify` gate. Although meta-frameworks such as Astro or Next.js can be configured for static output and client transitions, adding their adapter, routing, and build layers brings extra migration and maintenance cost with no net benefit for this scope.
- **Native SW over Workbox/`vite-plugin-pwa`**: Normal visits do not register a Service Worker and keep standard HTTP lazy loading. Only installed/standalone users (`display-mode: standalone`, `appinstalled`, or existing enabled users) register `/sw.js`, which embeds one closed, content-versioned manifest generated directly from `dist/` in `closeBundle`. A single neutral versioned shell (`dist/offline-shell.html`, requested extensionless as `/offline-shell` to avoid Cloudflare `.html` 307 redirects) plus all `dist/assets/*` (tools, worker, and all 15 lazy locale chunks) supports offline cold starts on all 208 routes without caching 208 duplicate HTML files or flashing wrong-language homepage copy.

### When to re-evaluate
Revisit the framework choice only if product scope changes materially—for example:
1. Adding server-side APIs, user accounts, or persistent server data;
2. Growing beyond flat tool workbenches into a large multi-section documentation/content site where static HTML templating in `src/seo/site.ts` becomes a bottleneck;
3. Sharing a multi-app design system or routing contract that standardizes on a different framework.

## Internationalization & Routing Contract (16 Locales)

1. **Supported locales & URLs**: English (`en`) is unprefixed (`/` and `/<tool>`). The other 15 locales use lowercase path prefixes (`/zh-cn`, `/zh-tw`, `/ja`, `/ko`, `/es`, `/fr`, `/de`, `/pt-br`, `/ru`, `/it`, `/hi`, `/id`, `/vi`, `/tr`, `/ar`) with flat HTML output (`dist/<locale>.html` and `dist/<locale>/<tool>.html`—never `dist/en.html` and never `dist/<locale>/index.html`).
2. **BCP-47 & hreflang**: Use `zh-Hans` / `zh-Hant` (script priority over region), `pt-BR`, and `dir="rtl"` for `ar`. Every canonical page emits self-canonical plus 17 reciprocal `hreflang` links (`16` locales + `x-default` pointing to the unprefixed English version of the exact same route). `sitemap.xml` lists all 208 clean canonical URLs with zero query parameters.
3. **Priority & cross-site handoff**:
   - Explicit path prefix always controls displayed language and never gets overridden by conflicting `?lang=` or `localStorage`; conflicting `?lang=` on prefixed paths is stripped via `replaceState` while preserving other query params and hash without altering stored preference.
   - `fogapps:lang` stores an explicit `LocaleId`; Follow browser mode removes the key.
   - Static HTML emits clean canonical cross-site links (no `?lang=`). Hydrated English links append `?lang=en` (explicit) or `?lang=auto` (follow browser) so stale `localStorage` on `fogapps.com` cannot override English.
4. **Code splitting & dictionary boundary**:
   - Client runtime files (`src/main.tsx`, `src/App.tsx`, UI components) must NEVER import `src/i18n/all-messages.ts` or `src/seo/site.ts`. Import pure URL helpers from `src/seo/urls.ts` and load non-English packs dynamically via `src/i18n/loader.ts`.
   - `AppMessages` (`src/i18n/messages/en.ts`) composes `ShellMessages` (shell, hub, category, catalog/SEO, PWA, and error copy) with domain-split workbench dictionaries (`src/i18n/workbenches/{core,ai,crypto}/<locale>.ts`) so each non-English locale bundles into one self-contained lazy chunk. Keep `src/lib/*` business logic free of UI copy by returning typed diagnostic codes + params (e.g., `Base64Error`, `MessagesValidationError`, `SchemaWarningItem`, `RecordDiagnostic`, `ClaimCheckItem`, `decomposeDuration`), and never use binary `locale === 'zh'` checks, `StableText`, or post-hoc string `.replace()` translation in components.
   - Keep active tool state mounted across language switches (key `ToolLoadErrorBoundary` and memoize `ActiveView` by `activeToolId` + `retryNonce`, never by `pathname`).
   - Keep code blocks, technical badges, URLs, tokens, and hex/JSON/YAML/TOML editors explicitly `dir="ltr"` even when the document is `dir="rtl"`.

## Development Invariants

1. **Single-source tool registry**: Add or update structural tool definitions in `src/tools/registry.ts`, catalog copy in `src/i18n/messages/*.ts`, and lazy loaders in `src/tools/views.ts`. All 208 static HTML routes, `sitemap.xml`, `robots.txt`, closed SW route allowlist, and ID-only preferences derive automatically from this registry.
2. **Pure logic, thin UI**: Put parsing, crypto, conversion, preferences, i18n resolution, and PWA/SW state machines in `src/lib/*`, `src/i18n/*`, and `src/pwa/*`. Write function-style Vitest unit tests (`test(...)` / `it(...)`, no test classes).
3. **No internal cache-management UI in the product**:
   - Never expose manual offline-preparation buttons, cache download progress indicators, cache-readiness pills, manual cache-retry buttons, or cache/storage diagnostic banners in public UI.
   - Public PWA UI is strictly limited to standard install opportunities (`beforeinstallprompt` / iOS Home Screen guide), normal tool load error recovery (`ToolLoadErrorBoundary`), and non-interruptive update notices.
4. **Lazy normal browsing + silent offline bundle for installed users**:
   - Do not register `/sw.js` on normal first-time visits; keep standard on-demand HTTP lazy loading.
   - Silently register, audit, and repair `/sw.js` only for standalone launches (including iOS), `appinstalled`, or previously enabled users; if background caching fails, recover silently on next launch or reconnect (`online`) without surfacing debug UI.
   - `closeBundle` generates one content-addressed `buildVersion`, stamps `<meta name="fogapps-build" content="..." />` into built HTML and `dist/offline-shell.html`, embeds extensionless `/offline-shell` (never `/offline-shell.html`), all 208 canonical routes, all `dist/assets/*` (including all 15 lazy locale chunks and `tokenizer.worker`), manifest, and icons into `dist/sw.js`, and excludes `/404.html` from required install entries.
   - Never cache unhashed HTML without verifying `fogapps-build` and entry asset URLs match the SW version, and never cache JS/CSS responses with non-matching MIME types.
5. **Non-interruptive native updates**:
   - Never call `skipWaiting()` and never auto-reload pages.
   - Keep new versions in native `waiting` until all site tabs/windows close and reopen.
   - Wrap lazy tool views in `ToolLoadErrorBoundary` with a fresh lazy retry loader and reload fallback.
6. **Privacy & network boundary**:
   - Never persist tool inputs, outputs, tokens, keys, or search queries to `localStorage`, `sessionStorage`, `IndexedDB`, URLs, or Cache Storage.
   - Only `fogapps:lang` and `fogapps:prefs` (validated `ToolId[]` favorites/recents and `offlineOptIn` boolean) may be stored in `localStorage`.
   - Zero third-party scripts, analytics, ads, external translation APIs, or external web fonts.
   - The sole remote runtime request is the explicit "Fetch JWKS URL" action in `src/components/jwt/InspectVerifyTab.tsx` (using `cache: 'no-store'`). The SW must completely bypass cross-origin and non-`GET` requests and never cache remote JWKS responses.
7. **UI, accessibility, and controls**:
   - Preserve the pixel / neo-brutalist styling (`src/index.css`), mobile safe-area insets (`viewport-fit=cover`, `min-h-dvh`, `.safe-top/.safe-x/.safe-bottom` on outer wrappers), and RTL logical spacing.
   - Use `LanguageSwitcher` (pixel globe + Follow browser + native names, no flags) and shared `PixelSelect`, `PixelCombobox`, and `PixelCheckbox` from `src/components/PixelControls.tsx` for all dropdowns, free-form suggestion inputs, and checkboxes. Do not introduce raw `<select>`, `<datalist>`, unstyled checkboxes, or heavy multi-component UI suites.
   - Never nest `<button>` inside `<a>` (use `<article>` + sibling `<button>` for card actions).

## Verification & Deployment

- Run `pnpm verify` (`pnpm typecheck && pnpm test && pnpm build && pnpm verify:dist`) before finalizing changes.
- `scripts/verify-dist.mjs` enforces all 208 localized static HTML pages, 17 reciprocal `hreflang` links, 15 distinct lazy locale chunks (`modulepreload` and zero main-entry leak), `sitemap.xml`, `robots.txt`, real localized-boot `404.html`, neutral `dist/offline-shell.html` referenced extensionless as `/offline-shell`, manifest + PNG icon dimensions, `fogapps-build` version sync, closed SW asset coverage (`dist/assets/*` 100% included), no `/404.html` in required SW assets, and no `skipWaiting`.
- For changes to loading, routing, i18n, or offline behavior, test `pnpm preview` on a fresh local origin. Check that first visits skip heavy chunks and unused locale packs, installed sessions run localized deep links offline, language switches preserve unsaved tool input, and upgrades preserve unsaved input across open tabs.
- Keep CI lightweight: no headless browser test suite in GitHub Actions; preserve `.github/workflows/deploy.yml` and Cloudflare Workers Static Assets (`wrangler.jsonc`).
