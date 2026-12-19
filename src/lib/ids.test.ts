import { describe, expect, it } from 'vitest';
import { generateIds, inspectId } from './ids';

describe('identifiers', () => {
  it('generates and inspects each supported format', () => {
    for (const kind of ['uuid4', 'uuid7', 'ulid', 'nanoid'] as const) {
      const values = generateIds(kind, 10);
      expect(new Set(values).size).toBe(10);
      const result = inspectId(values[0]);
      expect(result.kind).toBe(
        kind.startsWith('uuid')
          ? 'uuid'
          : kind === 'nanoid'
            ? 'possible-nanoid'
            : 'ulid',
      );
      if (kind === 'uuid7' || kind === 'ulid')
        expect(
          Math.abs(Date.now() - Date.parse(result.timestamp!)),
        ).toBeLessThan(5000);
    }
  });
  it('enforces count bounds and validates syntax', () => {
    for (const n of [0, 1001, 1.5, NaN])
      expect(() => generateIds('uuid4', n)).toThrow();
    expect(inspectId('8' + '0'.repeat(25)).kind).toBe('unknown');
    expect(inspectId('01ARZ3NDEKTSV4RRFFQ69G5FAV')).toEqual({
      kind: 'ulid',
      timestamp: '2016-07-30T23:54:10.259Z',
    });
    expect(inspectId('00000000-0000-4000-8000-000000000000')).toEqual({
      kind: 'uuid',
      version: 4,
    });
    expect(inspectId('V1StGXR8_Z5jdHi6B-myT').kind).toBe('possible-nanoid');
    expect(inspectId('bad').kind).toBe('unknown');
  });
});
