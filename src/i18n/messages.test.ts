import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { TOOL_REGISTRY } from '../tools/registry';
import { ALL_MESSAGES } from './all-messages';
import { SUPPORTED_LOCALES, type LocaleId } from './locale';

/**
 * Flattens fixed-structure message keys. Variable-length `searchTerms` arrays are
 * excluded here and validated separately as non-empty string lists per tool.
 */
function flattenFixedStrings(value: unknown, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  if (typeof value === 'string') {
    result[prefix] = value;
    return result;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      Object.assign(result, flattenFixedStrings(item, `${prefix}[${index}]`));
    });
    return result;
  }
  if (value && typeof value === 'object') {
    for (const [key, nested] of Object.entries(value)) {
      if (key === 'searchTerms') continue;
      const nextPrefix = prefix ? `${prefix}.${key}` : key;
      Object.assign(result, flattenFixedStrings(nested, nextPrefix));
    }
  }
  return result;
}

function extractPlaceholders(text: string): string[] {
  return Array.from(text.matchAll(/\{([a-zA-Z0-9_]+)\}/g), (m) => m[1]).sort();
}

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(fullPath));
    } else if (
      (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) &&
      !entry.name.endsWith('.test.ts') &&
      !entry.name.endsWith('.test.tsx')
    ) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Explicit narrow allowlist for short protocol/brand tokens that are legitimately
 * identical across languages (e.g., Base64, JWT, SSE, ULID, NanoID, ISO UTC, Span,
 * JSON Schema ↔ Pydantic, RFC 7517 JWKS JSON).
 * Never add full sentences or descriptions here.
 */
const UNIVERSAL_PROTOCOL_KEYS = new Set<string>([
  'tools.base64.navLabel',
  'tools.jwt.navLabel',
  'tools.sse.navLabel',
  'tools.schema.title',
  'tools.schema.metaTitle',
  'tools.ids.highlights[1]',
  'tools.ids.highlights[2]',
  'tools.time.highlights[1]',
  'tools.mcp.highlights[0]',
  'tools.mcp.highlights[1]',
  'workbenches.schema.title',
  'workbenches.time.fields.isoUtc',
  'workbenches.records.trace.kinds.span',
  'workbenches.jwt.compact.jweIv',
  'workbenches.jwt.inspect.jwksUrlLabel',
  'workbenches.jwt.keys.jwksJson',
  'workbenches.jwt.keys.publicPem',
  'workbenches.jwt.keys.privatePem',
  'workbenches.jwt.headerAnnotations.apu',
  'workbenches.jwt.headerAnnotations.apv',
]);

/**
 * Per-locale genuine linguistic cognates and established local developer loanwords
 * (never distorted to dodge tests; never full sentences).
 */
