import { identifier, object, pretty, str, type Obj, type RecordDiagnostic } from './records';

export interface TraceEntry {
  name: string;
  kind: string;
  raw: Obj;
  id?: string;
  parent?: string;
  callId?: string;
  resultId?: string;
  duration?: number;
  status?: string;
  usage?: unknown;
  match?: number;
}

export function tracePreview(entry: TraceEntry): string {
  const raw = entry.raw;
  const fn = object(raw.function);
  const content = raw.content;
  let value: unknown;
  if (entry.kind === 'tool call') value = fn?.arguments ?? raw.input;
  else if (typeof content === 'string') value = content;
  else if (Array.isArray(content)) {
    value = content
      .map((block) => str(object(block)?.text))
      .filter(Boolean)
      .join(' ');
    if (!value) value = undefined;
  } else if (content !== undefined) value = content;
  if (value === undefined && entry.kind === 'usage') value = raw.usage;
  if (value === undefined) return '';
  const text = typeof value === 'string' ? value : pretty(value);
  return text.replace(/\s+/g, ' ').slice(0, 180);
}

export function inspectTrace(values: unknown[]): {
  entries: TraceEntry[];
  diagnostics: string[];
  diagnosticItems: RecordDiagnostic[];
} {
  const entries: TraceEntry[] = [];
  const diagnostics: string[] = [];
  const diagnosticItems: RecordDiagnostic[] = [];
  const add = (o: Obj, kind: string, name: string, callId?: unknown, resultId?: unknown) => {
    const start = typeof o.start_time === 'string' ? Date.parse(o.start_time) : NaN;
    const end = typeof o.end_time === 'string' ? Date.parse(o.end_time) : NaN;
    const duration =
      typeof o.duration_ms === 'number' && Number.isFinite(o.duration_ms)
        ? o.duration_ms
        : Number.isFinite(start) && Number.isFinite(end) && end >= start
          ? end - start
          : undefined;
    entries.push({
      name,
      kind,
      raw: o,
      id: str(o.span_id) ?? str(o.id),
      parent: str(o.parent_span_id) ?? str(o.parent_id),
      callId: identifier(callId),
      resultId: identifier(resultId),
      duration,
      status:
        str(o.status) ?? str(object(o.status)?.code) ?? (o.is_error === true ? 'error' : undefined),
      usage: o.usage,
    });
  };
  const visit = (value: unknown) => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    const o = object(value);
    if (!o) return;
    for (const key of ['messages', 'spans', 'records', 'events', 'trace']) {
      if (Array.isArray(o[key])) visit(o[key]);
    }
    if (Array.isArray(o.choices)) {
      o.choices.forEach((choice) => {
        const message = object(choice)?.message;
        if (message) visit(message);
      });
      // Completion-level usage belongs to the envelope, not each choice.
      if (
        o.usage !== undefined &&
        typeof o.role !== 'string' &&
        typeof o.name !== 'string' &&
        o.span_id === undefined &&
        o.start_time === undefined
      ) {
        add({ usage: o.usage }, 'usage', 'usage');
      }
    }
    if (typeof o.role === 'string') {
      const isToolResult = o.role === 'tool';
      add(o, isToolResult ? 'tool result' : 'message', o.role, undefined, o.tool_call_id);
      if (Array.isArray(o.tool_calls)) {
        for (const item of o.tool_calls) {
          const call = object(item);
          if (call)
            add(call, 'tool call', str(object(call.function)?.name) ?? 'tool call', call.id);
        }
      }
      if (Array.isArray(o.content)) {
        for (const item of o.content) {
          const block = object(item);
          if (block?.type === 'tool_use')
            add(block, 'tool call', str(block.name) ?? 'tool call', block.id);
          else if (block?.type === 'tool_result')
            add(block, 'tool result', 'tool result', undefined, block.tool_use_id);
        }
      }
    } else if (
      typeof o.name === 'string' ||
      o.span_id !== undefined ||
      o.start_time !== undefined
    ) {
      add(o, 'span', str(o.name) ?? 'trace record');
    }
  };
  values.forEach(visit);
  const calls = new Map<string, number[]>();
  const results = new Map<string, number[]>();
  entries.forEach((entry, index) => {
    for (const [id, map] of [
      [entry.callId, calls],
      [entry.resultId, results],
    ] as const) {
      if (id !== undefined) {
        const indices = map.get(id) ?? [];
        indices.push(index);
        map.set(id, indices);
      }
    }
  });
  for (const id of new Set([...calls.keys(), ...results.keys()])) {
    const a = calls.get(id) ?? [];
    const b = results.get(id) ?? [];
    if (a.length === 1 && b.length === 1) {
      entries[a[0]].match = b[0];
      entries[b[0]].match = a[0];
    } else if (a.length > 1 || b.length > 1) {
      diagnostics.push(`Duplicate tool id ${id}; records were not paired.`);
      diagnosticItems.push({ code: 'duplicateToolId', id });
    } else {
      diagnostics.push(`Unmatched tool id ${id}.`);
      diagnosticItems.push({ code: 'unmatchedToolId', id });
    }
  }
  if (!entries.length && values.length) {
    diagnostics.push('No supported messages or spans found.');
    diagnosticItems.push({ code: 'noSupportedTrace' });
  }
  return { entries, diagnostics, diagnosticItems };
}
