# tools.fogapps.com

Local-only developer utilities by [Wh1isper](https://fogapps.com). Every encoding, decoding, signing, verification, encryption, and key generation operation runs directly inside your browser via standard Web APIs and Web Crypto.

## Included Tools

- **Base64 Workbench (`/base64`)**: RFC 4648 Standard & URL-Safe encoding/decoding for UTF-8 text, Hex bytes, files, and Data URLs, with optional line wrapping, strict canonical validation, image preview, and magic-byte MIME detection.
- **JWT & JOSE Workbench (`/jwt`)**: Full RFC 7515 / 7516 / 7517 / 7518 / 7519 / 7638 / 8037 suite powered by `jose` and Web Crypto:
  - Inspect & verify JWS tokens (`HS*`, `RS*`, `PS*`, `ES*`, `EdDSA`) with PEM, X.509, JWK, or JWKS keys and independent claim assertions.
  - Sign and build JWS tokens with one-click key generation and claim helpers.
  - Encrypt and decrypt JWE compact tokens (`dir`, `A*KW`, `A*GCMKW`, `RSA-OAEP*`, `ECDH-ES*`, `PBES2*`) with nested JWS detection.
  - Generate keys and convert PEM <-> JWK with RFC 7638 SHA-256 JWK Thumbprints.

## Local Development

```bash
pnpm install
pnpm dev
```

## Verification

```bash
pnpm verify
```

Runs TypeScript typechecking (`pnpm typecheck`), Vitest unit tests (`pnpm test`), and a production Vite build (`pnpm build`).

## Deployment

Deployed automatically to Cloudflare Workers Static Assets via `.github/workflows/deploy.yml` on pushes to `main`.
