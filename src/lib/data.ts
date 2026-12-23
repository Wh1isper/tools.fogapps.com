import {
  isAlias,
  isMap,
  isScalar,
  isSeq,
  LineCounter,
  parseDocument,
  stringify as stringifyYaml,
  visit,
} from 'yaml';
import { parse as parseToml, stringify as stringifyToml } from 'smol-toml';

export type DataFormat = 'json' | 'yaml' | 'toml';
export type DataValue =
  null | boolean | number | string | DataValue[] | { [key: string]: DataValue };

export type DataErrorCode =
  | 'nestingTooDeep'
  | 'nonFiniteOrUnsafeNumber'
  | 'negativeZeroAt'
  | 'unsafeIntegerAt'
  | 'unsupportedSpecialValue'
  | 'emptyInput'
  | 'negativeZero'
  | 'yamlAliasesUnsupported'
  | 'yamlTagsUnsupported'
  | 'mappingKeysMustBeStrings'
  | 'unsafeInteger'
  | 'tomlNoNull'
  | 'tomlRequiresObjectRoot'
  | 'tomlCannotPreserve'
  | 'externalParser';

export class DataError extends Error {
  readonly code: DataErrorCode;
  readonly params?: Record<string, string | number>;

  constructor(
    message: string,
    code: DataErrorCode = 'externalParser',
    params?: Record<string, string | number>,
  ) {
    super(message);
    this.name = 'DataError';
    this.code = code;
    this.params = params;
  }
}

function validate(
  value: unknown,
  path = '$',
  depth = 0,
): asserts value is DataValue {
  if (depth > 100)
    throw new DataError(
      `Nesting exceeds 100 levels at ${path}.`,
      'nestingTooDeep',
      { path },
    );
  if (value === null || typeof value === 'string' || typeof value === 'boolean')
    return;
  if (typeof value === 'number') {
    if (
      !Number.isFinite(value) ||
      (Number.isInteger(value) && !Number.isSafeInteger(value))
    )
      throw new DataError(
        `Non-finite or unsafe number at ${path}.`,
        'nonFiniteOrUnsafeNumber',
        { path },
      );
    if (Object.is(value, -0))
      throw new DataError(
        `Negative zero cannot be preserved at ${path}.`,
        'negativeZeroAt',
        { path },
      );
    return;
  }
  if (typeof value === 'bigint')
    throw new DataError(`Unsafe integer at ${path}.`, 'unsafeIntegerAt', {
      path,
    });
  if (Array.isArray(value)) {
    value.forEach((v, i) => validate(v, `${path}[${i}]`, depth + 1));
    return;
  }
  if (
    typeof value === 'object' &&
    (Object.getPrototypeOf(value) === Object.prototype ||
      Object.getPrototypeOf(value) === null)
  ) {
    for (const [key, item] of Object.entries(value))
      validate(item, `${path}[${JSON.stringify(key)}]`, depth + 1);
    return;
  }
  throw new DataError(
    `Unsupported special value at ${path} (for example a date or tagged value).`,
    'unsupportedSpecialValue',
    { path },
  );
}

export function parseData(text: string, format: DataFormat): DataValue {
  if (!text.trim() && format !== 'toml')
    throw new DataError('Input is empty.', 'emptyInput');
  try {
    let value: unknown;
    if (format === 'toml') {
      value = parseToml(text, { integersAsBigInt: 'asNeeded', maxDepth: 100 });
    } else {
      // JSON.parse enforces JSON grammar; YAML's syntax tree also detects duplicate keys.
      if (format === 'json') JSON.parse(text);
      const lines = new LineCounter();
      const doc = parseDocument(text, {
        schema: format === 'json' ? 'json' : 'core',
        uniqueKeys: true,
        intAsBigInt: true,
        lineCounter: lines,
        strict: true,
      });
      if (doc.errors.length) throw doc.errors[0];
      if (doc.warnings.length) throw doc.warnings[0];
      visit(doc, (_key, node) => {
        if (
          isScalar(node) &&
          (typeof node.value === 'number' || typeof node.value === 'bigint') &&
          typeof node.source === 'string' &&
          /^-0(?:\.0*)?(?:e[+-]?\d+)?$/i.test(node.source)
        )
          throw new DataError(
            'Negative zero cannot be preserved.',
            'negativeZero',
          );
        if (isAlias(node))
          throw new DataError(
            'YAML aliases are not expanded; replace aliases with explicit values.',
            'yamlAliasesUnsupported',
          );
        if ((isMap(node) || isSeq(node) || isScalar(node)) && node.tag)
          throw new DataError(
            'Explicit YAML tags are not supported.',
            'yamlTagsUnsupported',
          );
        if (isMap(node))
          for (const pair of node.items) {
            if (!isScalar(pair.key) || typeof pair.key.value !== 'string')
              throw new DataError(
                'Mapping keys must be strings. Quote numeric or complex keys.',
                'mappingKeysMustBeStrings',
              );
          }
      });
      value = doc.toJS({ maxAliasCount: 0 });
      // YAML's bigint mode keeps integer tokens exact before conversion.
      const normalize = (v: unknown): unknown => {
        if (typeof v === 'bigint') {
          if (
            v > BigInt(Number.MAX_SAFE_INTEGER) ||
            v < BigInt(Number.MIN_SAFE_INTEGER)
          )
            throw new DataError(
              'Unsafe integer; quote it to preserve its digits.',
              'unsafeInteger',
            );
          return Number(v);
        }
        if (Array.isArray(v)) return v.map(normalize);
        if (
          v &&
          typeof v === 'object' &&
          Object.getPrototypeOf(v) === Object.prototype
        ) {
          for (const k of Object.keys(v))
            Object.defineProperty(v, k, {
              value: normalize((v as Record<string, unknown>)[k]),
              enumerable: true,
              writable: true,
              configurable: true,
            });
        }
        return v;
      };
      value = normalize(value);
    }
    validate(value);
    return value;
  } catch (error) {
    if (error instanceof DataError) throw error;
    throw new DataError(
      error instanceof Error ? error.message : String(error),
      'externalParser',
    );
  }
}

