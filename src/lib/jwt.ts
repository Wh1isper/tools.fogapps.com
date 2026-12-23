import {
  CompactEncrypt,
  CompactSign,
  calculateJwkThumbprint,
  compactDecrypt,
  compactVerify,
  createLocalJWKSet,
  exportJWK,
  exportPKCS8,
  exportSPKI,
  generateKeyPair,
  generateSecret,
  importJWK,
  importPKCS8,
  importSPKI,
  importX509,
  type JWK,
  type JSONWebKeySet,
} from 'jose';
import {
  Base64Error,
  decodeBase64ToBytes,
  decodeBase64ToUtf8,
  encodeBase64Bytes,
  type Base64ErrorCode,
} from './base64';

export type JwtErrorCode =
  | 'jwsHeaderEmpty'
  | 'jweHeaderEmpty'
  | 'partNotValidJson'
  | 'partMustBeJsonObject'
  | 'unableToParseJws'
  | 'unableToParseJwe'
  | 'invalidSegmentCount'
  | 'notCompactJws'
  | 'unsecuredAlgNone'
  | 'unsupportedJwsAlg'
  | 'signatureVerifyFailed'
  | 'verifyKeyEmpty'
  | 'invalidJwkOrJwksJson'
  | 'invalidJwkJson'
  | 'unsupportedVerifyKeyFormat'
  | 'signKeyRequired'
  | 'unsupportedSignKeyFormat'
  | 'encryptKeyRequired'
  | 'unsupportedEncryptKeyFormat'
  | 'decryptKeyRequired'
  | 'jwksKeysEmpty'
  | 'unsupportedDecryptKeyFormat'
  | 'notCompactJwe'
  | 'jweMissingAlgOrEnc'
  | 'unknownKeyPreset'
  | 'convertKeyEmpty'
  | 'invalidJwkOrJwksInput'
  | 'jsonMustBeJwkOrJwks'
  | 'spkiImportFailed'
  | 'x509ExtractFailed'
  | 'pkcs8ImportFailed'
  | 'unrecognizedKeyFormat';

export class JwtError extends Error {
  readonly code: JwtErrorCode;
  readonly params?: Record<string, string | number>;

  constructor(
    code: JwtErrorCode,
    message: string,
    params?: Record<string, string | number>,
  ) {
    super(message);
    this.name = 'JwtError';
    this.code = code;
    this.params = params;
  }
}

export type JwsAlgorithm =
  | 'HS256'
  | 'HS384'
  | 'HS512'
  | 'RS256'
  | 'RS384'
  | 'RS512'
  | 'PS256'
  | 'PS384'
  | 'PS512'
  | 'ES256'
  | 'ES384'
  | 'ES512'
  | 'EdDSA';

export const JWS_ALGORITHMS: readonly JwsAlgorithm[] = [
  'HS256',
  'HS384',
  'HS512',
  'RS256',
  'RS384',
  'RS512',
  'PS256',
  'PS384',
  'PS512',
  'ES256',
  'ES384',
  'ES512',
  'EdDSA',
] as const;

export type JweKeyAlgorithm =
  | 'dir'
  | 'A128KW'
  | 'A192KW'
  | 'A256KW'
  | 'A128GCMKW'
  | 'A256GCMKW'
  | 'RSA-OAEP'
  | 'RSA-OAEP-256'
  | 'ECDH-ES'
  | 'ECDH-ES+A128KW'
  | 'ECDH-ES+A256KW'
  | 'PBES2-HS256+A128KW';

export const JWE_KEY_ALGORITHMS: readonly JweKeyAlgorithm[] = [
  'dir',
  'A128KW',
  'A192KW',
  'A256KW',
  'A128GCMKW',
  'A256GCMKW',
  'RSA-OAEP',
  'RSA-OAEP-256',
  'ECDH-ES',
  'ECDH-ES+A128KW',
  'ECDH-ES+A256KW',
  'PBES2-HS256+A128KW',
] as const;

export type JweContentEncryption =
  | 'A128GCM'
  | 'A192GCM'
  | 'A256GCM'
  | 'A128CBC-HS256'
  | 'A192CBC-HS384'
  | 'A256CBC-HS512';

export const JWE_ENC_ALGORITHMS: readonly JweContentEncryption[] = [
  'A128GCM',
  'A192GCM',
  'A256GCM',
  'A128CBC-HS256',
  'A192CBC-HS384',
  'A256CBC-HS512',
] as const;

export type SecretEncoding = 'utf8' | 'base64';
export type EcdhCurve = 'P-256' | 'X25519';

export type KeyStudioPreset =
  | 'RS256'
  | 'RS384'
  | 'RS512'
  | 'PS256'
  | 'RSA-OAEP-256'
  | 'ES256'
  | 'ES384'
  | 'ES512'
  | 'EdDSA'
  | 'ECDH-ES-P256'
  | 'ECDH-ES-X25519'
  | 'HS256'
  | 'HS384'
  | 'HS512'
  | 'A128GCM'
  | 'A256GCM';

export const KEY_STUDIO_PRESETS: readonly {
  id: KeyStudioPreset;
  label: string;
  group: 'asymmetric-sig' | 'asymmetric-enc' | 'symmetric';
  alg: string;
  use: 'sig' | 'enc';
}[] = [
  { id: 'RS256', label: 'RS256 (RSA 2048)', group: 'asymmetric-sig', alg: 'RS256', use: 'sig' },
  { id: 'RS384', label: 'RS384 (RSA 2048)', group: 'asymmetric-sig', alg: 'RS384', use: 'sig' },
  { id: 'RS512', label: 'RS512 (RSA 2048)', group: 'asymmetric-sig', alg: 'RS512', use: 'sig' },
  { id: 'PS256', label: 'PS256 (RSA-PSS 2048)', group: 'asymmetric-sig', alg: 'PS256', use: 'sig' },
  { id: 'ES256', label: 'ES256 (P-256)', group: 'asymmetric-sig', alg: 'ES256', use: 'sig' },
  { id: 'ES384', label: 'ES384 (P-384)', group: 'asymmetric-sig', alg: 'ES384', use: 'sig' },
  { id: 'ES512', label: 'ES512 (P-521)', group: 'asymmetric-sig', alg: 'ES512', use: 'sig' },
  { id: 'EdDSA', label: 'EdDSA (Ed25519)', group: 'asymmetric-sig', alg: 'EdDSA', use: 'sig' },
  { id: 'RSA-OAEP-256', label: 'RSA-OAEP-256 (RSA 2048)', group: 'asymmetric-enc', alg: 'RSA-OAEP-256', use: 'enc' },
  { id: 'ECDH-ES-P256', label: 'ECDH-ES (P-256)', group: 'asymmetric-enc', alg: 'ECDH-ES', use: 'enc' },
  { id: 'ECDH-ES-X25519', label: 'ECDH-ES (X25519)', group: 'asymmetric-enc', alg: 'ECDH-ES', use: 'enc' },
  { id: 'HS256', label: 'HS256 (256-bit oct)', group: 'symmetric', alg: 'HS256', use: 'sig' },
  { id: 'HS384', label: 'HS384 (384-bit oct)', group: 'symmetric', alg: 'HS384', use: 'sig' },
  { id: 'HS512', label: 'HS512 (512-bit oct)', group: 'symmetric', alg: 'HS512', use: 'sig' },
  { id: 'A128GCM', label: 'A128GCM (128-bit oct)', group: 'symmetric', alg: 'A128GCM', use: 'enc' },
  { id: 'A256GCM', label: 'A256GCM (256-bit oct)', group: 'symmetric', alg: 'A256GCM', use: 'enc' },
] as const;

