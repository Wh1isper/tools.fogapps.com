import { expect, test } from 'vitest';
import { inspectCompactToken, verifyJwsToken } from '../lib/jwt';
import { callName, inspectMcp, matchingSchema } from '../lib/mcp';
import { convertMessages } from '../lib/messages';
import { comparePrompts } from '../lib/prompt-diff';
import { countPromptTokens, formatSignedDelta } from '../lib/prompt-token-diff';
import { object, parseRecords } from '../lib/records';
import { parseEventStream, textDelta } from '../lib/sse';
import { tokenize } from '../lib/tokenizer';
import { inspectTrace } from '../lib/trace';
import { JWT_EXAMPLE, MCP_EXAMPLE, MESSAGES_EXAMPLE, PROMPT_EXAMPLE, SSE_EXAMPLE, TOKENIZER_EXAMPLE, TRACE_EXAMPLE } from './guides';

test('MCP example shows verified schemas, paired IDs and separate error categories', () => {
  const parsed = parseRecords(MCP_EXAMPLE.input);
  const { tools, calls, diagnostics } = inspectMcp(parsed.values);
  expect([...parsed.diagnostics, ...diagnostics]).toEqual([]);
  expect(tools).toEqual([{ name: MCP_EXAMPLE.tool, inputSchema: MCP_EXAMPLE.schema }]);
  expect(calls.map((call) => ({ id: call.id, status: call.status, arguments: object(call.request?.params)?.arguments }))).toEqual(MCP_EXAMPLE.calls);
  for (const call of calls) {
    expect(call.response?.id).toBe(call.id);
    expect(callName(call)).toBe(MCP_EXAMPLE.tool);
    expect(matchingSchema(call, tools)).toEqual(MCP_EXAMPLE.schema);
  }
});

test('SSE example dispatches two complete events and joins only their text deltas', () => {
  const parsed = parseEventStream(SSE_EXAMPLE.input);
  expect(parsed.events).toHaveLength(2);
  expect(parsed.trailing).toBe('');
  expect(parsed.events.map((event) => textDelta(event.data)).join('')).toBe(SSE_EXAMPLE.output);
});

test('trace example provides actual parent IDs and parseable timings', () => {
  const parsed = parseRecords(TRACE_EXAMPLE.input);
  const { entries, diagnostics } = inspectTrace(parsed.values);
  expect([...parsed.diagnostics, ...diagnostics]).toEqual([]);
  expect(entries.map(({ id, parent }) => [id, parent])).toEqual([['a', undefined], ['b', 'a']]);
  expect(entries.map((entry) => `${entry.parent ? '  ' : ''}${entry.name} · ${entry.duration} ms`).join('\n')).toBe(TRACE_EXAMPLE.output);
});

test('Messages example converts a completed call and result and reports the dropped option', async () => {
  const result = await convertMessages(JSON.parse(MESSAGES_EXAMPLE.input), 'chat', 'gemini', MESSAGES_EXAMPLE.model);
  expect(result.warnings).toContain('streamDropped');
  expect(JSON.parse(MESSAGES_EXAMPLE.input)[MESSAGES_EXAMPLE.warningField]).toBe(true);
  expect(result.output).not.toHaveProperty(MESSAGES_EXAMPLE.warningField);
  expect(result.output).toMatchObject({ contents: [
    { role: 'user', parts: [{ text: 'Echo Hi' }] },
    { role: 'model', parts: [MESSAGES_EXAMPLE.output[0]] },
    { role: 'user', parts: [MESSAGES_EXAMPLE.output[1]] },
  ] });
});

test('prompt example shows a real revision and the exact BPE and byte changes', async () => {
  const { before, after, output } = PROMPT_EXAMPLE;
  expect(comparePrompts(before, after, 'line', false)).toMatchObject({ added: 1, removed: 1 });
  const counted = await countPromptTokens(before, after, async () => ({
    run(text, done) { void tokenize(text).then((result) => done({ result })); },
    dispose() {},
  }), new AbortController().signal);
  if (!counted || !('result' in counted)) throw new Error('Expected example token counts');
  expect(Object.entries(counted.result).map(([key, row]) => {
    const label = key === 'bytes' ? 'UTF-8 (B):' : `${key}:`;
    return `${label.padEnd(14)}${row.before} → ${row.after} (Δ ${formatSignedDelta(row.delta)})`;
  }).join('\n').replace(/: +/g, ': ')).toBe(output.replace(/: +/g, ': '));
});

test('Tokenizer example shows real token IDs and visible token pieces', async () => {
  const result = (await tokenize(TOKENIZER_EXAMPLE.input))[TOKENIZER_EXAMPLE.encoding];
  expect(result.ids).toEqual(TOKENIZER_EXAMPLE.ids);
  expect(result.pieces.map(({ text }) => text)).toEqual(TOKENIZER_EXAMPLE.pieces);
});

test('JWT example decodes and verifies with Web Crypto using the published test secret', async () => {
  const inspected = inspectCompactToken(JWT_EXAMPLE.token);
  const verified = await verifyJwsToken(JWT_EXAMPLE.token, JWT_EXAMPLE.testSecret, { secretEncoding: 'utf8' });
  expect(inspected).toMatchObject({ kind: 'jws', header: { alg: JWT_EXAMPLE.output.alg }, payload: { sub: JWT_EXAMPLE.output.sub } });
  expect(verified.signatureStatus === 'valid').toBe(JWT_EXAMPLE.output.signatureValid);
  await expect(verifyJwsToken(JWT_EXAMPLE.token, 'different-synthetic-secret')).resolves.toMatchObject({ signatureStatus: 'invalid' });
});