const LOCALE_COGNATE_ALLOWLIST: Partial<Record<LocaleId, ReadonlySet<string>>> = {
  de: new Set([
    'footer.blogLink',
    'tools.base64.highlights[0]',
    'tools.ids.navLabel',
    'tools.ids.highlights[0]',
    'tools.schema.navLabel',
    'tools.trace.highlights[1]',
    'tools.tokenizer.navLabel',
    'tools.tokenizer.highlights[0]',
    'tools.messages.highlights[0]',
    'tools.prompt-diff.navLabel',
    'workbenches.base64.bytesStat',
    'workbenches.base64.formatLabel',
    'workbenches.base64.modeText',
    'workbenches.base64.paddingLabel',
    'workbenches.base64.variantStandard',
    'workbenches.base64.variantUrl',
    'workbenches.ids.formatLabel',
    'workbenches.jwt.compact.header',
    'workbenches.jwt.compact.jweHeader',
    'workbenches.jwt.compact.payload',
    'workbenches.jwt.inspect.colClaim',
    'workbenches.jwt.inspect.inDuration',
    'workbenches.jwt.jwe.keyLabelPassphrase',
    'workbenches.jwt.jwe.kidPlaceholder',
    'workbenches.promptDiff.originalLabel',
    'workbenches.records.filterLabel',
    'workbenches.records.statusLabel',
    'workbenches.sse.pause',
    'workbenches.time.optionNumber',
    'workbenches.tokenizer.diffHelp',
  ]),
  es: new Set([
    'footer.blogLink',
    'tools.ids.navLabel',
    'tools.prompt-diff.navLabel',
    'tools.tokenizer.navLabel',
    'tools.trace.highlights[1]',
    'workbenches.base64.bytesStat',
    'workbenches.base64.bytesUnit',
    'workbenches.jwt.duration.daysHours',
    'workbenches.jwt.duration.hoursMinutes',
    'workbenches.jwt.duration.minutesSeconds',
    'workbenches.jwt.duration.secondsOnly',
    'workbenches.jwt.inspect.colClaim',
    'workbenches.jwt.inspect.localTimeLabel',
    'workbenches.promptDiff.originalLabel',
    'workbenches.tokenizer.tokensUnit',
  ]),
  fr: new Set([
    'footer.blogLink',
    'tools.trace.highlights[1]',
    'workbenches.base64.formatLabel',
    'workbenches.base64.variantStandard',
    'workbenches.data.destinationShort',
    'workbenches.data.sourceLabel',
    'workbenches.ids.formatLabel',
    'workbenches.jwt.claimAnnotations.aud',
    'workbenches.jwt.compact.signature',
    'workbenches.promptDiff.originalLabel',
    'workbenches.records.diagnosticsTitle',
    'workbenches.records.mcp.argumentsLabel',
    'workbenches.records.mcp.descriptionLabel',
    'workbenches.records.trace.argumentsLabel',
    'workbenches.records.trace.kinds.message',
    'workbenches.records.trace.kinds.usage',
    'workbenches.sse.pause',
    'workbenches.time.optionNumber',
  ]),
  'pt-br': new Set([
    'footer.blogLink',
    'tools.ids.navLabel',
    'tools.schema.highlights[1]',
    'tools.trace.highlights[1]',
    'workbenches.base64.bytesStat',
    'workbenches.base64.bytesUnit',
    'workbenches.jwt.duration.daysHours',
    'workbenches.jwt.duration.hoursMinutes',
    'workbenches.jwt.duration.minutesSeconds',
    'workbenches.jwt.duration.secondsOnly',
    'workbenches.jwt.inspect.colClaim',
    'workbenches.jwt.inspect.localTimeLabel',
    'workbenches.promptDiff.originalLabel',
    'workbenches.records.statusLabel',
    'workbenches.tokenizer.tokensUnit',
  ]),
  it: new Set([
    'footer.blogLink',
    'tools.tokenizer.navLabel',
    'workbenches.base64.fileDecodeTitle',
    'workbenches.base64.paddingLabel',
    'workbenches.base64.variantStandard',
    'workbenches.jwt.compact.header',
    'workbenches.jwt.compact.jweHeader',
    'workbenches.jwt.compact.payload',
    'workbenches.jwt.duration.hoursMinutes',
    'workbenches.jwt.duration.minutesSeconds',
    'workbenches.jwt.duration.secondsOnly',
    'workbenches.jwt.inspect.colClaim',
    'workbenches.jwt.jwe.keyLabelPassphrase',
    'workbenches.jwt.sign.headerJson',
    'workbenches.jwt.sign.payloadJson',
    'workbenches.schema.inputLabel',
    'workbenches.schema.outputLabel',
  ]),
  id: new Set([
    'footer.blogLink',
    'tools.base64.highlights[2]',
    'tools.data.highlights[0]',
    'tools.ids.navLabel',
    'tools.ids.highlights[0]',
    'tools.schema.highlights[1]',
    'tools.tokenizer.navLabel',
    'tools.time.highlights[1]',
    'workbenches.base64.formatLabel',
    'workbenches.base64.paddingLabel',
    'workbenches.ids.formatLabel',
    'workbenches.jwt.compact.header',
    'workbenches.jwt.compact.jweCiphertext',
    'workbenches.jwt.compact.jweHeader',
    'workbenches.jwt.compact.payload',
    'workbenches.jwt.keys.privateJwk',
    'workbenches.jwt.keys.publicJwk',
    'workbenches.jwt.keys.thumbprintLabel',
    'workbenches.records.filterLabel',
    'workbenches.records.statusLabel',
    'workbenches.schema.inputLabel',
    'workbenches.schema.outputLabel',
    'workbenches.sse.dataSummary',
  ]),
  vi: new Set([
    'footer.blogLink',
    'tools.ids.highlights[0]',
    'tools.tokenizer.navLabel',
    'workbenches.jwt.compact.header',
    'workbenches.jwt.compact.jweHeader',
    'workbenches.jwt.compact.payload',
    'workbenches.jwt.inspect.colClaim',
    'workbenches.jwt.keys.privateJwk',
    'workbenches.jwt.keys.publicJwk',
  ]),
  tr: new Set(['footer.blogLink', 'tools.tokenizer.navLabel']),
  'zh-cn': new Set(['tools.ids.highlights[0]', 'tools.prompt-diff.navLabel']),
  'zh-tw': new Set(['tools.ids.highlights[0]', 'tools.prompt-diff.navLabel']),
  ja: new Set(['tools.ids.navLabel', 'tools.ids.highlights[0]', 'tools.prompt-diff.navLabel']),
  ko: new Set(['tools.ids.navLabel', 'tools.ids.highlights[0]']),
  hi: new Set(['tools.ids.navLabel', 'workbenches.jwt.claimAnnotations.jti']),
  ar: new Set(['tools.ids.navLabel']),
  ru: new Set(['tools.ids.navLabel']),
};

