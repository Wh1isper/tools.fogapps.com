import { describe, expect, it } from 'vitest';
import { convertTime, describeInstant, nextCron } from './time';

describe('time conversion', () => {
  it('supports zero, negative and exact fractional outputs', () => {
    expect(convertTime('0', 'seconds', 'UTC').instants).toEqual([
      '1970-01-01T00:00:00Z',
    ]);
    expect(convertTime('-1', 'milliseconds', 'UTC').instants).toEqual([
      '1969-12-31T23:59:59.999Z',
    ]);
    expect(describeInstant('1969-12-31T23:59:59.999Z', 'UTC').seconds).toBe(
      '-0.001',
    );
    expect(() => convertTime('', 'seconds', 'UTC')).toThrow();
    expect(convertTime('1.5', 'seconds', 'UTC').instants).toEqual([
      '1970-01-01T00:00:01.5Z',
    ]);
    expect(convertTime('-0.000000001', 'seconds', 'UTC').instants).toEqual([
      '1969-12-31T23:59:59.999999999Z',
    ]);
    expect(convertTime('-0.000001', 'milliseconds', 'UTC').instants).toEqual([
      '1969-12-31T23:59:59.999999999Z',
    ]);
    expect(() => convertTime('0.0000000001', 'seconds', 'UTC')).toThrow();
    expect(() => convertTime('0.0000001', 'milliseconds', 'UTC')).toThrow();
    expect(() => convertTime('1e3', 'seconds', 'UTC')).toThrow();
    for (const iso of [
      '1969-12-31T23:59:59.999999999Z',
      '2024-01-01T00:00:00.123456789Z',
    ]) {
      const representations = describeInstant(iso, 'UTC');
      expect(
        convertTime(representations.seconds, 'seconds', 'UTC').instants[0],
      ).toBe(iso);
      expect(
        convertTime(representations.milliseconds, 'milliseconds', 'UTC')
          .instants[0],
      ).toBe(iso);
    }
  });
  it('requires an offset for absolute ISO and validates zones', () => {
    expect(
      convertTime('2024-01-01T08:00:00+08:00', 'iso', 'UTC').instants[0],
    ).toBe('2024-01-01T00:00:00Z');
    expect(() => convertTime('2024-01-01T00:00', 'iso', 'UTC')).toThrow();
    expect(() =>
      convertTime('2024-01-01T00:00+08:00', 'local', 'UTC'),
    ).toThrow();
    expect(() => convertTime('0', 'seconds', 'Not/AZone')).toThrow();
  });
  it('reports spring gaps and both autumn instants', () => {
    expect(
      convertTime('2024-03-10T02:30', 'local', 'America/New_York'),
    ).toEqual({ warning: 'gap', instants: [] });
    expect(
      convertTime('2024-11-03T01:30', 'local', 'America/New_York'),
    ).toEqual({
      warning: 'ambiguous',
      instants: ['2024-11-03T05:30:00Z', '2024-11-03T06:30:00Z'],
    });
    expect(
      convertTime('2024-11-03T03:30', 'local', 'America/New_York').instants,
    ).toEqual(['2024-11-03T08:30:00Z']);
  });
});

describe('cron', () => {
  it('evaluates in the selected zone across DST', () => {
    expect(
      nextCron(
        '0 9 * * *',
        'America/New_York',
        new Date('2024-03-09T15:00:00Z'),
        2,
      ),
    ).toEqual(['2024-03-10T13:00:00.000Z', '2024-03-11T13:00:00.000Z']);
  });
  it('rejects malformed expressions and finds next after the given instant', () => {
    expect(() => nextCron('* * * * * *', 'UTC', new Date())).toThrow();
    expect(() => nextCron('60 * * * *', 'UTC', new Date())).toThrow();
    expect(() => nextCron('* * * * *', 'UTC+3', new Date())).toThrow();
    expect(
      nextCron('* * * * *', 'UTC', new Date('2024-01-01T00:00:00Z'), 1),
    ).toEqual(['2024-01-01T00:01:00.000Z']);
  });
});
