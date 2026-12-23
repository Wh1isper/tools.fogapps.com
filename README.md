# tools.fogapps.com

Local-only developer utilities by [Wh1isper](https://fogapps.com). Convert data and request formats, inspect captured logs, or work with text, time, IDs and keys directly in your browser. No account or API key is required.

## Included Tools

- **Base64 Workbench (`/base64`)**: RFC 4648 Standard & URL-Safe encoding/decoding for UTF-8 text, Hex bytes, files, and Data URLs, with optional line wrapping, strict canonical validation, image preview, and magic-byte MIME detection.
- **JWT & JOSE Workbench (`/jwt`)**: Full RFC 7515 / 7516 / 7517 / 7518 / 7519 / 7638 / 8037 suite powered by `jose` and Web Crypto:
  - Inspect & verify JWS tokens (`HS*`, `RS*`, `PS*`, `ES*`, `EdDSA`) with PEM, X.509, JWK, or JWKS keys and independent claim assertions.
  - Sign and build JWS tokens with one-click key generation and claim helpers.
  - Encrypt and decrypt JWE compact tokens (`dir`, `A*KW`, `A*GCMKW`, `RSA-OAEP*`, `ECDH-ES*`, `PBES2*`) with nested JWS detection.
  - Generate keys and convert PEM <-> JWK with RFC 7638 SHA-256 JWK Thumbprints.

- **SSE Stream Viewer (`/sse`)**: Parse a pasted or imported UTF-8 capture locally, inspect complete dispatched events and comment/control-only blocks, and replay the timeline. A final block without a blank terminator is not dispatched. Reconstructed text covers common OpenAI choice 0 and Anthropic text deltas only; it does not combine alternative completions or connect to a stream.
- **Prompt Diff (`/prompt-diff`)**: Compare text by line or word, with optional whitespace handling, highlighted changes, and copyable output. Line mode ignores leading/trailing whitespace when selected; word mode ignores whitespace differences. Comparisons are limited to 400,000 UTF-16 code units total and a one-second diff budget.

- **Data (`/data`)**: Convert JSON, YAML and TOML. Compare values by path and array index. Comments, YAML aliases, special types and arbitrary precision are not supported.
- **Time (`/time`)**: Convert Unix seconds/milliseconds and ISO timestamps, resolve DST gaps and overlaps, and preview the next five runs of a five-field cron expression.
- **IDs (`/ids`)**: Generate UUID v4/v7, ULID and NanoID batches. Inspect embedded timestamps. NanoID detection is a shape check, not proof of origin.
- **Schema (`/schema`)**: Convert a static subset of Pydantic v2 declarations and JSON Schema object models. No Python execution or external references. Review defaults, extra fields and constraints before use.
- **Trace (`/trace`) and MCP (`/mcp`)**: Import JSON/JSONL chat messages, spans or recorded JSON-RPC exchanges. Pair calls by ID and inspect errors without connecting to a live server.
- **Tokenizer (`/tokenizer`)**: Compare cl100k_base and o200k_base in a local web worker. Accepts 128 KiB of UTF-8 input, shows up to 300 pieces per encoding and allows copying all IDs. Text counts exclude provider framing and billing overhead.
- **LLM requests (`/messages`)**: Use `@zenmux/rosetta-ai` to convert text and completed client function calls with matching IDs between OpenAI Chat Completions, Responses, Anthropic Messages and Gemini SDK generateContent requests. Gemini uses `config`, not the REST request shape. Provide the destination model and, for Anthropic, an explicit token limit. Unsupported fields are rejected. Review instruction priority, tool result wrapping and streaming options before sending. No model API is called.

Tool inputs are processed locally and kept in memory only. Clearing or leaving a page discards inputs. Favorites and recent tools store only validated tool IDs in `localStorage`. The sole remote network exception is the explicit **Fetch JWKS URL** action inside the JWT workbench, which connects directly from your browser and is never cached offline.

## Installable PWA & Offline Mode

- **Lazy by default**: Normal visits do not register a Service Worker and keep standard on-demand chunk loading.
- **Automatic offline support when installed**: Install via the browser prompt (or Safari **Share → Add to Home Screen** on iOS, then open once while online). Installed sessions silently cache and repair all registered tools—including the tokenizer Web Worker and LLM request converters—for offline cold starts and deep links, without exposing internal cache controls in the UI.
- **Non-interruptive updates**: New deployments download into a complete versioned bundle and wait natively without calling `skipWaiting()` or reloading open tabs. Save your work, close all `tools.fogapps.com` tabs/windows, and reopen to switch versions.

The route registry (`src/tools/registry.ts`) supplies static pages, canonical URLs, `sitemap.xml`, and closed Service Worker routes; `src/tools/views.ts` maps each registered tool to a lazy-loaded component. See `AGENTS.md` for architecture decisions and development invariants.

## Local Development

```bash
pnpm install
pnpm dev
```

## Verification

```bash
pnpm verify
```

Runs TypeScript typechecking (`pnpm typecheck`), Vitest unit tests (`pnpm test`), a production Vite build (`pnpm build`), and static SEO + PWA bundle checks (`pnpm verify:dist`).

## Deployment

Deployed automatically to Cloudflare Workers Static Assets via `.github/workflows/deploy.yml` on pushes to `main`.
