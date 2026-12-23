export type Base64Variant = 'standard' | 'url';
export type Base64LineWrap = 'none' | 64 | 76;

export interface Base64EncodeOptions {
  variant?: Base64Variant;
  padding?: boolean;
  lineWrap?: Base64LineWrap;
}

export interface Base64DecodeOptions {
  variant?: Base64Variant;
  strict?: boolean;
  requirePadding?: boolean;
}

export type Base64ErrorCode =
  | 'INVALID_BASE64_CHAR'
  | 'INVALID_BASE64_LENGTH'
  | 'INVALID_BASE64_PADDING'
  | 'NON_CANONICAL_BASE64'
  | 'INVALID_UTF8'
  | 'INVALID_HEX'
  | 'INVALID_DATA_URL';

export class Base64Error extends Error {
  readonly code: Base64ErrorCode;

  constructor(code: Base64ErrorCode, message: string) {
    super(message);
    this.name = 'Base64Error';
    this.code = code;
  }
}

function makeBase64Error(code: Base64ErrorCode, message: string): Base64Error {
  return new Base64Error(code, message);
}

const STANDARD_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const URL_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

const STANDARD_DECODE_TABLE = new Int16Array(128).fill(-1);
const URL_DECODE_TABLE = new Int16Array(128).fill(-1);
const ANY_DECODE_TABLE = new Int16Array(128).fill(-1);

for (let i = 0; i < 64; i += 1) {
  STANDARD_DECODE_TABLE[STANDARD_ALPHABET.charCodeAt(i)] = i;
  URL_DECODE_TABLE[URL_ALPHABET.charCodeAt(i)] = i;
  ANY_DECODE_TABLE[STANDARD_ALPHABET.charCodeAt(i)] = i;
  ANY_DECODE_TABLE[URL_ALPHABET.charCodeAt(i)] = i;
}

export function encodeBase64Bytes(
  bytes: Uint8Array,
  options: Base64EncodeOptions = {},
): string {
  const variant = options.variant ?? 'standard';
  const padding = options.padding ?? variant === 'standard';
  const lineWrap = options.lineWrap ?? 'none';
  const alphabet = variant === 'url' ? URL_ALPHABET : STANDARD_ALPHABET;

  const len = bytes.length;
  if (len === 0) {
    return '';
  }

  const out: string[] = [];
  let i = 0;

  for (; i + 2 < len; i += 3) {
    const triple = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out.push(
      alphabet[(triple >>> 18) & 0x3f],
      alphabet[(triple >>> 12) & 0x3f],
      alphabet[(triple >>> 6) & 0x3f],
      alphabet[triple & 0x3f],
    );
  }

  const remainder = len - i;
  if (remainder === 1) {
    const b0 = bytes[i];
    out.push(alphabet[(b0 >>> 2) & 0x3f], alphabet[(b0 << 4) & 0x3f]);
    if (padding) {
      out.push('=', '=');
    }
  } else if (remainder === 2) {
    const pair = (bytes[i] << 8) | bytes[i + 1];
    out.push(
      alphabet[(pair >>> 10) & 0x3f],
      alphabet[(pair >>> 4) & 0x3f],
      alphabet[(pair << 2) & 0x3f],
    );
    if (padding) {
      out.push('=');
    }
  }

  const raw = out.join('');
  if (lineWrap === 'none') {
    return raw;
  }

  const lines: string[] = [];
  for (let pos = 0; pos < raw.length; pos += lineWrap) {
    lines.push(raw.slice(pos, pos + lineWrap));
  }
  return lines.join('\n');
}

