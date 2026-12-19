import { v4, v7, validate, version } from 'uuid';
import { ulid, decodeTime } from 'ulid';
import { nanoid } from 'nanoid';

export type IdKind = 'uuid4' | 'uuid7' | 'ulid' | 'nanoid';
export function generateIds(kind: IdKind, count: number): string[] {
  if (!Number.isInteger(count) || count < 1 || count > 1000)
    throw new Error('count');
  const generate = {
    uuid4: v4,
    uuid7: v7,
    ulid: () => ulid(),
    nanoid: () => nanoid(),
  }[kind];
  return Array.from({ length: count }, () => generate());
}

export type IdInspection = {
  kind: 'uuid' | 'ulid' | 'possible-nanoid' | 'unknown';
  version?: number;
  timestamp?: string;
};
export function inspectId(input: string): IdInspection {
  const id = input.trim();
  if (validate(id)) {
    const v = version(id);
    return {
      kind: 'uuid',
      version: v,
      ...(v === 7
        ? {
            timestamp: new Date(
              parseInt(id.slice(0, 8) + id.slice(9, 13), 16),
            ).toISOString(),
          }
        : {}),
    };
  }
  if (/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/i.test(id)) {
    return {
      kind: 'ulid',
      timestamp: new Date(decodeTime(id.toUpperCase())).toISOString(),
    };
  }
  if (/^[A-Za-z0-9_-]{21}$/.test(id)) return { kind: 'possible-nanoid' };
  return { kind: 'unknown' };
}