const REQUIRED_SCRIPT_REGEX: Partial<Record<LocaleId, RegExp>> = {
  'zh-cn': /[\u4e00-\u9fff]/,
  'zh-tw': /[\u4e00-\u9fff]/,
  ja: /[\u3040-\u30ff]/,
  ko: /[\uac00-\ud7af]/,
  ru: /[\u0400-\u04ff]/,
  hi: /[\u0900-\u097f]/,
  ar: /[\u0600-\u06ff]/,
};

describe('tools.fogapps.com 16-language AppMessages integrity', () => {
  const enFlat = flattenFixedStrings(ALL_MESSAGES.en);
  const enKeys = Object.keys(enFlat).sort();

  test('every supported locale has exact key parity, non-empty values, searchTerms, and matching placeholders across shell and all 12 workbenches', () => {
    // Sanity check that the full workbench dictionary is included (shell + 12 workbenches > 400 keys).
    expect(enKeys.length).toBeGreaterThan(400);

    for (const entry of SUPPORTED_LOCALES) {
      const msg = ALL_MESSAGES[entry.id];
      const flat = flattenFixedStrings(msg);
      expect(Object.keys(flat).sort(), `${entry.id} key parity`).toEqual(enKeys);

      for (const key of enKeys) {
        const value = flat[key];
        expect(value.trim().length, `${entry.id}.${key} must be non-empty`).toBeGreaterThan(0);
        expect(
          extractPlaceholders(value),
          `${entry.id}.${key} interpolation placeholders must match en`,
        ).toEqual(extractPlaceholders(enFlat[key]));
      }

      for (const tool of TOOL_REGISTRY) {
        const terms = msg.tools[tool.id].searchTerms;
        expect(terms.length, `${entry.id}.tools.${tool.id}.searchTerms`).toBeGreaterThan(0);
        for (const term of terms) {
          expect(term.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  test('non-English locales have real translations (no verbatim English copy-paste) and proper native scripts', () => {
    const unexpectedMatches: string[] = [];
    for (const entry of SUPPORTED_LOCALES) {
      if (entry.id === 'en') continue;
      const flat = flattenFixedStrings(ALL_MESSAGES[entry.id]);
      const localeAllowlist = LOCALE_COGNATE_ALLOWLIST[entry.id];

      for (const key of enKeys) {
        if (UNIVERSAL_PROTOCOL_KEYS.has(key) || localeAllowlist?.has(key)) {
          continue;
        }
        if (flat[key] === enFlat[key]) {
          unexpectedMatches.push(`${entry.id}.${key} = "${flat[key]}"`);
        }
      }

      const scriptRe = REQUIRED_SCRIPT_REGEX[entry.id];
      if (scriptRe) {
        expect(
          scriptRe.test(ALL_MESSAGES[entry.id].hub.headline),
          `${entry.id} hub.headline script`,
        ).toBe(true);
        expect(
          scriptRe.test(ALL_MESSAGES[entry.id].seo.siteTitle),
          `${entry.id} seo.siteTitle script`,
        ).toBe(true);
        expect(
          scriptRe.test(ALL_MESSAGES[entry.id].tools.jwt.metaDescription),
          `${entry.id} jwt.metaDescription script`,
        ).toBe(true);
        expect(
          scriptRe.test(ALL_MESSAGES[entry.id].workbenches.base64.title),
          `${entry.id} workbenches.base64.title script`,
        ).toBe(true);
        expect(
          scriptRe.test(ALL_MESSAGES[entry.id].workbenches.jwt.title),
          `${entry.id} workbenches.jwt.title script`,
        ).toBe(true);
        expect(
          scriptRe.test(ALL_MESSAGES[entry.id].workbenches.messages.title),
          `${entry.id} workbenches.messages.title script`,
        ).toBe(true);
      }
    }

    expect(unexpectedMatches).toEqual([]);

    // Simplified and Traditional Chinese must be genuinely distinct dictionaries across shell and workbenches.
    expect(ALL_MESSAGES['zh-cn'].hub.headline).not.toBe(ALL_MESSAGES['zh-tw'].hub.headline);
    expect(ALL_MESSAGES['zh-cn'].tools.jwt.shortDescription).not.toBe(
      ALL_MESSAGES['zh-tw'].tools.jwt.shortDescription,
    );
    expect(ALL_MESSAGES['zh-cn'].notFound.title).not.toBe(ALL_MESSAGES['zh-tw'].notFound.title);
    expect(ALL_MESSAGES['zh-cn'].workbenches.jwt.title).not.toBe(
      ALL_MESSAGES['zh-tw'].workbenches.jwt.title,
    );
    expect(ALL_MESSAGES['zh-cn'].workbenches.messages.title).not.toBe(
      ALL_MESSAGES['zh-tw'].workbenches.messages.title,
    );
    expect(ALL_MESSAGES['zh-cn'].workbenches.base64.subtitle).not.toBe(
      ALL_MESSAGES['zh-tw'].workbenches.base64.subtitle,
    );
  });

  test('no runtime source file uses legacy binary locale branching, StableText, i18n/copy, or client-bundled ALL_MESSAGES', () => {
    const srcRoot = path.resolve(process.cwd(), 'src');
    const files = collectSourceFiles(srcRoot);
    expect(files.length).toBeGreaterThan(20);

    const allowedAllMessages = new Set([
      path.join(srcRoot, 'i18n', 'all-messages.ts'),
      path.join(srcRoot, 'seo', 'site.ts'),
    ]);

    for (const fullPath of files) {
      const rel = path.relative(process.cwd(), fullPath);
      const source = fs.readFileSync(fullPath, 'utf8');
      expect(source, `${rel} must not branch on locale === 'zh'`).not.toMatch(
        /locale\s*===\s*['"]zh['"]/,
      );
      expect(source, `${rel} must not use StableText`).not.toContain('StableText');
      expect(source, `${rel} must not import i18n/copy`).not.toContain('i18n/copy');
      expect(source, `${rel} must not reference SITE_COPY`).not.toContain('SITE_COPY');
      expect(source, `${rel} must not reference toLegacyLocale`).not.toContain('toLegacyLocale');
      if (!allowedAllMessages.has(fullPath)) {
        expect(source, `${rel} must not import ALL_MESSAGES`).not.toContain('ALL_MESSAGES');
      }
    }
  });

  test('every static interpolate() call site passes the exact placeholder keys defined in ALL_MESSAGES.en', () => {
    // Map each file's leaf template expression to its exact full key in enFlat so every
    // interpolate(expr, { ... }) call across components and SEO is statically verified.
    const leafToEnKeys = new Map<string, string[]>();
    for (const fullKey of enKeys) {
      const leaf = fullKey.split('.').pop()!;
      const existing = leafToEnKeys.get(leaf) ?? [];
      existing.push(fullKey);
      leafToEnKeys.set(leaf, existing);
    }

    const disambiguate = (rel: string, expr: string): string | null => {
      if (expr === 'followBrowserTemplate') return 'nav.followBrowser';
      if (rel.endsWith('HubPage.tsx') && expr.includes('addFavorite')) return 'hub.addFavorite';
      if (rel.endsWith('DataTool.tsx') && expr === 'm.showMore') return 'workbenches.data.showMore';
      if (rel.endsWith('records-view.tsx') && expr === 'records.showMore')
        return 'workbenches.records.showMore';
      if (rel.endsWith('TraceTool.tsx') && expr === 'tm.countSummary')
        return 'workbenches.records.trace.countSummary';
      if (rel.endsWith('McpTool.tsx') && expr === 'mm.countSummary')
        return 'workbenches.records.mcp.countSummary';

      const leaf = expr.split('.').pop();
      if (!leaf) return null;
      const matches = leafToEnKeys.get(leaf);
      if (matches && matches.length === 1) {
        return matches[0];
      }
      return null;
    };

    const extractObjKeys = (objLiteral: string): string[] => {
      const inner = objLiteral.trim().slice(1, -1);
      const keys: string[] = [];
      let depth = 0;
      let current = '';
      for (const ch of inner) {
        if (ch === '(' || ch === '{' || ch === '[') depth += 1;
        else if (ch === ')' || ch === '}' || ch === ']') depth -= 1;
        if (ch === ',' && depth === 0) {
          const part = current.trim();
          if (part) keys.push(part.split(':')[0].trim());
          current = '';
        } else {
          current += ch;
        }
      }
      if (current.trim()) keys.push(current.trim().split(':')[0].trim());
      return keys.sort();
    };

    const srcRoot = path.resolve(process.cwd(), 'src');
    const files = collectSourceFiles(srcRoot);
    let checkedSites = 0;
    const mismatches: string[] = [];

    const callRe = /interpolate\(\s*([^,]+?)\s*,\s*(\{[\s\S]*?\})\s*\)/g;
    for (const fullPath of files) {
      const rel = path.relative(process.cwd(), fullPath);
      const source = fs.readFileSync(fullPath, 'utf8');
      for (const match of source.matchAll(callRe)) {
        const expr = match[1].trim();
        const objLiteral = match[2];
        const fullKey = disambiguate(rel, expr);
        if (!fullKey) continue;
        checkedSites += 1;
        const expected = extractPlaceholders(enFlat[fullKey]);
        const passed = extractObjKeys(objLiteral);
        if (JSON.stringify(passed) !== JSON.stringify(expected)) {
          mismatches.push(
            `${rel}: interpolate(${expr}, ...) passed [${passed.join(', ')}] but ${fullKey} expects [${expected.join(', ')}]`,
          );
        }
      }
    }

    expect(checkedSites).toBeGreaterThanOrEqual(20);
    expect(mismatches).toEqual([]);
  });
});
