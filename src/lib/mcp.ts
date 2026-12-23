import { identifier, object, str, type Obj, type RecordDiagnostic } from './records';

export interface McpCall {
  id: unknown;
  request?: Obj;
  response?: Obj;
  status: 'pending' | 'orphan' | 'ambiguous' | 'rpc-error' | 'tool-error' | 'result';
}
export interface McpData {
  tools: Obj[];
  calls: McpCall[];
  diagnostics: string[];
  diagnosticItems: RecordDiagnostic[];
}

export function inspectMcp(values: unknown[]): McpData {
  const tools: Obj[] = [];
  const requests: Obj[] = [];
  const responses: Obj[] = [];
  const diagnostics: string[] = [];
  const diagnosticItems: RecordDiagnostic[] = [];
  const visit = (value: unknown) => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    const o = object(value);
    if (!o) return;
    if (Array.isArray(o.tools)) {
      o.tools.forEach((value) => {
        const tool = object(value);
        if (tool) tools.push(tool);
      });
    }
    if (Array.isArray(object(o.result)?.tools)) visit(o.result);
    if (typeof o.name === 'string' && object(o.inputSchema)) tools.push(o);
    if (typeof o.method === 'string') requests.push(o);
    else if ('result' in o || 'error' in o) responses.push(o);
    for (const key of ['messages', 'records', 'events']) {
      if (Array.isArray(o[key])) visit(o[key]);
    }
  };
  values.forEach(visit);
  const reqBy = new Map<string, Obj[]>();
  const resBy = new Map<string, Obj[]>();
  for (const [items, map] of [
    [requests, reqBy],
    [responses, resBy],
  ] as const) {
    for (const item of items) {
      const id = identifier(item.id);
      if (id === undefined) continue;
      const group = map.get(id) ?? [];
      group.push(item);
      map.set(id, group);
    }
  }
  const calls: McpCall[] = [];
  for (const req of requests.filter((request) => request.method === 'tools/call')) {
    const id = identifier(req.id);
    const rs = id === undefined ? [] : (resBy.get(id) ?? []);
    const qs = id === undefined ? [] : (reqBy.get(id) ?? []);
    const ambiguous = id !== undefined && (qs.length > 1 || rs.length > 1);
    const response = !ambiguous && rs.length === 1 ? rs[0] : undefined;
    const status = ambiguous
      ? 'ambiguous'
      : !response
        ? 'pending'
        : 'error' in response
          ? 'rpc-error'
          : object(response.result)?.isError === true
            ? 'tool-error'
            : 'result';
    calls.push({ id: req.id, request: req, response, status });
    if (id === undefined) {
      diagnostics.push('Call request has a missing or invalid id; it cannot be paired.');
      diagnosticItems.push({ code: 'missingCallId' });
    }
  }
  for (const res of responses) {
    const id = identifier(res.id);
    const qs = id === undefined ? [] : (reqBy.get(id) ?? []);
    const rs = id === undefined ? [] : (resBy.get(id) ?? []);
    const hasToolCall = qs.some((q) => q.method === 'tools/call');
    // A known unrelated request accounts for its response. A cross-method ID
    // collision is ambiguous and must never be used to pair a tool call.
    if (qs.length && !hasToolCall) continue;
    if (!qs.length && Array.isArray(object(res.result)?.tools)) continue;
    if (!qs.length || qs.length > 1 || rs.length > 1) {
      calls.push({ id: res.id, response: res, status: qs.length ? 'ambiguous' : 'orphan' });
    }
    if (id === undefined) {
      diagnostics.push('Response has a missing or invalid id; it cannot be paired.');
      diagnosticItems.push({ code: 'missingResponseId' });
    }
  }
  for (const id of new Set([...reqBy.keys(), ...resBy.keys()])) {
    const qs = reqBy.get(id) ?? [];
    if (
      qs.some((q) => q.method === 'tools/call') &&
      (qs.length > 1 || (resBy.get(id)?.length ?? 0) > 1)
    ) {
      diagnostics.push(`Duplicate id ${id}; records were not paired.`);
      diagnosticItems.push({ code: 'duplicateId', id });
    }
  }
  if (!tools.length && !calls.length && values.length) {
    diagnostics.push('No tool definitions or call records found.');
    diagnosticItems.push({ code: 'noSupportedMcp' });
  }
  return { tools, calls, diagnostics, diagnosticItems };
}
export const callName = (call: McpCall): string =>
  str(object(call.request?.params)?.name) ?? '(unknown tool)';

export function matchingSchema(call: McpCall, tools: Obj[]): unknown {
  const name = str(object(call.request?.params)?.name);
  if (!name) return undefined;
  const matches = tools.filter((tool) => tool.name === name);
  return matches.length === 1 ? matches[0].inputSchema : undefined;
}
