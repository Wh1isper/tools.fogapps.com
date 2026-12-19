export type Obj = Record<string, unknown>;
export const object = (x: unknown): Obj | undefined =>
  x !== null && typeof x === 'object' && !Array.isArray(x) ? (x as Obj) : undefined;
export const str = (x: unknown): string | undefined => (typeof x === 'string' ? x : undefined);
export const pretty = (x: unknown): string => JSON.stringify(x, null, 2) ?? String(x);
export interface Parsed {
  values: unknown[];
  diagnostics: string[];
}
export function parseRecords(text: string): Parsed {
  if (!text.trim()) return { values: [], diagnostics: [] };
  try {
    const value: unknown = JSON.parse(text);
    return { values: Array.isArray(value) ? value : [value], diagnostics: [] };
  } catch {
    const values: unknown[] = [],
      diagnostics: string[] = [];
    text.split(/\r?\n/).forEach((line, i) => {
      if (!line.trim()) return;
      try {
        values.push(JSON.parse(line));
      } catch {
        diagnostics.push(`Line ${i + 1}: invalid JSON`);
      }
    });
    return { values, diagnostics };
  }
}
export function identifier(x: unknown): string | undefined {
  return typeof x === 'string' || (typeof x === 'number' && Number.isFinite(x))
    ? `${typeof x}:${String(x)}`
    : undefined;
}
