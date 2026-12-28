import type { ToolId } from './registry';

export const WORKFLOW_ID = 'llm-api-debugging';
export const WORKFLOW_TOOLS = ['messages', 'sse', 'trace', 'mcp', 'prompt-diff'] as const;
export const JWT_TASKS = ['inspect', 'sign', 'jwe', 'keys'] as const;

const jsonl = (...records: unknown[]) => records.map((record) => JSON.stringify(record)).join('\n');

// Synthetic examples are shared across languages. Output excerpts omit unrelated fields,
// but their values are verified against the same implementation as the workbenches.
export const MCP_EXAMPLE = {
  input: jsonl(
    { jsonrpc: '2.0', id: 1, method: 'tools/list' },
    { jsonrpc: '2.0', id: 1, result: { tools: [{ name: 'echo', inputSchema: { type: 'object' } }] } },
    { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'echo', arguments: { text: 'Hi' } } },
    { jsonrpc: '2.0', id: 2, error: { code: -32602, message: 'Invalid params' } },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'echo', arguments: { text: 'Hi' } } },
    { jsonrpc: '2.0', id: 3, result: { isError: true, content: [{ type: 'text', text: 'Echo failed' }] } },
  ),
  tool: 'echo',
  schema: { type: 'object' },
  calls: [
    { id: 2, status: 'rpc-error', arguments: { text: 'Hi' } },
    { id: 3, status: 'tool-error', arguments: { text: 'Hi' } },
  ],
} as const;

export const SSE_EXAMPLE = {
  input: 'data: {"choices":[{"index":0,"delta":{"content":"Hello"}}]}\n\ndata: {"choices":[{"index":0,"delta":{"content":" world"}}]}\n\n',
  output: 'Hello world',
};

export const TRACE_EXAMPLE = {
  input: jsonl(
    { span_id: 'a', name: 'request', start_time: '2026-01-01T12:00:00.000Z', end_time: '2026-01-01T12:00:00.100Z' },
    { span_id: 'b', parent_span_id: 'a', name: 'model', start_time: '2026-01-01T12:00:00.025Z', end_time: '2026-01-01T12:00:00.075Z' },
  ),
  output: 'request · 100 ms\n  model · 50 ms',
};

export const MESSAGES_EXAMPLE = {
  input: JSON.stringify({
    model: 'demo-source',
    max_tokens: 128,
    stream: true,
    messages: [
      { role: 'user', content: 'Echo Hi' },
      { role: 'assistant', tool_calls: [{ id: 'call_demo', type: 'function', function: { name: 'echo', arguments: '{"text":"Hi"}' } }] },
      { role: 'tool', tool_call_id: 'call_demo', content: 'Hi' },
    ],
  }, null, 2),
  model: 'gemini-example-model',
  output: [
    { functionCall: { id: 'call_demo', name: 'echo', args: { text: 'Hi' } } },
    { functionResponse: { id: 'call_demo', name: 'echo', response: { output: 'Hi' } } },
  ],
  warningField: 'stream',
};

export const PROMPT_EXAMPLE = {
  before: 'Hello',
  after: 'Hello world',
  output: 'cl100k_base: 1 → 2 (Δ +1)\no200k_base:  1 → 2 (Δ +1)\nUTF-8 (B):  5 → 11 (Δ +6)',
};

export const TOKENIZER_EXAMPLE = {
  input: 'Hello world',
  encoding: 'cl100k_base',
  ids: [9906, 1917],
  pieces: ['Hello', '·world'],
} as const;

export const JWT_EXAMPLE = {
  token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZW1vLXVzZXIifQ.Z7faIa-I-lsgeOjqoaFTdvylFwODjR0_D40c1k84-y0',
  testSecret: 'fogapps-synthetic-test-key-not-for-production',
  output: { alg: 'HS256', sub: 'demo-user', signatureValid: true },
};

export const TOOL_GUIDES = {
  mcp: {
    input: MCP_EXAMPLE.input,
    output: jsonl({ name: MCP_EXAMPLE.tool, inputSchema: MCP_EXAMPLE.schema }, ...MCP_EXAMPLE.calls),
    next: ['trace', 'schema'],
  },
  sse: { ...SSE_EXAMPLE, next: ['trace', 'messages'] },
  trace: { ...TRACE_EXAMPLE, next: ['sse', 'mcp', 'messages'] },
  messages: {
    input: MESSAGES_EXAMPLE.input,
    output: jsonl(...MESSAGES_EXAMPLE.output, { warning: MESSAGES_EXAMPLE.warningField }),
    next: ['tokenizer', 'sse', 'trace'],
  },
  'prompt-diff': {
    input: `A: ${PROMPT_EXAMPLE.before}\nB: ${PROMPT_EXAMPLE.after}`,
    output: PROMPT_EXAMPLE.output,
    next: ['tokenizer', 'messages'],
  },
  tokenizer: {
    input: TOKENIZER_EXAMPLE.input,
    output: `${TOKENIZER_EXAMPLE.encoding} · ${TOKENIZER_EXAMPLE.ids.join(', ')}\n${TOKENIZER_EXAMPLE.pieces.join(' | ')}`,
    next: ['prompt-diff', 'messages'],
  },
  jwt: {
    input: `${JWT_EXAMPLE.token}\n${JWT_EXAMPLE.testSecret}`,
    output: JSON.stringify(JWT_EXAMPLE.output, null, 2),
    next: ['base64', 'time'],
  },
} as const satisfies Partial<Record<ToolId, { input: string; output: string; next: readonly ToolId[] }>>;

export type GuideToolId = keyof typeof TOOL_GUIDES;

export function hasToolGuide(toolId: ToolId): toolId is GuideToolId {
  return Object.hasOwn(TOOL_GUIDES, toolId);
}