export function isSymmetricJwsAlg(alg: string | undefined): boolean {
  return alg === 'HS256' || alg === 'HS384' || alg === 'HS512';
}

export function isAsymmetricJweAlg(alg: JweKeyAlgorithm): boolean {
  return (
    alg === 'RSA-OAEP' ||
    alg === 'RSA-OAEP-256' ||
    alg === 'ECDH-ES' ||
    alg === 'ECDH-ES+A128KW' ||
    alg === 'ECDH-ES+A256KW'
  );
}

export function isPassphraseJweAlg(alg: JweKeyAlgorithm): boolean {
  return alg.startsWith('PBES2-');
}

export function isSupportedJwsAlgorithm(alg: string | undefined): alg is JwsAlgorithm {
  return Boolean(alg && (JWS_ALGORITHMS as readonly string[]).includes(alg));
}

export interface InspectedJws {
  kind: 'jws';
  raw: string;
  parts: [string, string, string];
  header: Record<string, unknown>;
  payload: Record<string, unknown> | null;
  payloadText: string;
  payloadIsJson: boolean;
  binaryPayloadBytes?: number;
  alg: string | undefined;
  isUnsecuredNone: boolean;
}

export interface InspectedJwe {
  kind: 'jwe';
  raw: string;
  parts: [string, string, string, string, string];
  header: Record<string, unknown>;
  alg: string | undefined;
  enc: string | undefined;
}

export interface InspectedInvalid {
  kind: 'invalid';
  raw: string;
  error: string;
  code?: JwtErrorCode;
  base64Code?: Base64ErrorCode;
  params?: Record<string, string | number>;
}

export interface InspectedEmpty {
  kind: 'empty';
}

export type InspectedToken =
  | InspectedEmpty
  | InspectedJws
  | InspectedJwe
  | InspectedInvalid;

function decodeJsonObjectPart(segment: string, label: string): Record<string, unknown> {
  const text = decodeBase64ToUtf8(segment, { variant: 'url', strict: false });
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new JwtError('partNotValidJson', `${label} is not valid JSON.`, { part: label });
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new JwtError(
      'partMustBeJsonObject',
      `${label} must decode to a JSON object.`,
      { part: label },
    );
  }
  return parsed as Record<string, unknown>;
}

export function inspectCompactToken(input: string): InspectedToken {
  const raw = input.trim();
  if (!raw) {
    return { kind: 'empty' };
  }

  const segments = raw.split('.');
  if (segments.length === 3) {
    const [hSeg, pSeg, sSeg] = segments;
    if (!hSeg) {
      return {
        kind: 'invalid',
        raw,
        code: 'jwsHeaderEmpty',
        error: 'JWS Protected Header segment is empty.',
      };
    }
    try {
      const header = decodeJsonObjectPart(hSeg, 'JWS Header');
      const alg = typeof header.alg === 'string' ? header.alg : undefined;
      const isUnsecuredNone = alg?.toLowerCase() === 'none';

      let payloadText = '';
      let payload: Record<string, unknown> | null = null;
      let payloadIsJson = false;
      let binaryPayloadBytes: number | undefined;

      if (pSeg.length > 0) {
        try {
          payloadText = decodeBase64ToUtf8(pSeg, { variant: 'url', strict: false });
          try {
            const parsed = JSON.parse(payloadText);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              payload = parsed as Record<string, unknown>;
              payloadIsJson = true;
            }
          } catch {
            // Non-JSON UTF-8 payload is still valid in JWS (RFC 7515)
          }
        } catch {
          const bytes = decodeBase64ToBytes(pSeg, { variant: 'url', strict: false });
          binaryPayloadBytes = bytes.length;
        }
      }

      return {
        kind: 'jws',
        raw,
        parts: [hSeg, pSeg, sSeg],
        header,
        payload,
        payloadText,
        payloadIsJson,
        ...(binaryPayloadBytes !== undefined ? { binaryPayloadBytes } : {}),
        alg,
        isUnsecuredNone,
      };
    } catch (err) {
      if (err instanceof JwtError) {
        return { kind: 'invalid', raw, code: err.code, params: err.params, error: err.message };
      }
      if (err instanceof Base64Error) {
        return { kind: 'invalid', raw, base64Code: err.code, error: err.message };
      }
      return {
        kind: 'invalid',
        raw,
        code: 'unableToParseJws',
        error: err instanceof Error ? err.message : 'Unable to parse 3-part JWS token.',
      };
    }
  }

  if (segments.length === 5) {
    const [hSeg, ekSeg, ivSeg, ctSeg, tagSeg] = segments;
    if (!hSeg) {
      return {
        kind: 'invalid',
        raw,
        code: 'jweHeaderEmpty',
        error: 'JWE Protected Header segment is empty.',
      };
    }
    try {
      const header = decodeJsonObjectPart(hSeg, 'JWE Protected Header');
      const alg = typeof header.alg === 'string' ? header.alg : undefined;
      const enc = typeof header.enc === 'string' ? header.enc : undefined;
      return {
        kind: 'jwe',
        raw,
        parts: [hSeg, ekSeg, ivSeg, ctSeg, tagSeg],
        header,
        alg,
        enc,
      };
    } catch (err) {
      if (err instanceof JwtError) {
        return { kind: 'invalid', raw, code: err.code, params: err.params, error: err.message };
      }
      if (err instanceof Base64Error) {
        return { kind: 'invalid', raw, base64Code: err.code, error: err.message };
      }
      return {
        kind: 'invalid',
        raw,
        code: 'unableToParseJwe',
        error: err instanceof Error ? err.message : 'Unable to parse 5-part JWE token.',
      };
    }
  }

  return {
    kind: 'invalid',
    raw,
    code: 'invalidSegmentCount',
    params: { count: segments.length },
    error: `Expected a 3-part JWS or 5-part JWE compact serialization (got ${segments.length} dot-separated segments).`,
  };
}

export function stripPrivateJwkFields(jwk: JWK): JWK {
  const pub: JWK = { ...jwk };
  delete pub.d;
  delete pub.p;
  delete pub.q;
  delete pub.dp;
  delete pub.dq;
  delete pub.qi;
  delete pub.oth;
  if (Array.isArray(pub.key_ops)) {
    const publicOps = pub.key_ops.filter(
      (op) => op === 'verify' || op === 'encrypt' || op === 'wrapKey',
    );
    if (publicOps.length > 0) {
      pub.key_ops = publicOps;
    } else {
      delete pub.key_ops;
    }
  }
  return pub;
}

function isPrivateJwk(jwk: JWK): boolean {
  return typeof jwk.d === 'string' && jwk.d.length > 0;
}

function isJwksObject(value: unknown): value is JSONWebKeySet {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Array.isArray((value as { keys?: unknown }).keys)
  );
}

function isJwkObject(value: unknown): value is JWK {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    typeof (value as { kty?: unknown }).kty === 'string'
  );
}

function decodeSecretBytes(input: string, encoding: SecretEncoding): Uint8Array {
  if (encoding === 'base64') {
    return decodeBase64ToBytes(input, { strict: false });
  }
  return new TextEncoder().encode(input);
}

type ResolvedKeyLike =
  | CryptoKey
  | Uint8Array
  | ReturnType<typeof createLocalJWKSet>;

