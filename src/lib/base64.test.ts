import { describe, expect, test } from 'vitest';
import {
  bytesToDataUrl,
  bytesToHex,
  decodeBase64ToBytes,
  decodeBase64ToUtf8,
  detectMimeFromBytes,
  encodeBase64Bytes,
  encodeUtf8ToBase64,
  hexToBytes,
  parseDataUrlOrBase64,
} from './base64';

describe('base64 RFC 4648 core', () => {
  test('matches RFC 4648 Section 10 test vectors', () => {
    const vectors: [string, string][] = [
      ['', ''],
      ['f', 'Zg=='],
      ['fo', 'Zm8='],
      ['foo', 'Zm9v'],
      ['foob', 'Zm9vYg=='],
      ['fooba', 'Zm9vYmE='],
      ['foobar', 'Zm9vYmFy'],
    ];

    for (const [plain, encoded] of vectors) {
      expect(encodeUtf8ToBase64(plain, { variant: 'standard', padding: true })).toBe(encoded);
      expect(decodeBase64ToUtf8(encoded, { variant: 'standard', strict: true, requirePadding: true })).toBe(plain);
    }
  });

  test('roundtrips Unicode, CJK, and multi-byte characters safely', () => {
    const sample = '你好，fogapps.com — Café naïve 日本語 한국어 ✓ 𝄞';
    const encoded = encodeUtf8ToBase64(sample, { variant: 'standard', padding: true });
    expect(decodeBase64ToUtf8(encoded)).toBe(sample);
  });

  test('supports URL-safe alphabet and unpadded encoding/decoding', () => {
    const bytes = new Uint8Array([0xfb, 0xff, 0xfe, 0x3f, 0xef]);
    const standard = encodeBase64Bytes(bytes, { variant: 'standard', padding: true });
    const urlSafe = encodeBase64Bytes(bytes, { variant: 'url', padding: false });

    expect(standard).toContain('+');
    expect(standard).toContain('/');
    expect(standard.endsWith('=')).toBe(true);

    expect(urlSafe).not.toContain('+');
    expect(urlSafe).not.toContain('/');
    expect(urlSafe).not.toContain('=');
    expect(urlSafe).toContain('-');
    expect(urlSafe).toContain('_');

    expect(decodeBase64ToBytes(urlSafe, { variant: 'url', strict: false })).toEqual(bytes);
    expect(decodeBase64ToBytes(urlSafe, { variant: 'url', strict: true })).toEqual(bytes);
    expect(() =>
      decodeBase64ToBytes(urlSafe, { variant: 'standard', strict: true }),
    ).toThrow(/Invalid Standard Base64 character/);
  });

  test('supports 64-char PEM and 76-char MIME line wrapping and strips whitespace on decode', () => {
    const text = 'The quick brown fox jumps over the lazy dog. '.repeat(5);
    const wrapped64 = encodeUtf8ToBase64(text, { variant: 'standard', padding: true, lineWrap: 64 });
    const wrapped76 = encodeUtf8ToBase64(text, { variant: 'standard', padding: true, lineWrap: 76 });

    expect(wrapped64.split('\n')[0].length).toBe(64);
    expect(wrapped76.split('\n')[0].length).toBe(76);
    expect(decodeBase64ToUtf8(wrapped64)).toBe(text);
    expect(decodeBase64ToUtf8(wrapped76)).toBe(text);
  });

  test('rejects malformed Base64 and non-canonical trailing bits in strict mode', () => {
    expect(() => decodeBase64ToBytes('abc!def')).toThrow(/Invalid Base64 character/);
    expect(() => decodeBase64ToBytes('abcde')).toThrow(/Invalid Base64 length/);
    expect(() => decodeBase64ToBytes('Zg=A')).toThrow(/Unexpected characters after Base64/);
    expect(() =>
      decodeBase64ToBytes('Zg', { variant: 'standard', strict: true, requirePadding: true }),
    ).toThrow(/requires "=" padding/);
    // 'Zh==' has non-zero lower 4 bits in 'h' (index 33 = 0b100001) for a 1-byte tail
    expect(() =>
      decodeBase64ToBytes('Zh==', { variant: 'standard', strict: true }),
    ).toThrow(/Non-canonical Base64/);
    // Invalid UTF-8 byte sequence (0xff 0xfe)
    const nonUtf8 = encodeBase64Bytes(new Uint8Array([0xff, 0xfe]));
    expect(() => decodeBase64ToUtf8(nonUtf8)).toThrow(/not valid UTF-8/);
  });

  test('roundtrips Hex bytes and rejects malformed Hex input', () => {
    const bytes = hexToBytes('0xDE 0xAD : be ef 00 ff');
    expect(bytes).toEqual(new Uint8Array([0xde, 0xad, 0xbe, 0xef, 0x00, 0xff]));
    expect(bytesToHex(bytes)).toBe('deadbeef00ff');
    expect(bytesToHex(bytes, true)).toBe('de ad be ef 00 ff');

    expect(() => hexToBytes('abc')).toThrow(/even number/);
    expect(() => hexToBytes('zzzz')).toThrow(/non-hexadecimal/);
  });

  test('parses Data URLs and detects MIME via magic bytes', () => {
    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    const pdfHeader = new TextEncoder().encode('%PDF-1.7\n%demo');
    const svgBytes = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    const zipBytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);
    const webpBytes = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0x10, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
    ]);

    expect(detectMimeFromBytes(pngHeader).mime).toBe('image/png');
    expect(detectMimeFromBytes(pdfHeader).mime).toBe('application/pdf');
    expect(detectMimeFromBytes(svgBytes).mime).toBe('image/svg+xml');
    expect(detectMimeFromBytes(zipBytes).mime).toBe('application/zip');
    expect(detectMimeFromBytes(webpBytes).mime).toBe('image/webp');

    const dataUrl = bytesToDataUrl(pngHeader, 'image/png');
    const parsedFromUrl = parseDataUrlOrBase64(dataUrl);
    expect(parsedFromUrl.wasDataUrl).toBe(true);
    expect(parsedFromUrl.mime).toBe('image/png');
    expect(parsedFromUrl.extension).toBe('png');
    expect(parsedFromUrl.bytes).toEqual(pngHeader);

    const rawBase64 = encodeBase64Bytes(pngHeader);
    const parsedFromRaw = parseDataUrlOrBase64(rawBase64);
    expect(parsedFromRaw.wasDataUrl).toBe(false);
    expect(parsedFromRaw.mime).toBe('image/png');
    expect(parsedFromRaw.source).toBe('magic-bytes');

    expect(() => parseDataUrlOrBase64('data:image/png;base64')).toThrow(/Invalid Data URL/);
  });
});
