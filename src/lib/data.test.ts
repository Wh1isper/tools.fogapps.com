import { expect, test } from 'vitest';
import {
  DataError,
  compareData,
  parseData,
  previewData,
  serializeData,
} from './data';

test('converts nested structures between JSON, YAML and TOML', () => {
  const value = parseData(
    '{"name":"mint","ports":[80,443],"server":{"active":true}}',
    'json',
  );
  expect(parseData(serializeData(value, 'yaml'), 'yaml')).toEqual(value);
  expect(parseData(serializeData(value, 'toml'), 'toml')).toEqual(value);
  expect(serializeData(value, 'json', true)).toBe(
    '{"name":"mint","ports":[80,443],"server":{"active":true}}',
  );
});

test('rejects duplicate keys, aliases, unsafe integers and special values', () => {
  expect(() => parseData('{"x":1,"x":2}', 'json')).toThrow();
  expect(() => parseData('x: 1\nx: 2', 'yaml')).toThrow();
  expect(() => parseData('a: &x [1]\nb: *x', 'yaml')).toThrow(/alias/i);
  expect(() => parseData('{"x":9007199254740993}', 'json')).toThrow(/unsafe/i);
  expect(() => parseData('x = 9007199254740993', 'toml')).toThrow(/unsafe/i);
  expect(() => parseData('x = 2020-01-01', 'toml')).toThrow(/special/i);
  expect(() => parseData('x: .inf', 'yaml')).toThrow(/number/i);
});

test('rejects values TOML cannot represent without dropping them', () => {
  expect(() => serializeData([1], 'toml')).toThrow(/root/i);
  expect(() => serializeData({ x: null }, 'toml')).toThrow(/null/i);
});

test('reports ordered array paths and mapping order separately', () => {
  expect(compareData({ a: 1, b: [2, 3] }, { b: [2, 4, 5], a: 1 })).toEqual([
    { path: '$', kind: 'key-order', before: ['a', 'b'], after: ['b', 'a'] },
    { path: '$["b"][1]', kind: 'changed', before: 3, after: 4 },
    { path: '$["b"][2]', kind: 'added', after: 5 },
  ]);
});

test('preserves keys that resemble prototype properties', () => {
  const value = parseData('{"__proto__":{"x":1},"constructor":"ok"}', 'json');
  expect(JSON.parse(serializeData(value, 'json'))).toEqual(
    JSON.parse('{"__proto__":{"x":1},"constructor":"ok"}'),
  );
});

test('rejects negative zero and malformed input with diagnostics', () => {
  expect(() => parseData('{"x":-0}', 'json')).toThrow(/negative zero/i);
  expect(() => parseData('x: [1,', 'yaml')).toThrow(/line|column/i);
  expect(() => parseData('x = 1\nx = 2', 'toml')).toThrow();
});

test('accepts an empty TOML document and a quoted negative-zero string', () => {
  expect(parseData(serializeData({}, 'toml'), 'toml')).toEqual({});
  expect(parseData('{"x":"-0"}', 'json')).toEqual({ x: '-0' });
});

test('distinguishes null, missing and the string null at array indices', () => {
  expect(
    compareData({ values: [null, 'null', null] }, { values: ['null', null] }),
  ).toEqual([
    { path: '$["values"][0]', kind: 'changed', before: null, after: 'null' },
    { path: '$["values"][1]', kind: 'changed', before: 'null', after: null },
    { path: '$["values"][2]', kind: 'removed', before: null },
  ]);
  expect(compareData({}, { value: null })).toEqual([
    { path: '$["value"]', kind: 'added', after: null },
  ]);
});

test('previews distinguish strings and null, and remain bounded for long values', () => {
  expect(previewData(null)).toBe('null');
  expect(previewData('null')).toBe('"null"');
  expect(previewData({ text: 'x'.repeat(10000) }, 40)).toHaveLength(40);
  expect(previewData({ text: 'x'.repeat(10000) }, 40)).toMatch(/…$/);
});

test('emits typed DataError codes and params for own validation rules while preserving parser errors', () => {
  const capture = (fn: () => unknown): DataError => {
    try {
      fn();
    } catch (err) {
      expect(err).toBeInstanceOf(DataError);
      return err as DataError;
    }
    throw new Error('Expected DataError');
  };

  expect(capture(() => parseData('   ', 'json')).code).toBe('emptyInput');
  expect(capture(() => serializeData([1, 2], 'toml')).code).toBe('tomlRequiresObjectRoot');
  const tomlNull = capture(() => serializeData({ a: null }, 'toml'));
  expect(tomlNull.code).toBe('tomlNoNull');
  expect(tomlNull.params).toEqual({ path: '$["a"]' });
  expect(capture(() => parseData('-0', 'json')).code).toBe('negativeZero');
  expect(capture(() => parseData('{bad', 'json')).code).toBe('externalParser');
});
