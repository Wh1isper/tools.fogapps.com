export type Obj = Record<string, unknown>;
export const object = (x: unknown): Obj | undefined =>
  x !== null && typeof x === 'object' && !Array.isArray(x) ? (x as Obj) : undefined;
export const str = (x: unknown): string | undefined => (typeof x === 'string' ? x : undefined);
export const pretty = (x: unknown): string => JSON.stringify(x, null, 2) ?? String(x);

export type RecordDiagnostic =
  | { code: 'invalidJsonLine'; line: number }
  | { code: 'duplicateToolId'; id: string }
  | { code: 'unmatchedToolId'; id: string }
  | { code: 'noSupportedTrace' }
  | { code: 'missingCallId' }
  | { code: 'missingResponseId' }
  | { code: 'duplicateId'; id: string }
  | { code: 'noSupportedMcp' };

export interface Parsed {
  values: unknown[];
  diagnostics: string[];
  diagnosticItems: RecordDiagnostic[];
}

export function parseRecords(text: string): Parsed {
  if (!text.trim()) return { values: [], diagnostics: [], diagnosticItems: [] };
  try {
    const value: unknown = JSON.parse(text);
    return {
      values: Array.isArray(value) ? value : [value],
      diagnostics: [],
      diagnosticItems: [],
    };
  } catch {
    const values: unknown[] = [];
    const diagnostics: string[] = [];
    const diagnosticItems: RecordDiagnostic[] = [];
    text.split(/\r?\n/).forEach((line, i) => {
      if (!line.trim()) return;
      try {
        values.push(JSON.parse(line));
      } catch {
        diagnostics.push(`Line ${i + 1}: invalid JSON`);
        diagnosticItems.push({ code: 'invalidJsonLine', line: i + 1 });
      }
    });
    return { values, diagnostics, diagnosticItems };
  }
}

export function identifier(x: unknown): string | undefined {
  return typeof x === 'string' || (typeof x === 'number' && Number.isFinite(x))
    ? `${typeof x}:${String(x)}`
    : undefined;
}