interface ResolvedKeyInfo {
  key: ResolvedKeyLike;
  source:
    | 'secret-utf8'
    | 'secret-base64'
    | 'jwk'
    | 'jwks'
    | 'spki'
    | 'x509'
    | 'pkcs8-derived-public'
    | 'pkcs8';
  derivedFromPrivate: boolean;
  matchedKid?: string;
}

function normalizePem(input: string): string {
  return input.trim().replace(/\r\n/g, '\n');
}

async function resolvePublicOrVerifyKey(
  rawInput: string,
  alg: string,
  secretEncoding: SecretEncoding,
  headerKid?: string,
): Promise<ResolvedKeyInfo> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new JwtError('verifyKeyEmpty', 'Verification key or secret is empty.');
  }

  // Try JSON (JWK or JWKS) first if input starts with '{'
  if (trimmed.startsWith('{')) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      // If symmetric UTF-8 secret literally starts with '{', fall through below
      if (!isSymmetricJwsAlg(alg) && !alg.startsWith('A') && alg !== 'dir') {
        throw new JwtError(
          'invalidJwkOrJwksJson',
          'Key looks like JSON but failed to parse as valid JWK/JWKS.',
        );
      }
      parsed = null;
    }

    if (isJwksObject(parsed)) {
      const sanitizedKeys = parsed.keys.map((k) =>
        k.kty !== 'oct' && isPrivateJwk(k) ? stripPrivateJwkFields(k) : k,
      );
      const matched = sanitizedKeys.find(
        (k) => (headerKid && k.kid === headerKid) || (!headerKid && (!k.alg || k.alg === alg)),
      );
      return {
        key: createLocalJWKSet({ keys: sanitizedKeys }),
        source: 'jwks',
        derivedFromPrivate: parsed.keys.some((k) => k.kty !== 'oct' && isPrivateJwk(k)),
        matchedKid: matched?.kid,
      };
    }

    if (isJwkObject(parsed)) {
      if (parsed.kty === 'oct') {
        const key = await importJWK(parsed, alg);
        return {
          key: key as CryptoKey | Uint8Array,
          source: 'jwk',
          derivedFromPrivate: false,
          matchedKid: parsed.kid,
        };
      }
      const hadPrivate = isPrivateJwk(parsed);
      const pubJwk = hadPrivate ? stripPrivateJwkFields(parsed) : parsed;
      const key = await importJWK(pubJwk, alg);
      return {
        key: key as CryptoKey | Uint8Array,
        source: 'jwk',
        derivedFromPrivate: hadPrivate,
        matchedKid: pubJwk.kid,
      };
    }
  }

  if (isSymmetricJwsAlg(alg)) {
    return {
      key: decodeSecretBytes(rawInput, secretEncoding),
      source: secretEncoding === 'base64' ? 'secret-base64' : 'secret-utf8',
      derivedFromPrivate: false,
    };
  }

  const pem = normalizePem(trimmed);
  if (pem.includes('-----BEGIN PUBLIC KEY-----')) {
    const key = await importSPKI(pem, alg);
    return { key, source: 'spki', derivedFromPrivate: false };
  }
  if (pem.includes('-----BEGIN CERTIFICATE-----')) {
    const key = await importX509(pem, alg);
    return { key, source: 'x509', derivedFromPrivate: false };
  }
  if (pem.includes('-----BEGIN PRIVATE KEY-----')) {
    const privKey = await importPKCS8(pem, alg, { extractable: true });
    const fullJwk = await exportJWK(privKey);
    const pubJwk = stripPrivateJwkFields(fullJwk);
    const pubKey = await importJWK(pubJwk, alg);
    return {
      key: pubKey as CryptoKey | Uint8Array,
      source: 'pkcs8-derived-public',
      derivedFromPrivate: true,
    };
  }

  throw new JwtError(
    'unsupportedVerifyKeyFormat',
    `Unsupported key format for ${alg}. Provide SPKI PEM ("BEGIN PUBLIC KEY"), X.509 Certificate PEM, PKCS#8 Private PEM, JWK JSON, or JWKS JSON.`,
    { alg },
  );
}

async function resolveSigningKey(
  rawInput: string,
  alg: JwsAlgorithm,
  secretEncoding: SecretEncoding,
): Promise<CryptoKey | Uint8Array> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new JwtError('signKeyRequired', 'Signing key or secret is required.');
  }

  if (trimmed.startsWith('{')) {
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      if (!isSymmetricJwsAlg(alg)) {
        throw new JwtError(
          'invalidJwkJson',
          'Key looks like JSON but failed to parse as valid JWK.',
        );
      }
    }
    if (isJwkObject(parsed)) {
      const imported = await importJWK(parsed, alg);
      return imported as CryptoKey | Uint8Array;
    }
  }

  if (isSymmetricJwsAlg(alg)) {
    return decodeSecretBytes(rawInput, secretEncoding);
  }

  const pem = normalizePem(trimmed);
  if (pem.includes('-----BEGIN PRIVATE KEY-----')) {
    return importPKCS8(pem, alg);
  }

  throw new JwtError(
    'unsupportedSignKeyFormat',
    `Signing with ${alg} requires a PKCS#8 Private Key PEM ("BEGIN PRIVATE KEY") or a private JWK JSON.`,
    { alg },
  );
}

export interface ClaimAssertions {
  iss?: string;
  sub?: string;
  aud?: string;
  typ?: string;
  clockTolerance?: number;
  ignoreTimeClaims?: boolean;
  nowEpochSeconds?: number;
}

export type ClaimCheckCode =
  | 'expSkipped'
  | 'expExpired'
  | 'expValid'
  | 'expInvalidType'
  | 'nbfSkipped'
  | 'nbfNotActive'
  | 'nbfActive'
  | 'nbfInvalidType'
  | 'issMatch'
  | 'issMismatch'
  | 'subMatch'
  | 'subMismatch'
  | 'audMatch'
  | 'audMismatch'
  | 'typMatch'
  | 'typMismatch';

export interface ClaimCheckItem {
  claim: 'exp' | 'nbf' | 'iss' | 'sub' | 'aud' | 'typ';
  status: 'pass' | 'fail' | 'skipped';
  code: ClaimCheckCode;
  params?: Record<string, string | number>;
  message: string;
}

export interface JwsVerifyResult {
  signatureStatus: 'valid' | 'invalid' | 'unverified' | 'unsecured-none';
  signatureError?: string;
  signatureErrorCode?: JwtErrorCode;
  signatureBase64Code?: Base64ErrorCode;
  signatureErrorParams?: Record<string, string | number>;
  keySource?: ResolvedKeyInfo['source'];
  derivedFromPrivate?: boolean;
  matchedKid?: string;
  claimsValid: boolean;
  claimChecks: ClaimCheckItem[];
}