export function decodeBase64ToBytes(
  input: string,
  options: Base64DecodeOptions = {},
): Uint8Array {
  const variant = options.variant ?? 'standard';
  const strict = options.strict ?? false;
  const requirePadding = options.requirePadding ?? false;

  const cleaned = input.replace(/[\r\n\t ]+/g, '');
  if (cleaned.length === 0) {
    return new Uint8Array(0);
  }

  const firstPad = cleaned.indexOf('=');
  let padCount = 0;
  let body = cleaned;

  if (firstPad !== -1) {
    for (let i = firstPad; i < cleaned.length; i += 1) {
      if (cleaned[i] !== '=') {
        throw makeBase64Error(
          'INVALID_BASE64_PADDING',
          'Unexpected characters after Base64 "=" padding.',
        );
      }
    }
    padCount = cleaned.length - firstPad;
    if (padCount > 2) {
      throw makeBase64Error(
        'INVALID_BASE64_PADDING',
        `Invalid Base64 padding: expected at most 2 "=" characters, got ${padCount}.`,
      );
    }
    if (cleaned.length % 4 !== 0) {
      throw makeBase64Error(
        'INVALID_BASE64_PADDING',
        'Padded Base64 input must have a length divisible by 4.',
      );
    }
    body = cleaned.slice(0, firstPad);
  } else if (strict && requirePadding && cleaned.length % 4 !== 0) {
    throw makeBase64Error(
      'INVALID_BASE64_PADDING',
      'Strict mode with padding enabled requires "=" padding to a multiple of 4 characters.',
    );
  }

  const mod = body.length % 4;
  if (mod === 1) {
    throw makeBase64Error(
      'INVALID_BASE64_LENGTH',
      'Invalid Base64 length: a lone trailing character cannot represent a full byte.',
    );
  }

  if (padCount > 0 && ((mod === 2 && padCount !== 2) || (mod === 3 && padCount !== 1) || mod === 0)) {
    throw makeBase64Error(
      'INVALID_BASE64_PADDING',
      'Base64 "=" padding count does not match the payload length.',
    );
  }

  const table = strict
    ? variant === 'url'
      ? URL_DECODE_TABLE
      : STANDARD_DECODE_TABLE
    : ANY_DECODE_TABLE;

  const fullGroups = Math.floor(body.length / 4);
  const tailBytes = mod === 2 ? 1 : mod === 3 ? 2 : 0;
  const output = new Uint8Array(fullGroups * 3 + tailBytes);

  let inPos = 0;
  let outPos = 0;

  const readVal = (idx: number): number => {
    const code = body.charCodeAt(idx);
    const val = code < 128 ? table[code] : -1;
    if (val === -1) {
      const ch = body[idx];
      throw makeBase64Error(
        'INVALID_BASE64_CHAR',
        strict
          ? `Invalid ${variant === 'url' ? 'Base64URL' : 'Standard Base64'} character "${ch}" at position ${idx + 1}.`
          : `Invalid Base64 character "${ch}" at position ${idx + 1}.`,
      );
    }
    return val;
  };

  for (let g = 0; g < fullGroups; g += 1) {
    const c0 = readVal(inPos++);
    const c1 = readVal(inPos++);
    const c2 = readVal(inPos++);
    const c3 = readVal(inPos++);
    const triple = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3;
    output[outPos++] = (triple >>> 16) & 0xff;
    output[outPos++] = (triple >>> 8) & 0xff;
    output[outPos++] = triple & 0xff;
  }

  if (mod === 2) {
    const c0 = readVal(inPos++);
    const c1 = readVal(inPos++);
    if (strict && (c1 & 0x0f) !== 0) {
      throw makeBase64Error(
        'NON_CANONICAL_BASE64',
        'Non-canonical Base64: trailing unused bits must be zero in strict RFC 4648 mode.',
      );
    }
    output[outPos++] = ((c0 << 2) | (c1 >>> 4)) & 0xff;
  } else if (mod === 3) {
    const c0 = readVal(inPos++);
    const c1 = readVal(inPos++);
    const c2 = readVal(inPos++);
    if (strict && (c2 & 0x03) !== 0) {
      throw makeBase64Error(
        'NON_CANONICAL_BASE64',
        'Non-canonical Base64: trailing unused bits must be zero in strict RFC 4648 mode.',
      );
    }
    output[outPos++] = ((c0 << 2) | (c1 >>> 4)) & 0xff;
    output[outPos++] = (((c1 & 0x0f) << 4) | (c2 >>> 2)) & 0xff;
  }

  return output;
}