function assertToml(value: DataValue, path = '$'): void {
  if (value === null)
    throw new DataError(`TOML has no null value at ${path}.`, 'tomlNoNull', {
      path,
    });
  if (Array.isArray(value))
    value.forEach((v, i) => assertToml(v, `${path}[${i}]`));
  else if (typeof value === 'object')
    for (const [key, item] of Object.entries(value))
      assertToml(item, `${path}[${JSON.stringify(key)}]`);
}

export function serializeData(
  value: DataValue,
  format: DataFormat,
  minify = false,
): string {
  validate(value);
  if (format === 'json')
    return JSON.stringify(value, null, minify ? undefined : 2);
  if (format === 'yaml') return stringifyYaml(value, { lineWidth: 0 });
  if (value === null || Array.isArray(value) || typeof value !== 'object')
    throw new DataError(
      'TOML requires an object at the document root.',
      'tomlRequiresObjectRoot',
    );
  assertToml(value);
  try {
    const output = stringifyToml(value);
    if (
      compareData(value, parseData(output, 'toml')).some(
        (d) => d.kind !== 'key-order',
      )
    )
      throw new DataError(
        'TOML serialization cannot preserve this structure.',
        'tomlCannotPreserve',
      );
    return output;
  } catch (error) {
    if (error instanceof DataError) throw error;
    throw new DataError(
      error instanceof Error ? error.message : String(error),
      'externalParser',
    );
  }
}

export type DataDifference =
  | { path: string; kind: 'added'; after: DataValue }
  | { path: string; kind: 'removed'; before: DataValue }
  | { path: string; kind: 'changed'; before: DataValue; after: DataValue }
  | { path: string; kind: 'key-order'; before: string[]; after: string[] };

/** JSON-like previews with bounded work and output, even for large nested values. */
export function previewData(value: DataValue, limit = 120): string {
  let output = '';
  let truncated = false;
  const append = (text: string) => {
    const remaining = limit - output.length;
    if (text.length > remaining) {
      output += text.slice(0, remaining);
      truncated = true;
    } else output += text;
  };
  const render = (item: DataValue) => {
    if (truncated) return;
    if (typeof item === 'string') {
      // Slice before escaping so very large strings do not create large temporary copies.
      const part = item.slice(0, limit + 1);
      append(JSON.stringify(part));
      if (part.length < item.length) truncated = true;
    } else if (Array.isArray(item)) {
      append('[');
      for (let i = 0; i < item.length && !truncated; i++) {
        if (i) append(', ');
        render(item[i]);
      }
      append(']');
    } else if (item !== null && typeof item === 'object') {
      append('{');
      let first = true;
      for (const key in item) {
        if (truncated) break;
        if (!Object.hasOwn(item, key)) continue;
        if (!first) append(', ');
        first = false;
        render(key);
        append(': ');
        render(item[key]);
      }
      append('}');
    } else append(JSON.stringify(item));
  };
  render(value);
  return truncated ? `${output.slice(0, Math.max(0, limit - 1))}…` : output;
}
export function compareData(
  left: DataValue,
  right: DataValue,
): DataDifference[] {
  const result: DataDifference[] = [];
  const walk = (a: DataValue, b: DataValue, path: string) => {
    if (Array.isArray(a) && Array.isArray(b)) {
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const p = `${path}[${i}]`;
        if (i >= a.length) result.push({ path: p, kind: 'added', after: b[i] });
        else if (i >= b.length)
          result.push({ path: p, kind: 'removed', before: a[i] });
        else walk(a[i], b[i], p);
      }
    } else if (
      a &&
      b &&
      typeof a === 'object' &&
      typeof b === 'object' &&
      !Array.isArray(a) &&
      !Array.isArray(b)
    ) {
      const ak = Object.keys(a),
        bk = Object.keys(b);
      if (
        ak.length === bk.length &&
        ak.every((k) => Object.hasOwn(b, k)) &&
        ak.some((k, i) => k !== bk[i])
      )
        result.push({ path, kind: 'key-order', before: ak, after: bk });
      for (const k of ak) {
        const p = `${path}[${JSON.stringify(k)}]`;
        if (!Object.hasOwn(b, k))
          result.push({ path: p, kind: 'removed', before: a[k] });
        else walk(a[k], b[k], p);
      }
      for (const k of bk)
        if (!Object.hasOwn(a, k))
          result.push({
            path: `${path}[${JSON.stringify(k)}]`,
            kind: 'added',
            after: b[k],
          });
    } else if (!Object.is(a, b))
      result.push({ path, kind: 'changed', before: a, after: b });
  };
  walk(left, right, '$');
  return result;
}