export function evaluateJwtClaims(
  header: Record<string, unknown>,
  payload: Record<string, unknown> | null,
  assertions: ClaimAssertions = {},
): { claimsValid: boolean; claimChecks: ClaimCheckItem[] } {
  const now = assertions.nowEpochSeconds ?? Math.floor(Date.now() / 1000);
  const tolerance = Math.max(0, Number.isFinite(assertions.clockTolerance) ? (assertions.clockTolerance ?? 0) : 0);
  const ignoreTime = Boolean(assertions.ignoreTimeClaims);
  const checks: ClaimCheckItem[] = [];

  // exp (RFC 7519 §4.1.4)
  if (payload && typeof payload.exp === 'number') {
    if (ignoreTime) {
      checks.push({
        claim: 'exp',
        status: 'skipped',
        code: 'expSkipped',
        message: 'Expiration (exp) check skipped by option.',
      });
    } else if (now >= payload.exp + tolerance) {
      const delta = now - payload.exp;
      checks.push({
        claim: 'exp',
        status: 'fail',
        code: 'expExpired',
        params: { delta, exp: payload.exp, tolerance },
        message: `RFC 7519 §4.1.4: Token expired ${delta}s ago (exp=${payload.exp}, tolerance=${tolerance}s).`,
      });
    } else {
      checks.push({
        claim: 'exp',
        status: 'pass',
        code: 'expValid',
        params: { exp: payload.exp },
        message: `Token has not expired (exp=${payload.exp}).`,
      });
    }
  } else if (payload && payload.exp !== undefined) {
    checks.push({
      claim: 'exp',
      status: 'fail',
      code: 'expInvalidType',
      message: 'RFC 7519 §4.1.4: "exp" claim must be a NumericDate (number).',
    });
  }

  // nbf (RFC 7519 §4.1.5)
  if (payload && typeof payload.nbf === 'number') {
    if (ignoreTime) {
      checks.push({
        claim: 'nbf',
        status: 'skipped',
        code: 'nbfSkipped',
        message: 'Not Before (nbf) check skipped by option.',
      });
    } else if (now + tolerance < payload.nbf) {
      const delta = payload.nbf - now;
      checks.push({
        claim: 'nbf',
        status: 'fail',
        code: 'nbfNotActive',
        params: { delta, nbf: payload.nbf, tolerance },
        message: `RFC 7519 §4.1.5: Token is not active for another ${delta}s (nbf=${payload.nbf}, tolerance=${tolerance}s).`,
      });
    } else {
      checks.push({
        claim: 'nbf',
        status: 'pass',
        code: 'nbfActive',
        params: { nbf: payload.nbf },
        message: `Token is active (nbf=${payload.nbf}).`,
      });
    }
  } else if (payload && payload.nbf !== undefined) {
    checks.push({
      claim: 'nbf',
      status: 'fail',
      code: 'nbfInvalidType',
      message: 'RFC 7519 §4.1.5: "nbf" claim must be a NumericDate (number).',
    });
  }

  // iss (RFC 7519 §4.1.1)
  const expectedIss = assertions.iss?.trim();
  if (expectedIss) {
    const actual = payload?.iss;
    if (actual === expectedIss) {
      checks.push({
        claim: 'iss',
        status: 'pass',
        code: 'issMatch',
        params: { expected: expectedIss },
        message: `Issuer matches "${expectedIss}".`,
      });
    } else {
      checks.push({
        claim: 'iss',
        status: 'fail',
        code: 'issMismatch',
        params: {
          expected: expectedIss,
          actual: actual === undefined ? '' : JSON.stringify(actual),
        },
        message: `RFC 7519 §4.1.1: Expected iss "${expectedIss}", got ${actual === undefined ? 'missing' : JSON.stringify(actual)}.`,
      });
    }
  }

  // sub (RFC 7519 §4.1.2)
  const expectedSub = assertions.sub?.trim();
  if (expectedSub) {
    const actual = payload?.sub;
    if (actual === expectedSub) {
      checks.push({
        claim: 'sub',
        status: 'pass',
        code: 'subMatch',
        params: { expected: expectedSub },
        message: `Subject matches "${expectedSub}".`,
      });
    } else {
      checks.push({
        claim: 'sub',
        status: 'fail',
        code: 'subMismatch',
        params: {
          expected: expectedSub,
          actual: actual === undefined ? '' : JSON.stringify(actual),
        },
        message: `RFC 7519 §4.1.2: Expected sub "${expectedSub}", got ${actual === undefined ? 'missing' : JSON.stringify(actual)}.`,
      });
    }
  }

  // aud (RFC 7519 §4.1.3)
  const expectedAud = assertions.aud?.trim();
  if (expectedAud) {
    const actual = payload?.aud;
    const matched =
      actual === expectedAud ||
      (Array.isArray(actual) && actual.includes(expectedAud));
    if (matched) {
      checks.push({
        claim: 'aud',
        status: 'pass',
        code: 'audMatch',
        params: { expected: expectedAud },
        message: `Audience includes "${expectedAud}".`,
      });
    } else {
      checks.push({
        claim: 'aud',
        status: 'fail',
        code: 'audMismatch',
        params: {
          expected: expectedAud,
          actual: actual === undefined ? '' : JSON.stringify(actual),
        },
        message: `RFC 7519 §4.1.3: Expected aud "${expectedAud}", got ${actual === undefined ? 'missing' : JSON.stringify(actual)}.`,
      });
    }
  }

  // typ (RFC 7519 §5.1)
  const expectedTyp = assertions.typ?.trim();
  if (expectedTyp) {
    const actual = typeof header.typ === 'string' ? header.typ : undefined;
    if (actual && actual.toLowerCase() === expectedTyp.toLowerCase()) {
      checks.push({
        claim: 'typ',
        status: 'pass',
        code: 'typMatch',
        params: { actual },
        message: `Header typ matches "${actual}".`,
      });
    } else {
      checks.push({
        claim: 'typ',
        status: 'fail',
        code: 'typMismatch',
        params: {
          expected: expectedTyp,
          actual: actual === undefined ? '' : JSON.stringify(actual),
        },
        message: `RFC 7519 §5.1: Expected header typ "${expectedTyp}", got ${actual === undefined ? 'missing' : JSON.stringify(actual)}.`,
      });
    }
  }

  const claimsValid = checks.every((c) => c.status !== 'fail');
  return { claimsValid, claimChecks: checks };
}

export async function verifyJwsToken(
  token: string,
  keyInput: string,
  options: {
    secretEncoding?: SecretEncoding;
    assertions?: ClaimAssertions;
  } = {},
): Promise<JwsVerifyResult> {
  const inspected = inspectCompactToken(token);
  if (inspected.kind !== 'jws') {
    return {
      signatureStatus: 'invalid',
      signatureError:
        inspected.kind === 'invalid'
          ? inspected.error
          : 'Input is not a 3-part compact JWS token.',
      signatureErrorCode: inspected.kind === 'invalid' ? inspected.code : 'notCompactJws',
      signatureBase64Code: inspected.kind === 'invalid' ? inspected.base64Code : undefined,
      signatureErrorParams: inspected.kind === 'invalid' ? inspected.params : undefined,
      claimsValid: false,
      claimChecks: [],
    };
  }

  const { claimsValid, claimChecks } = evaluateJwtClaims(
    inspected.header,
    inspected.payload,
    options.assertions,
  );

  if (inspected.isUnsecuredNone) {
    return {
      signatureStatus: 'unsecured-none',
      signatureErrorCode: 'unsecuredAlgNone',
      signatureError:
        'RFC 7519 §6: Unsecured JWT ("alg": "none") has no cryptographic signature and must never be trusted for authentication.',
      claimsValid,
      claimChecks,
    };
  }

  if (!inspected.alg || !isSupportedJwsAlgorithm(inspected.alg)) {
    return {
      signatureStatus: 'invalid',
      signatureErrorCode: 'unsupportedJwsAlg',
      signatureErrorParams: { alg: String(inspected.alg ?? '') },
      signatureError: `Unsupported or missing JWS algorithm "${String(inspected.alg ?? '')}".`,
      claimsValid,
      claimChecks,
    };
  }

  if (!keyInput.trim()) {
    return {
      signatureStatus: 'unverified',
      claimsValid,
      claimChecks,
    };
  }

  try {
    const headerKid = typeof inspected.header.kid === 'string' ? inspected.header.kid : undefined;
    const resolved = await resolvePublicOrVerifyKey(
      keyInput,
      inspected.alg,
      options.secretEncoding ?? 'utf8',
      headerKid,
    );

    if (typeof resolved.key === 'function') {
      await compactVerify(inspected.raw, resolved.key, {
        algorithms: [inspected.alg],
      });
    } else {
      await compactVerify(inspected.raw, resolved.key, {
        algorithms: [inspected.alg],
      });
    }

    return {
      signatureStatus: 'valid',
      keySource: resolved.source,
      derivedFromPrivate: resolved.derivedFromPrivate,
      matchedKid: resolved.matchedKid,
      claimsValid,
      claimChecks,
    };
  } catch (err) {
    if (err instanceof JwtError) {
      return {
        signatureStatus: 'invalid',
        signatureError: err.message,
        signatureErrorCode: err.code,
        signatureErrorParams: err.params,
        claimsValid,
        claimChecks,
      };
    }
    if (err instanceof Base64Error) {
      return {
        signatureStatus: 'invalid',
        signatureError: err.message,
        signatureBase64Code: err.code,
        claimsValid,
        claimChecks,
      };
    }
    return {
      signatureStatus: 'invalid',
      signatureError: err instanceof Error ? err.message : 'Signature verification failed.',
      signatureErrorCode: err instanceof Error ? undefined : 'signatureVerifyFailed',
      claimsValid,
      claimChecks,
    };
  }
}

