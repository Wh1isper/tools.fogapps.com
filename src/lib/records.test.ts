import { expect, test } from 'vitest';
import { parseRecords } from './records';
import { inspectMcp, matchingSchema } from './mcp';
import { inspectTrace, tracePreview } from './trace';

test('JSONL retains valid lines and reports line numbers', () => {
  expect(parseRecords('{"x":1}\nno\n{"x":2}')).toEqual({
    values: [{ x: 1 }, { x: 2 }],
    diagnostics: ['Line 2: invalid JSON'],
    diagnosticItems: [{ code: 'invalidJsonLine', line: 2 }],
  });
});
test('MCP pairs out of order and distinguishes tool and RPC errors', () => {
  const result = inspectMcp([
    { id: 2, result: { isError: true } },
    { id: 1, error: { code: -1 } },
    { id: 1, method: 'tools/call', params: { name: 'a' } },
    { id: 2, method: 'tools/call', params: { name: 'b' } },
  ]);
  expect(result.calls.map((c) => c.status)).toEqual(['rpc-error', 'tool-error']);
});
test('MCP never guesses duplicate or missing IDs', () => {
  const result = inspectMcp([
    { id: 1, method: 'tools/call' },
    { id: 1, method: 'tools/call' },
    { id: 1, result: {} },
    { result: {} },
  ]);
  expect(result.calls.every((c) => !c.request || !c.response)).toBe(true);
  expect(result.diagnostics.length).toBe(2);
  expect(result.diagnosticItems).toEqual([
    { code: 'missingResponseId' },
    { code: 'duplicateId', id: 'number:1' },
  ]);
});
test('trace pairs OpenAI and Anthropic calls and derives duration', () => {
  const result = inspectTrace([
    { role: 'assistant', tool_calls: [{ id: 'x', function: { name: 'f' } }] },
    { role: 'tool', tool_call_id: 'x' },
    { role: 'assistant', content: [{ type: 'tool_use', id: 'y', name: 'g' }] },
    { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'y' }] },
    { name: 'span', start_time: '2025-01-01T00:00:00Z', end_time: '2025-01-01T00:00:01Z' },
  ]);
  expect(result.entries.filter((e) => e.match !== undefined)).toHaveLength(4);
  expect(result.entries.at(-1)?.duration).toBe(1000);
});

test('completion usage appears once and OpenAI tool messages are results', () => {
  const data = inspectTrace([
    {
      choices: [
        {
          message: {
            role: 'assistant',
            tool_calls: [{ id: 'abc', function: { name: 'search', arguments: '{"q":"one"}' } }],
          },
        },
      ],
      usage: { total_tokens: 42 },
    },
    { role: 'tool', tool_call_id: 'abc', content: '[]' },
  ]);
  expect(
    data.entries.filter((entry) => entry.usage !== undefined).map((entry) => entry.usage),
  ).toEqual([{ total_tokens: 42 }]);
  const call = data.entries.find((entry) => entry.kind === 'tool call');
  const result = data.entries.find((entry) => entry.kind === 'tool result');
  expect(result?.raw.content).toBe('[]');
  expect(call?.match).toBe(data.entries.indexOf(result!));
});

test('unrelated RPC responses are excluded, including cross-method collisions', () => {
  const data = inspectMcp([
    { id: 1, method: 'initialize' },
    { id: 1, result: { capabilities: {} } },
    { id: 2, method: 'tools/call', params: { name: 'search' } },
    { id: 2, result: { content: [] } },
  ]);
  expect(data.calls).toHaveLength(1);
  expect(data.calls[0].status).toBe('result');
  const collision = inspectMcp([
    { id: 1, method: 'initialize' },
    { id: 1, method: 'tools/call' },
    { id: 1, result: {} },
  ]);
  expect(collision.calls.every((call) => call.status === 'ambiguous')).toBe(true);
  expect(collision.calls.every((call) => !call.request || !call.response)).toBe(true);
});

test('row previews expose readable content and arguments', () => {
  const data = inspectTrace([
    { role: 'user', content: 'Find the answer' },
    {
      role: 'assistant',
      tool_calls: [{ id: 'a', function: { name: 'search', arguments: '{"q":"yes"}' } }],
    },
  ]);
  expect(tracePreview(data.entries[0])).toBe('Find the answer');
  expect(tracePreview(data.entries[2])).toBe('{"q":"yes"}');
});

test('schema is presented only when the tool name is unambiguous', () => {
  const data = inspectMcp([
    { id: 7, method: 'tools/call', params: { name: 'search', arguments: { q: 'x' } } },
  ]);
  const schema = { type: 'object' };
  expect(matchingSchema(data.calls[0], [{ name: 'search', inputSchema: schema }])).toEqual(schema);
  expect(
    matchingSchema(data.calls[0], [
      { name: 'search', inputSchema: schema },
      { name: 'search', inputSchema: {} },
    ]),
  ).toBeUndefined();
});