export function encodeUtf8ToBase64(
  text: string,
  options: Base64EncodeOptions = {},
): string {
  const bytes = new TextEncoder().encode(text);
  return encodeBase64Bytes(bytes, options);
}

export function decodeBase64ToUtf8(
  input: string,
  options: Base64DecodeOptions = {},
): string {
  const bytes = decodeBase64ToBytes(input, options);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw makeBase64Error(
      'INVALID_UTF8',
      'Decoded bytes are not valid UTF-8 text. Switch to Hex Bytes mode to inspect binary output.',
    );
  }
}

export function hexToBytes(hexInput: string): Uint8Array {
  const normalized = hexInput
    .replace(/0x/gi, '')
    .replace(/[\s:_-]+/g, '');

  if (normalized.length === 0) {
    return new Uint8Array(0);
  }
  if (normalized.length % 2 !== 0) {
    throw makeBase64Error(
      'INVALID_HEX',
      `Hex input must contain an even number of hex digits (got ${normalized.length}).`,
    );
  }
  if (!/^[0-9a-fA-F]+$/.test(normalized)) {
    throw makeBase64Error(
      'INVALID_HEX',
      'Hex input contains non-hexadecimal characters (allowed: 0-9, a-f, A-F, spaces, colons, 0x).',
    );
  }

  const out = new Uint8Array(normalized.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(normalized.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function bytesToHex(bytes: Uint8Array, spaced = false): string {
  if (bytes.length === 0) {
    return '';
  }
  const parts: string[] = new Array(bytes.length);
  for (let i = 0; i < bytes.length; i += 1) {
    parts[i] = bytes[i].toString(16).padStart(2, '0');
  }
  return spaced ? parts.join(' ') : parts.join('');
}

export function bytesToDataUrl(bytes: Uint8Array, mimeType?: string): string {
  const safeMime = (mimeType && mimeType.trim()) || 'application/octet-stream';
  const encoded = encodeBase64Bytes(bytes, {
    variant: 'standard',
    padding: true,
    lineWrap: 'none',
  });
  return `data:${safeMime};base64,${encoded}`;
}

export interface DetectedMime {
  mime: string;
  extension: string;
  source: 'data-url' | 'magic-bytes' | 'fallback';
}

function startsWithBytes(bytes: Uint8Array, sig: readonly number[], offset = 0): boolean {
  if (bytes.length < offset + sig.length) {
    return false;
  }
  for (let i = 0; i < sig.length; i += 1) {
    if (bytes[offset + i] !== sig[i]) {
      return false;
    }
  }
  return true;
}

export function detectMimeFromBytes(bytes: Uint8Array): DetectedMime {
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { mime: 'image/png', extension: 'png', source: 'magic-bytes' };
  }
  // JPEG: FF D8 FF
  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) {
    return { mime: 'image/jpeg', extension: 'jpg', source: 'magic-bytes' };
  }
  // GIF87a / GIF89a
  if (
    startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) ||
    startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
  ) {
    return { mime: 'image/gif', extension: 'gif', source: 'magic-bytes' };
  }
  // WebP: RIFF....WEBP
  if (
    startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    startsWithBytes(bytes, [0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return { mime: 'image/webp', extension: 'webp', source: 'magic-bytes' };
  }
  // PDF: %PDF-
  if (startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return { mime: 'application/pdf', extension: 'pdf', source: 'magic-bytes' };
  }
  // ZIP: PK\x03\x04 / PK\x05\x06 / PK\x07\x08
  if (
    startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
    startsWithBytes(bytes, [0x50, 0x4b, 0x05, 0x06]) ||
    startsWithBytes(bytes, [0x50, 0x4b, 0x07, 0x08])
  ) {
    return { mime: 'application/zip', extension: 'zip', source: 'magic-bytes' };
  }
  // GZIP: 1F 8B
  if (startsWithBytes(bytes, [0x1f, 0x8b])) {
    return { mime: 'application/gzip', extension: 'gz', source: 'magic-bytes' };
  }

  // SVG check (textual XML/SVG prefix)
  const headSlice = bytes.subarray(0, Math.min(bytes.length, 512));
  try {
    const headText = new TextDecoder('utf-8', { fatal: true }).decode(headSlice).trimStart();
    if (/^<svg[\s>]/i.test(headText) || (/^<\?xml[\s\S]*?<svg[\s>]/i.test(headText))) {
      return { mime: 'image/svg+xml', extension: 'svg', source: 'magic-bytes' };
    }
  } catch {
    // Binary content
  }

  return { mime: 'application/octet-stream', extension: 'bin', source: 'fallback' };
}

const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/x-icon': 'ico',
  'image/avif': 'avif',
  'application/pdf': 'pdf',
  'application/zip': 'zip',
  'application/gzip': 'gz',
  'application/json': 'json',
  'text/plain': 'txt',
  'text/html': 'html',
  'text/css': 'css',
  'text/csv': 'csv',
  'application/javascript': 'js',
  'text/javascript': 'js',
  'application/xml': 'xml',
  'text/xml': 'xml',
  'application/octet-stream': 'bin',
};

export function mimeToExtension(mime: string): string {
  const normalized = mime.split(';')[0]?.trim().toLowerCase() ?? '';
  return MIME_TO_EXT[normalized] ?? 'bin';
}

export interface ParsedDataPayload {
  bytes: Uint8Array;
  mime: string;
  extension: string;
  source: 'data-url' | 'magic-bytes' | 'fallback';
  wasDataUrl: boolean;
}

export function parseDataUrlOrBase64(input: string): ParsedDataPayload {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      bytes: new Uint8Array(0),
      mime: 'application/octet-stream',
      extension: 'bin',
      source: 'fallback',
      wasDataUrl: false,
    };
  }

  if (/^data:/i.test(trimmed)) {
    const commaIdx = trimmed.indexOf(',');
    if (commaIdx === -1) {
      throw makeBase64Error(
        'INVALID_DATA_URL',
        'Invalid Data URL: missing "," separator between metadata and payload.',
      );
    }
    const meta = trimmed.slice(5, commaIdx);
    const dataPart = trimmed.slice(commaIdx + 1);
    const segments = meta.split(';').map((s) => s.trim()).filter(Boolean);
    const isBase64 = segments.some((s) => s.toLowerCase() === 'base64');
    const explicitMime = segments.find(
      (s) => s.includes('/') && !s.includes('=') && s.toLowerCase() !== 'base64',
    );

    let bytes: Uint8Array;
    if (isBase64) {
      bytes = decodeBase64ToBytes(dataPart, { strict: false });
    } else {
      try {
        bytes = new TextEncoder().encode(decodeURIComponent(dataPart));
      } catch {
        throw makeBase64Error(
          'INVALID_DATA_URL',
          'Invalid URL-encoded Data URL payload.',
        );
      }
    }

    if (explicitMime) {
      return {
        bytes,
        mime: explicitMime.toLowerCase(),
        extension: mimeToExtension(explicitMime),
        source: 'data-url',
        wasDataUrl: true,
      };
    }

    const detected = detectMimeFromBytes(bytes);
    return {
      bytes,
      mime: detected.mime,
      extension: detected.extension,
      source: detected.source,
      wasDataUrl: true,
    };
  }

  const bytes = decodeBase64ToBytes(trimmed, { strict: false });
  const detected = detectMimeFromBytes(bytes);
  return {
    bytes,
    mime: detected.mime,
    extension: detected.extension,
    source: detected.source,
    wasDataUrl: false,
  };
}

export function formatByteSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