export async function signJwsToken(params: {
  alg: JwsAlgorithm;
  header: Record<string, unknown>;
  payload: string;
  keyInput: string;
  secretEncoding?: SecretEncoding;
}): Promise<{ token: string; parts: [string, string, string] }> {
  const key = await resolveSigningKey(
    params.keyInput,
    params.alg,
    params.secretEncoding ?? 'utf8',
  );
  const protectedHeader = {
    ...params.header,
    alg: params.alg,
  };
  const payloadBytes = new TextEncoder().encode(params.payload);
  const token = await new CompactSign(payloadBytes)
    .setProtectedHeader(protectedHeader)
    .sign(key);
  const parts = token.split('.') as [string, string, string];
  return { token, parts };
}

export interface GeneratedJwsKeyMaterial {
  alg: JwsAlgorithm;
  isSymmetric: boolean;
  signingKey: string;
  verificationKey: string;
  publicPem?: string;
  privatePem?: string;
  publicJwk?: JWK;
  privateJwk?: JWK;
  kid?: string;
}

export async function generateJwsKeyMaterial(
  alg: JwsAlgorithm,
): Promise<GeneratedJwsKeyMaterial> {
  if (isSymmetricJwsAlg(alg)) {
    const secret = await generateSecret(alg, { extractable: true });
    const jwk = await exportJWK(secret);
    const secretB64 = jwk.k ?? encodeBase64Bytes(crypto.getRandomValues(new Uint8Array(32)), { variant: 'url', padding: false });
    return {
      alg,
      isSymmetric: true,
      signingKey: secretB64,
      verificationKey: secretB64,
      privateJwk: { ...jwk, alg, use: 'sig' },
    };
  }

  const pair =
    alg === 'EdDSA'
      ? await generateKeyPair('EdDSA', { crv: 'Ed25519', extractable: true })
      : await generateKeyPair(alg, { extractable: true });

  const [publicPem, privatePem, rawPublicJwk, rawPrivateJwk] = await Promise.all([
    exportSPKI(pair.publicKey),
    exportPKCS8(pair.privateKey),
    exportJWK(pair.publicKey),
    exportJWK(pair.privateKey),
  ]);

  const kid = await calculateJwkThumbprint(rawPublicJwk, 'sha256');
  const publicJwk: JWK = { ...rawPublicJwk, alg, use: 'sig', kid };
  const privateJwk: JWK = { ...rawPrivateJwk, alg, use: 'sig', kid };

  return {
    alg,
    isSymmetric: false,
    signingKey: privatePem,
    verificationKey: publicPem,
    publicPem,
    privatePem,
    publicJwk,
    privateJwk,
    kid,
  };
}

export interface GeneratedJweKeyMaterial {
  alg: JweKeyAlgorithm;
  enc: JweContentEncryption;
  isSymmetric: boolean;
  isPassphrase: boolean;
  encryptKey: string;
  decryptKey: string;
  secretEncoding: SecretEncoding;
  publicPem?: string;
  privatePem?: string;
  publicJwk?: JWK;
  privateJwk?: JWK;
  kid?: string;
}

export async function generateJweKeyMaterial(
  alg: JweKeyAlgorithm,
  enc: JweContentEncryption,
  ecdhCurve: EcdhCurve = 'P-256',
): Promise<GeneratedJweKeyMaterial> {
  if (isPassphraseJweAlg(alg)) {
    const bytes = crypto.getRandomValues(new Uint8Array(24));
    const passphrase = `fogapps-${encodeBase64Bytes(bytes, { variant: 'url', padding: false })}`;
    return {
      alg,
      enc,
      isSymmetric: true,
      isPassphrase: true,
      encryptKey: passphrase,
      decryptKey: passphrase,
      secretEncoding: 'utf8',
    };
  }

  if (alg === 'dir') {
    const secret = await generateSecret(enc, { extractable: true });
    const jwk = await exportJWK(secret);
    const keyB64 = jwk.k ?? '';
    return {
      alg,
      enc,
      isSymmetric: true,
      isPassphrase: false,
      encryptKey: keyB64,
      decryptKey: keyB64,
      secretEncoding: 'base64',
      privateJwk: { ...jwk, alg: enc, use: 'enc' },
    };
  }

  if (
    alg === 'A128KW' ||
    alg === 'A192KW' ||
    alg === 'A256KW' ||
    alg === 'A128GCMKW' ||
    alg === 'A256GCMKW'
  ) {
    const secret = await generateSecret(alg, { extractable: true });
    const jwk = await exportJWK(secret);
    const keyB64 = jwk.k ?? '';
    return {
      alg,
      enc,
      isSymmetric: true,
      isPassphrase: false,
      encryptKey: keyB64,
      decryptKey: keyB64,
      secretEncoding: 'base64',
      privateJwk: { ...jwk, alg, use: 'enc' },
    };
  }

  const pair = alg.startsWith('ECDH-ES')
    ? await generateKeyPair(alg, { crv: ecdhCurve, extractable: true })
    : await generateKeyPair(alg, { extractable: true });

  const [publicPem, privatePem, rawPublicJwk, rawPrivateJwk] = await Promise.all([
    exportSPKI(pair.publicKey),
    exportPKCS8(pair.privateKey),
    exportJWK(pair.publicKey),
    exportJWK(pair.privateKey),
  ]);

  const kid = await calculateJwkThumbprint(rawPublicJwk, 'sha256');
  const publicJwk: JWK = { ...rawPublicJwk, alg, use: 'enc', kid };
  const privateJwk: JWK = { ...rawPrivateJwk, alg, use: 'enc', kid };

  return {
    alg,
    enc,
    isSymmetric: false,
    isPassphrase: false,
    encryptKey: publicPem,
    decryptKey: privatePem,
    secretEncoding: 'utf8',
    publicPem,
    privatePem,
    publicJwk,
    privateJwk,
    kid,
  };
}

