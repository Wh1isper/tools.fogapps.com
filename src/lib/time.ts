import { Temporal } from '@js-temporal/polyfill';
import { CronExpressionParser } from 'cron-parser';

export type TimeKind = 'seconds' | 'milliseconds' | 'iso' | 'local';
export type TimeResult = { instants: string[]; warning?: 'gap' | 'ambiguous' };

export function convertTime(
  value: string,
  kind: TimeKind,
  zone: string,
): TimeResult {
  const input = value.trim();
  if (!input) throw new Error('empty');
  // Validate the zone even for absolute inputs.
  Temporal.Now.instant().toZonedDateTimeISO(zone);
  if (kind === 'local') {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?$/.test(input))
      throw new Error('local');
    const plain = Temporal.PlainDateTime.from(input);
    const earlier = plain.toZonedDateTime(zone, { disambiguation: 'earlier' });
    const later = plain.toZonedDateTime(zone, { disambiguation: 'later' });
    if (earlier.epochNanoseconds === later.epochNanoseconds)
      return { instants: [earlier.toInstant().toString()] };
    const gap =
      !earlier.toPlainDateTime().equals(plain) ||
      !later.toPlainDateTime().equals(plain);
    return {
      instants: gap
        ? []
        : [earlier.toInstant().toString(), later.toInstant().toString()],
      warning: gap ? 'gap' : 'ambiguous',
    };
  }
  if (kind === 'iso')
    return { instants: [Temporal.Instant.from(input).toString()] };
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(input);
  const digits = kind === 'seconds' ? 9 : 6;
  if (!match || (match[3]?.length ?? 0) > digits) throw new Error('decimal');
  const magnitude =
    BigInt(match[2]) * 10n ** BigInt(digits) +
    BigInt((match[3] ?? '').padEnd(digits, '0'));
  const nanoseconds = match[1] ? -magnitude : magnitude;
  return {
    instants: [Temporal.Instant.fromEpochNanoseconds(nanoseconds).toString()],
  };
}

function decimalUnits(nanoseconds: bigint, digits: number): string {
  const negative = nanoseconds < 0n;
  const n = negative ? -nanoseconds : nanoseconds;
  const unit = 10n ** BigInt(digits);
  const fraction = (n % unit)
    .toString()
    .padStart(digits, '0')
    .replace(/0+$/, '');
  return `${negative ? '-' : ''}${n / unit}${fraction ? `.${fraction}` : ''}`;
}

export function describeInstant(instant: string, zone: string) {
  const value = Temporal.Instant.from(instant);
  return {
    iso: value.toString(),
    seconds: decimalUnits(value.epochNanoseconds, 9),
    milliseconds: decimalUnits(value.epochNanoseconds, 6),
    local: value.toZonedDateTimeISO(zone).toString(),
  };
}

export function nextCron(
  expression: string,
  zone: string,
  from: Date,
  count = 5,
): string[] {
  if (expression.trim().split(/\s+/).length !== 5) throw new Error('fields');
  if (!Number.isInteger(count) || count < 1 || count > 20)
    throw new Error('count');
  Temporal.Now.instant().toZonedDateTimeISO(zone);
  const parser = CronExpressionParser.parse(expression, {
    tz: zone,
    currentDate: from,
  });
  return Array.from({ length: count }, () =>
    parser.next().toDate().toISOString(),
  );
}
