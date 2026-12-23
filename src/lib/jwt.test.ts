import { describe, expect, test } from 'vitest';
import { encodeBase64Bytes, encodeUtf8ToBase64 } from './base64';
import {
  JwtError,
  createSampleJws,
  decomposeDuration,
  decryptJweToken,
  encryptJweToken,
  generateJweKeyMaterial,
  generateJwsKeyMaterial,
  generateStudioKey,
  inspectAndConvertKey,
  inspectCompactToken,
  signJwsToken,
  verifyJwsToken,
  type JweContentEncryption,
  type JweKeyAlgorithm,
  type JwsAlgorithm,
} from './jwt';

describe('JWT & JOSE RFC suite', () => {
  test('signs and verifies JWS across HS256, RS256, PS256, ES256, and EdDSA', async () => {
    const algs: JwsAlgorithm[] = ['HS256', 'RS256', 'PS256', 'ES256', 'EdDSA'];
    const now = Math.floor(Date.now() / 1000);

    for (const alg of algs) {
      const material = await generateJwsKeyMaterial(alg);
      const payloadObj = {
        iss: 'https://tools.fogapps.com',
        sub: `subject-${alg}`,
        aud: ['api.fogapps.com', 'workbench'],
        iat: now,
        nbf: now - 5,
        exp: now + 600,
      };

      const signed = await signJwsToken({
        alg,
        header: { alg, typ: 'JWT', ...(material.kid ? { kid: material.kid } : {}) },
        payload: JSON.stringify(payloadObj),
        keyInput: material.signingKey,
        secretEncoding: material.isSymmetric ? 'base64' : 'utf8',
      });

      const inspected = inspectCompactToken(signed.token);
      expect(inspected.kind).toBe('jws');
      if (inspected.kind === 'jws') {
        expect(inspected.alg).toBe(alg);
        expect(inspected.payload?.sub).toBe(`subject-${alg}`);
      }

      const verified = await verifyJwsToken(signed.token, material.verificationKey, {
        secretEncoding: material.isSymmetric ? 'base64' : 'utf8',
        assertions: {
          iss: 'https://tools.fogapps.com',
          sub: `subject-${alg}`,
          aud: 'workbench',
          typ: 'JWT',
        },
      });

      expect(verified.signatureStatus).toBe('valid');
      expect(verified.claimsValid).toBe(true);

      // For asymmetric keys, pasting the PKCS#8 private key into Verify should gracefully derive the public key
      if (!material.isSymmetric && material.privatePem) {
        const verifiedFromPrivate = await verifyJwsToken(signed.token, material.privatePem);
        expect(verifiedFromPrivate.signatureStatus).toBe('valid');
        expect(verifiedFromPrivate.derivedFromPrivate).toBe(true);
      }

      // Tampering with payload breaks signature
      const parts = signed.token.split('.');
      const tamperedPayload = encodeUtf8ToBase64(JSON.stringify({ ...payloadObj, sub: 'attacker' }), {
        variant: 'url',
        padding: false,
      });
      const tampered = `${parts[0]}.${tamperedPayload}.${parts[2]}`;
      const failed = await verifyJwsToken(tampered, material.verificationKey, {
        secretEncoding: material.isSymmetric ? 'base64' : 'utf8',
      });
      expect(failed.signatureStatus).toBe('invalid');
    }
  });

  test('selects matching key by kid from JWKS JSON', async () => {
    const keyA = await generateJwsKeyMaterial('ES256');
    const keyB = await generateJwsKeyMaterial('ES256');
    const jwks = JSON.stringify({ keys: [keyA.publicJwk, keyB.publicJwk] });

    const signed = await signJwsToken({
      alg: 'ES256',
      header: { alg: 'ES256', typ: 'JWT', kid: keyB.kid },
      payload: JSON.stringify({ sub: 'jwks-kid-test' }),
      keyInput: keyB.signingKey,
    });

    const verified = await verifyJwsToken(signed.token, jwks);
    expect(verified.signatureStatus).toBe('valid');
    expect(verified.keySource).toBe('jwks');
    expect(verified.matchedKid).toBe(keyB.kid);
  });

  test('validates exp, nbf, iss, aud, clockTolerance, and ignoreTimeClaims independently from signature', async () => {
    const secret = 'test-secret-for-claim-checks';
    const baseNow = 1_750_000_000;
    const signed = await signJwsToken({
      alg: 'HS256',
      header: { alg: 'HS256', typ: 'JWT' },
      payload: JSON.stringify({
        iss: 'issuer-a',
        aud: 'aud-a',
        nbf: baseNow + 30,
        exp: baseNow + 120,
      }),
      keyInput: secret,
      secretEncoding: 'utf8',
    });

    // Expired at baseNow + 130 without tolerance
    const expired = await verifyJwsToken(signed.token, secret, {
      assertions: { nowEpochSeconds: baseNow + 130, clockTolerance: 0 },
    });
    expect(expired.signatureStatus).toBe('valid');
    expect(expired.claimsValid).toBe(false);
    expect(expired.claimChecks.some((c) => c.claim === 'exp' && c.status === 'fail')).toBe(true);

    // Within 20s clockTolerance at baseNow + 130 -> passes
    const tolerated = await verifyJwsToken(signed.token, secret, {
      assertions: { nowEpochSeconds: baseNow + 130, clockTolerance: 20 },
    });
    expect(tolerated.signatureStatus).toBe('valid');
    expect(tolerated.claimsValid).toBe(true);

    // Before nbf at baseNow -> fails nbf
    const notYetActive = await verifyJwsToken(signed.token, secret, {
      assertions: { nowEpochSeconds: baseNow, clockTolerance: 0 },
    });
    expect(notYetActive.signatureStatus).toBe('valid');
    expect(notYetActive.claimsValid).toBe(false);
    expect(notYetActive.claimChecks.some((c) => c.claim === 'nbf' && c.status === 'fail')).toBe(true);

    // Ignore time claims skips exp & nbf
    const ignored = await verifyJwsToken(signed.token, secret, {
      assertions: { nowEpochSeconds: baseNow + 9999, ignoreTimeClaims: true },
    });
    expect(ignored.signatureStatus).toBe('valid');
    expect(ignored.claimsValid).toBe(true);
    expect(ignored.claimChecks.every((c) => c.status === 'skipped')).toBe(true);

    // Mismatched iss/aud fail cleanly
    const wrongAssertions = await verifyJwsToken(signed.token, secret, {
      assertions: {
        nowEpochSeconds: baseNow + 60,
        iss: 'issuer-b',
        aud: 'aud-b',
      },
    });
    expect(wrongAssertions.signatureStatus).toBe('valid');
    expect(wrongAssertions.claimsValid).toBe(false);
    expect(wrongAssertions.claimChecks.find((c) => c.claim === 'iss')?.status).toBe('fail');
    expect(wrongAssertions.claimChecks.find((c) => c.claim === 'aud')?.status).toBe('fail');
  });

  test('flags alg: none unsecured JWT with explicit security status', async () => {
    const header = encodeUtf8ToBase64(JSON.stringify({ alg: 'none', typ: 'JWT' }), {
      variant: 'url',
      padding: false,
    });
    const payload = encodeUtf8ToBase64(JSON.stringify({ sub: 'admin' }), {
      variant: 'url',
      padding: false,
    });
    const token = `${header}.${payload}.`;

    const inspected = inspectCompactToken(token);
    expect(inspected.kind).toBe('jws');
    if (inspected.kind === 'jws') {
      expect(inspected.isUnsecuredNone).toBe(true);
    }

    const verified = await verifyJwsToken(token, 'anything');
    expect(verified.signatureStatus).toBe('unsecured-none');
    expect(verified.signatureError).toMatch(/RFC 7519/);
  });

  test('encrypts and decrypts JWE across dir, A256KW, RSA-OAEP-256, ECDH-ES, and PBES2-HS256+A128KW', async () => {
    const cases: Array<{ alg: JweKeyAlgorithm; enc: JweContentEncryption; curve?: 'P-256' | 'X25519' }> = [
      { alg: 'dir', enc: 'A256GCM' },
      { alg: 'dir', enc: 'A128CBC-HS256' },
      { alg: 'A256KW', enc: 'A128GCM' },
      { alg: 'RSA-OAEP-256', enc: 'A256GCM' },
      { alg: 'ECDH-ES', enc: 'A256GCM', curve: 'P-256' },
      { alg: 'ECDH-ES+A256KW', enc: 'A256GCM', curve: 'X25519' },
      { alg: 'PBES2-HS256+A128KW', enc: 'A128GCM' },
    ];

    for (const c of cases) {
      const material = await generateJweKeyMaterial(c.alg, c.enc, c.curve ?? 'P-256');
      const plaintext = JSON.stringify({ secret: `hello-${c.alg}-${c.enc}`, ok: true });

      const encrypted = await encryptJweToken({
        plaintext,
        alg: c.alg,
        enc: c.enc,
        keyInput: material.encryptKey,
        secretEncoding: material.secretEncoding,
      });

      const inspected = inspectCompactToken(encrypted.token);
      expect(inspected.kind).toBe('jwe');
      if (inspected.kind === 'jwe') {
        expect(inspected.alg).toBe(c.alg);
        expect(inspected.enc).toBe(c.enc);
      }

      const decrypted = await decryptJweToken({
        token: encrypted.token,
        keyInput: material.decryptKey,
        secretEncoding: material.secretEncoding,
      });

      expect(decrypted.plaintext).toBe(plaintext);
      expect(decrypted.isJson).toBe(true);
      expect(decrypted.isNestedJws).toBe(false);
    }
  });

  test('detects nested JWS inside decrypted JWE payload', async () => {
    const sample = await createSampleJws('ES256');
    const jweKey = await generateJweKeyMaterial('dir', 'A256GCM');

    const encrypted = await encryptJweToken({
      plaintext: sample.token,
      alg: 'dir',
      enc: 'A256GCM',
      keyInput: jweKey.encryptKey,
      secretEncoding: jweKey.secretEncoding,
      extraHeader: { cty: 'JWT' },
    });

    const decrypted = await decryptJweToken({
      token: encrypted.token,
      keyInput: jweKey.decryptKey,
      secretEncoding: jweKey.secretEncoding,
    });

    expect(decrypted.isNestedJws).toBe(true);
    const verifiedInner = await verifyJwsToken(decrypted.plaintext, sample.verificationKey);
    expect(verifiedInner.signatureStatus).toBe('valid');
  });

  test('computes RFC 7638 JWK thumbprints and roundtrips PEM <-> JWK conversions', async () => {
    const generated = await generateStudioKey('ES256');
    expect(generated.thumbprint).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(generated.publicPem).toContain('-----BEGIN PUBLIC KEY-----');
    expect(generated.privatePem).toContain('-----BEGIN PRIVATE KEY-----');
    expect(generated.publicJwk?.kid).toBe(generated.thumbprint);

    // Public PEM -> JWK should yield identical RFC 7638 thumbprint
    const fromPubPem = await inspectAndConvertKey(generated.publicPem!);
    expect(fromPubPem.thumbprint).toBe(generated.thumbprint);
    expect(fromPubPem.kty).toBe('EC');
    expect(fromPubPem.crv).toBe('P-256');
    expect(fromPubPem.isPrivate).toBe(false);

    // Private PEM -> JWK + Public PEM should yield identical thumbprint
    const fromPrivPem = await inspectAndConvertKey(generated.privatePem!);
    expect(fromPrivPem.thumbprint).toBe(generated.thumbprint);
    expect(fromPrivPem.isPrivate).toBe(true);
    expect(fromPrivPem.publicPem).toBe(generated.publicPem);

    // Private JWK -> PEM should roundtrip cleanly
    const fromJwk = await inspectAndConvertKey(JSON.stringify(generated.privateJwk));
    expect(fromJwk.thumbprint).toBe(generated.thumbprint);
    expect(fromJwk.publicPem).toBe(generated.publicPem);
    expect(fromJwk.privatePem).toBe(generated.privatePem);

    // X25519 key studio + PEM roundtrip
    const x25519 = await generateStudioKey('ECDH-ES-X25519');
    const x25519Inspected = await inspectAndConvertKey(x25519.publicPem!);
    expect(x25519Inspected.crv).toBe('X25519');
    expect(x25519Inspected.thumbprint).toBe(x25519.thumbprint);
  });

  test('decomposes durations into pure parts and emits typed claim check codes', async () => {
    expect(decomposeDuration(90061)).toEqual({ days: 1, hours: 1, minutes: 1, seconds: 1 });
    expect(decomposeDuration(-45)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 45 });

    const sample = await createSampleJws('HS256');
    const verified = await verifyJwsToken(sample.token, sample.verificationKey, {
      secretEncoding: sample.secretEncoding,
      assertions: { iss: 'https://other.example', sub: 'user_42' },
    });
    const issCheck = verified.claimChecks.find((c) => c.claim === 'iss');
    const subCheck = verified.claimChecks.find((c) => c.claim === 'sub');
    expect(issCheck?.code).toBe('issMismatch');
    expect(issCheck?.params).toEqual({
      expected: 'https://other.example',
      actual: '"https://tools.fogapps.com"',
    });
    expect(subCheck?.code).toBe('subMatch');

    const badToken = inspectCompactToken('only.two');
    expect(badToken.kind).toBe('invalid');
    if (badToken.kind === 'invalid') {
      expect(badToken.code).toBe('invalidSegmentCount');
      expect(badToken.params).toEqual({ count: 2 });
    }

    const emptySign = await signJwsToken({
      alg: 'RS256',
      header: { alg: 'RS256' },
      payload: '{}',
      keyInput: '',
    }).catch((err: unknown) => err);
    expect(emptySign).toBeInstanceOf(JwtError);
    if (emptySign instanceof JwtError) {
      expect(emptySign.code).toBe('signKeyRequired');
    }

    const badFormat = await inspectAndConvertKey('not-a-pem-or-jwk').catch((err: unknown) => err);
    expect(badFormat).toBeInstanceOf(JwtError);
    if (badFormat instanceof JwtError) {
      expect(badFormat.code).toBe('unrecognizedKeyFormat');
    }
  });

  test('reports non-UTF-8 JWS payloads as structured binary byte count without altering literal UTF-8 payloads', () => {
    const header = encodeUtf8ToBase64(JSON.stringify({ alg: 'HS256' }), {
      variant: 'url',
      padding: false,
    });
    const rawBytes = new Uint8Array([0xff, 0xfe, 0x00, 0x80]);
    const binarySegment = encodeBase64Bytes(rawBytes, { variant: 'url', padding: false });
    const inspectedBinary = inspectCompactToken(`${header}.${binarySegment}.sig`);
    expect(inspectedBinary.kind).toBe('jws');
    if (inspectedBinary.kind === 'jws') {
      expect(inspectedBinary.payload).toBeNull();
      expect(inspectedBinary.payloadIsJson).toBe(false);
      expect(inspectedBinary.payloadText).toBe('');
      expect(inspectedBinary.binaryPayloadBytes).toBe(4);
    }

    const literalText = '[Binary payload: 4 bytes]';
    const textSegment = encodeUtf8ToBase64(literalText, { variant: 'url', padding: false });
    const inspectedText = inspectCompactToken(`${header}.${textSegment}.sig`);
    expect(inspectedText.kind).toBe('jws');
    if (inspectedText.kind === 'jws') {
      expect(inspectedText.payload).toBeNull();
      expect(inspectedText.payloadIsJson).toBe(false);
      expect(inspectedText.payloadText).toBe(literalText);
      expect(inspectedText.binaryPayloadBytes).toBeUndefined();
    }
  });
});