async function resolveJweEncryptKey(
  rawInput: string,
  alg: JweKeyAlgorithm,
  enc: JweContentEncryption,
  secretEncoding: SecretEncoding,
): Promise<CryptoKey | Uint8Array> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new JwtError('encryptKeyRequired', 'Encryption key is required.');
  }

  if (isPassphraseJweAlg(alg)) {
    return new TextEncoder().encode(rawInput);
  }

  const keyAlg = alg === 'dir' ? enc : alg;

  if (trimmed.startsWith('{')) {
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      if (isAsymmetricJweAlg(alg)) {
        throw new JwtError(
          'invalidJwkJson',
          'Key looks like JSON but failed to parse as valid JWK.',
        );
      }
    }
    if (isJwkObject(parsed)) {
      const targetJwk =
        parsed.kty !== 'oct' && isPrivateJwk(parsed)
          ? stripPrivateJwkFields(parsed)
          : parsed;
      const imported = await importJWK(targetJwk, keyAlg);
      return imported as CryptoKey | Uint8Array;
    }
  }

  if (!isAsymmetricJweAlg(alg)) {
    return decodeSecretBytes(rawInput, secretEncoding);
  }

  const pem = normalizePem(trimmed);
  if (pem.includes('-----BEGIN PUBLIC KEY-----')) {
    return importSPKI(pem, alg);
  }
  if (pem.includes('-----BEGIN CERTIFICATE-----')) {
    return importX509(pem, alg);
  }
  if (pem.includes('-----BEGIN PRIVATE KEY-----')) {
    const priv = await importPKCS8(pem, alg, { extractable: true });
    const pubJwk = stripPrivateJwkFields(await exportJWK(priv));
    const pub = await importJWK(pubJwk, alg);
    return pub as CryptoKey | Uint8Array;
  }

  throw new JwtError(
    'unsupportedEncryptKeyFormat',
    `Encryption with ${alg} requires a Public PEM ("BEGIN PUBLIC KEY"), X.509 Certificate PEM, or JWK JSON.`,
    { alg },
  );
}

async function resolveJweDecryptKey(
  rawInput: string,
  alg: string,
  enc: string,
  secretEncoding: SecretEncoding,
  headerKid?: string,
): Promise<CryptoKey | Uint8Array> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new JwtError('decryptKeyRequired', 'Decryption key is required.');
  }

  if (alg.startsWith('PBES2-')) {
    return new TextEncoder().encode(rawInput);
  }

  const keyAlg = alg === 'dir' ? enc : alg;

  if (trimmed.startsWith('{')) {
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      if (isAsymmetricJweAlg(alg as JweKeyAlgorithm)) {
        throw new JwtError(
          'invalidJwkOrJwksJson',
          'Key looks like JSON but failed to parse as valid JWK/JWKS.',
        );
      }
    }
    if (isJwksObject(parsed)) {
      const candidates = parsed.keys.filter(
        (k) => (!headerKid || k.kid === headerKid) && (!k.alg || k.alg === keyAlg),
      );
      const chosen = candidates[0] ?? parsed.keys[0];
      if (!chosen) {
        throw new JwtError('jwksKeysEmpty', 'JWKS "keys" array is empty.');
      }
      const imported = await importJWK(chosen, keyAlg);
      return imported as CryptoKey | Uint8Array;
    }
    if (isJwkObject(parsed)) {
      const imported = await importJWK(parsed, keyAlg);
      return imported as CryptoKey | Uint8Array;
    }
  }

  if (!isAsymmetricJweAlg(alg as JweKeyAlgorithm)) {
    return decodeSecretBytes(rawInput, secretEncoding);
  }

  const pem = normalizePem(trimmed);
  if (pem.includes('-----BEGIN PRIVATE KEY-----')) {
    return importPKCS8(pem, alg);
  }

  throw new JwtError(
    'unsupportedDecryptKeyFormat',
    `Decryption with ${alg} requires a PKCS#8 Private Key PEM ("BEGIN PRIVATE KEY"), private JWK JSON, or JWKS JSON.`,
    { alg },
  );
}

export async function encryptJweToken(params: {
  plaintext: string;
  alg: JweKeyAlgorithm;
  enc: JweContentEncryption;
  keyInput: string;
  secretEncoding?: SecretEncoding;
  extraHeader?: Record<string, unknown>;
}): Promise<{
  token: string;
  parts: [string, string, string, string, string];
  protectedHeader: Record<string, unknown>;
}> {
  const key = await resolveJweEncryptKey(
    params.keyInput,
    params.alg,
    params.enc,
    params.secretEncoding ?? (params.alg.startsWith('PBES2-') ? 'utf8' : 'base64'),
  );

  const header: Record<string, unknown> = {
    ...(params.extraHeader ?? {}),
    alg: params.alg,
    enc: params.enc,
  };

  const plaintextBytes = new TextEncoder().encode(params.plaintext);
  const token = await new CompactEncrypt(plaintextBytes)
    .setProtectedHeader(header as { alg: string; enc: string })
    .encrypt(key);

  const inspected = inspectCompactToken(token);
  const parts = token.split('.') as [string, string, string, string, string];
  return {
    token,
    parts,
    protectedHeader: inspected.kind === 'jwe' ? inspected.header : header,
  };
}

export interface JweDecryptResult {
  plaintext: string;
  plaintextBytes: Uint8Array;
  protectedHeader: Record<string, unknown>;
  isJson: boolean;
  formattedJson?: string;
  isNestedJws: boolean;
}

export async function decryptJweToken(params: {
  token: string;
  keyInput: string;
  secretEncoding?: SecretEncoding;
}): Promise<JweDecryptResult> {
  const inspected = inspectCompactToken(params.token);
  if (inspected.kind !== 'jwe') {
    if (inspected.kind === 'invalid' && inspected.code) {
      throw new JwtError(inspected.code, inspected.error, inspected.params);
    }
    if (inspected.kind === 'invalid' && inspected.base64Code) {
      throw new Base64Error(inspected.base64Code, inspected.error);
    }
    throw new JwtError(
      'notCompactJwe',
      inspected.kind === 'invalid'
        ? inspected.error
        : 'Input is not a valid 5-part compact JWE token.',
    );
  }

  if (!inspected.alg || !inspected.enc) {
    throw new JwtError(
      'jweMissingAlgOrEnc',
      'JWE Protected Header is missing required "alg" or "enc" parameter.',
    );
  }

  const headerKid = typeof inspected.header.kid === 'string' ? inspected.header.kid : undefined;
  const key = await resolveJweDecryptKey(
    params.keyInput,
    inspected.alg,
    inspected.enc,
    params.secretEncoding ?? (inspected.alg.startsWith('PBES2-') ? 'utf8' : 'base64'),
    headerKid,
  );

  const decryptOptions = {
    keyManagementAlgorithms: [inspected.alg],
    contentEncryptionAlgorithms: [inspected.enc],
  };

  const { plaintext: bytes, protectedHeader } = await compactDecrypt(
    inspected.raw,
    key,
    decryptOptions,
  );

  const plaintext = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  let isJson = false;
  let formattedJson: string | undefined;

  try {
    const parsed = JSON.parse(plaintext);
    if (parsed !== null && typeof parsed === 'object') {
      isJson = true;
      formattedJson = JSON.stringify(parsed, null, 2);
    }
  } catch {
    // Not JSON
  }

  const nestedCheck = inspectCompactToken(plaintext.trim());
  const isNestedJws = nestedCheck.kind === 'jws' && Boolean(nestedCheck.alg);

  return {
    plaintext,
    plaintextBytes: bytes,
    protectedHeader: protectedHeader as Record<string, unknown>,
    isJson,
    formattedJson,
    isNestedJws,
  };
}

export interface StudioKeyResult {
  kty: string;
  alg?: string;
  use?: string;
  crv?: string;
  keySizeBits?: number;
  isSymmetric: boolean;
  isPrivate: boolean;
  thumbprint: string;
  publicJwk?: JWK;
  jwks?: JSONWebKeySet;
  privateJwk?: JWK;
  publicPem?: string;
  privatePem?: string;
  secretBase64Url?: string;
}

function estimateKeyBits(jwk: JWK): number | undefined {
  if (jwk.kty === 'RSA' && typeof jwk.n === 'string') {
    return decodeBase64ToBytes(jwk.n, { variant: 'url', strict: false }).length * 8;
  }
  if (jwk.kty === 'oct' && typeof jwk.k === 'string') {
    return decodeBase64ToBytes(jwk.k, { variant: 'url', strict: false }).length * 8;
  }
  if (jwk.crv === 'P-256') return 256;
  if (jwk.crv === 'P-384') return 384;
  if (jwk.crv === 'P-521') return 521;
  if (jwk.crv === 'Ed25519' || jwk.crv === 'X25519') return 256;
  return undefined;
}

export async function generateStudioKey(
  preset: KeyStudioPreset,
): Promise<StudioKeyResult> {
  const meta = KEY_STUDIO_PRESETS.find((p) => p.id === preset);
  if (!meta) {
    throw new JwtError('unknownKeyPreset', `Unknown key preset "${preset}".`, { preset });
  }

  if (meta.group === 'symmetric') {
    const secret = await generateSecret(meta.alg, { extractable: true });
    const rawJwk = await exportJWK(secret);
    const thumbprint = await calculateJwkThumbprint(rawJwk, 'sha256');
    const privateJwk: JWK = {
      ...rawJwk,
      alg: meta.alg,
      use: meta.use,
      kid: thumbprint,
    };
    return {
      kty: 'oct',
      alg: meta.alg,
      use: meta.use,
      keySizeBits: estimateKeyBits(privateJwk),
      isSymmetric: true,
      isPrivate: true,
      thumbprint,
      privateJwk,
      secretBase64Url: rawJwk.k,
    };
  }

  let pair: { publicKey: CryptoKey; privateKey: CryptoKey };
  if (preset === 'EdDSA') {
    pair = await generateKeyPair('EdDSA', { crv: 'Ed25519', extractable: true });
  } else if (preset === 'ECDH-ES-P256') {
    pair = await generateKeyPair('ECDH-ES', { crv: 'P-256', extractable: true });
  } else if (preset === 'ECDH-ES-X25519') {
    pair = await generateKeyPair('ECDH-ES', { crv: 'X25519', extractable: true });
  } else {
    pair = await generateKeyPair(meta.alg, { extractable: true });
  }

  const [publicPem, privatePem, rawPublicJwk, rawPrivateJwk] = await Promise.all([
    exportSPKI(pair.publicKey),
    exportPKCS8(pair.privateKey),
    exportJWK(pair.publicKey),
    exportJWK(pair.privateKey),
  ]);

  const thumbprint = await calculateJwkThumbprint(rawPublicJwk, 'sha256');
  const publicJwk: JWK = {
    ...rawPublicJwk,
    alg: meta.alg,
    use: meta.use,
    kid: thumbprint,
  };
  const privateJwk: JWK = {
    ...rawPrivateJwk,
    alg: meta.alg,
    use: meta.use,
    kid: thumbprint,
  };

  return {
    kty: publicJwk.kty ?? 'unknown',
    alg: meta.alg,
    use: meta.use,
    crv: publicJwk.crv,
    keySizeBits: estimateKeyBits(publicJwk),
    isSymmetric: false,
    isPrivate: true,
    thumbprint,
    publicJwk,
    jwks: { keys: [publicJwk] },
    privateJwk,
    publicPem,
    privatePem,
  };
}

const PEM_PROBE_ALGS = [
  'RS256',
  'ES256',
  'ES384',
  'ES512',
  'EdDSA',
  'ECDH-ES',
  'RSA-OAEP-256',
] as const;

function inferDefaultAlgFromJwk(jwk: JWK): string {
  if (typeof jwk.alg === 'string' && jwk.alg) {
    return jwk.alg;
  }
  if (jwk.kty === 'RSA') {
    return jwk.use === 'enc' ? 'RSA-OAEP-256' : 'RS256';
  }
  if (jwk.kty === 'EC') {
    if (jwk.use === 'enc') return 'ECDH-ES';
    if (jwk.crv === 'P-384') return 'ES384';
    if (jwk.crv === 'P-521') return 'ES512';
    return 'ES256';
  }
  if (jwk.kty === 'OKP') {
    if (jwk.crv === 'X25519' || jwk.crv === 'X448') return 'ECDH-ES';
    return 'EdDSA';
  }
  return 'HS256';
}

export async function inspectAndConvertKey(
  input: string,
  hintAlg?: string,
): Promise<StudioKeyResult> {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new JwtError(
      'convertKeyEmpty',
      'Paste a PEM key, X.509 certificate, or JWK JSON to inspect and convert.',
    );
  }

  // Case 1: JSON JWK or JWKS
  if (trimmed.startsWith('{')) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      throw new JwtError(
        'invalidJwkOrJwksInput',
        'Invalid JSON: could not parse JWK or JWKS.',
      );
    }

    let jwk: JWK;
    if (isJwksObject(parsed)) {
      if (parsed.keys.length === 0) {
        throw new JwtError('jwksKeysEmpty', 'JWKS "keys" array is empty.');
      }
      jwk = parsed.keys[0];
    } else if (isJwkObject(parsed)) {
      jwk = parsed;
    } else {
      throw new JwtError(
        'jsonMustBeJwkOrJwks',
        'JSON must be a JWK (with "kty") or a JWKS (with "keys" array).',
      );
    }

    const thumbprint = await calculateJwkThumbprint(jwk, 'sha256');
    if (jwk.kty === 'oct') {
      return {
        kty: 'oct',
        alg: jwk.alg,
        use: jwk.use,
        keySizeBits: estimateKeyBits(jwk),
        isSymmetric: true,
        isPrivate: true,
        thumbprint,
        privateJwk: jwk,
        secretBase64Url: jwk.k,
      };
    }

    const alg = hintAlg?.trim() || inferDefaultAlgFromJwk(jwk);
    const hasPrivate = isPrivateJwk(jwk);
    const pubJwk = hasPrivate ? stripPrivateJwkFields(jwk) : jwk;

    let publicPem: string | undefined;
    let privatePem: string | undefined;

    try {
      const pubKey = await importJWK(pubJwk, alg, { extractable: true });
      if (pubKey instanceof CryptoKey) {
        publicPem = await exportSPKI(pubKey);
      }
    } catch {
      // Some curves or non-exportable combinations may fail; keep JWK output intact
    }

    if (hasPrivate) {
      try {
        const privKey = await importJWK(jwk, alg, { extractable: true });
        if (privKey instanceof CryptoKey) {
          privatePem = await exportPKCS8(privKey);
        }
      } catch {
        // Ignore if algorithm mismatch
      }
    }

    return {
      kty: jwk.kty ?? 'unknown',
      alg: jwk.alg,
      use: jwk.use,
      crv: jwk.crv,
      keySizeBits: estimateKeyBits(jwk),
      isSymmetric: false,
      isPrivate: hasPrivate,
      thumbprint,
      publicJwk: pubJwk,
      jwks: { keys: [{ ...pubJwk, kid: pubJwk.kid ?? thumbprint }] },
      privateJwk: hasPrivate ? jwk : undefined,
      publicPem,
      privatePem,
    };
  }

  // Case 2: PEM (SPKI / PKCS#8 / X.509)
  const pem = normalizePem(trimmed);
  const algsToTry: string[] = hintAlg?.trim()
    ? [hintAlg.trim(), ...PEM_PROBE_ALGS.filter((a) => a !== hintAlg.trim())]
    : [...PEM_PROBE_ALGS];

  if (pem.includes('-----BEGIN PUBLIC KEY-----')) {
    for (const alg of algsToTry) {
      try {
        const pubKey = await importSPKI(pem, alg, { extractable: true });
        const rawJwk = await exportJWK(pubKey);
        const thumbprint = await calculateJwkThumbprint(rawJwk, 'sha256');
        const publicJwk: JWK = { ...rawJwk, kid: thumbprint };
        const canonicalPem = await exportSPKI(pubKey);
        return {
          kty: publicJwk.kty ?? 'unknown',
          alg: hintAlg?.trim() || inferDefaultAlgFromJwk(publicJwk),
          crv: publicJwk.crv,
          keySizeBits: estimateKeyBits(publicJwk),
          isSymmetric: false,
          isPrivate: false,
          thumbprint,
          publicJwk,
          jwks: { keys: [publicJwk] },
          publicPem: canonicalPem,
        };
      } catch {
        // Try next algorithm
      }
    }
    throw new JwtError(
      'spkiImportFailed',
      'Could not import SPKI Public Key PEM with any supported Web Crypto algorithm.',
    );
  }

  if (pem.includes('-----BEGIN CERTIFICATE-----')) {
    for (const alg of algsToTry) {
      try {
        const pubKey = await importX509(pem, alg, { extractable: true });
        const rawJwk = await exportJWK(pubKey);
        const thumbprint = await calculateJwkThumbprint(rawJwk, 'sha256');
        const publicJwk: JWK = { ...rawJwk, kid: thumbprint };
        const publicPem = await exportSPKI(pubKey);
        return {
          kty: publicJwk.kty ?? 'unknown',
          alg: hintAlg?.trim() || inferDefaultAlgFromJwk(publicJwk),
          crv: publicJwk.crv,
          keySizeBits: estimateKeyBits(publicJwk),
          isSymmetric: false,
          isPrivate: false,
          thumbprint,
          publicJwk,
          jwks: { keys: [publicJwk] },
          publicPem,
        };
      } catch {
        // Try next algorithm
      }
    }
    throw new JwtError(
      'x509ExtractFailed',
      'Could not extract public key from X.509 Certificate PEM.',
    );
  }

  if (pem.includes('-----BEGIN PRIVATE KEY-----')) {
    for (const alg of algsToTry) {
      try {
        const privKey = await importPKCS8(pem, alg, { extractable: true });
        const rawPrivJwk = await exportJWK(privKey);
        const rawPubJwk = stripPrivateJwkFields(rawPrivJwk);
        const thumbprint = await calculateJwkThumbprint(rawPubJwk, 'sha256');
        const publicJwk: JWK = { ...rawPubJwk, kid: thumbprint };
        const privateJwk: JWK = { ...rawPrivJwk, kid: thumbprint };
        const pubKey = await importJWK(rawPubJwk, alg, { extractable: true });
        const publicPem = pubKey instanceof CryptoKey ? await exportSPKI(pubKey) : undefined;
        const canonicalPrivPem = await exportPKCS8(privKey);
        return {
          kty: publicJwk.kty ?? 'unknown',
          alg: hintAlg?.trim() || inferDefaultAlgFromJwk(publicJwk),
          crv: publicJwk.crv,
          keySizeBits: estimateKeyBits(publicJwk),
          isSymmetric: false,
          isPrivate: true,
          thumbprint,
          publicJwk,
          jwks: { keys: [publicJwk] },
          privateJwk,
          publicPem,
          privatePem: canonicalPrivPem,
        };
      } catch {
        // Try next algorithm
      }
    }
    throw new JwtError(
      'pkcs8ImportFailed',
      'Could not import PKCS#8 Private Key PEM with any supported Web Crypto algorithm.',
    );
  }

  throw new JwtError(
    'unrecognizedKeyFormat',
    'Unrecognized key format. Paste a PEM block (PUBLIC KEY, PRIVATE KEY, or CERTIFICATE) or a JWK/JWKS JSON object.',
  );
}

export async function createSampleJws(
  alg: 'HS256' | 'RS256' | 'ES256' | 'EdDSA',
): Promise<{
  token: string;
  verificationKey: string;
  secretEncoding: SecretEncoding;
}> {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: 'https://tools.fogapps.com',
    sub: 'user_42',
    aud: 'fogapps-workbench',
    iat: now,
    nbf: now,
    exp: now + 3600,
    jti: `demo-${alg.toLowerCase()}-${now}`,
    scope: 'tools:read tools:verify',
    name: 'Wh1isper',
  };

  if (alg === 'HS256') {
    const secret = 'fogapps-local-demo-secret-key-256bit';
    const signed = await signJwsToken({
      alg: 'HS256',
      header: { alg: 'HS256', typ: 'JWT' },
      payload: JSON.stringify(payload, null, 2),
      keyInput: secret,
      secretEncoding: 'utf8',
    });
    return {
      token: signed.token,
      verificationKey: secret,
      secretEncoding: 'utf8',
    };
  }

  const material = await generateJwsKeyMaterial(alg);
  const signed = await signJwsToken({
    alg,
    header: { alg, typ: 'JWT', kid: material.kid },
    payload: JSON.stringify(payload, null, 2),
    keyInput: material.signingKey,
    secretEncoding: 'utf8',
  });
  return {
    token: signed.token,
    verificationKey: material.verificationKey,
    secretEncoding: 'utf8',
  };
}

export interface RelativeTimeInfo {
  isoUtc: string;
  localFormatted: string;
  state: 'future' | 'past' | 'now';
  diffSeconds: number;
}

export function formatNumericDate(epochSeconds: number, nowEpochSeconds?: number): RelativeTimeInfo {
  const now = nowEpochSeconds ?? Math.floor(Date.now() / 1000);
  const date = new Date(epochSeconds * 1000);
  const diffSeconds = epochSeconds - now;
  const isoUtc = Number.isNaN(date.getTime()) ? String(epochSeconds) : date.toISOString();
  let localFormatted = isoUtc;
  try {
    if (!Number.isNaN(date.getTime())) {
      localFormatted = new Intl.DateTimeFormat(undefined, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(date);
    }
  } catch {
    // fallback to ISO
  }

  const state = diffSeconds > 0 ? 'future' : diffSeconds < 0 ? 'past' : 'now';
  return { isoUtc, localFormatted, state, diffSeconds };
}

export interface DurationParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function decomposeDuration(totalSeconds: number): DurationParts {
  const abs = Math.abs(Math.round(totalSeconds));
  return {
    days: Math.floor(abs / 86400),
    hours: Math.floor((abs % 86400) / 3600),
    minutes: Math.floor((abs % 3600) / 60),
    seconds: abs % 60,
  };
}
