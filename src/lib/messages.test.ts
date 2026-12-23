import { expect, test } from 'vitest';
import { MessagesValidationError, convertMessages, type Format } from './messages';

const samples = {
  ChatCompletion: {
    model: 'source',
    messages: [
      { role: 'system', content: 'Be brief' },
      { role: 'user', content: 'Weather?' },
      {
        role: 'assistant',
        content: null,
        tool_calls: [
          {
            id: 'a',
            type: 'function',
            function: { name: 'weather', arguments: '{"city":"Paris"}' },
          },
          {
            id: 'b',
            type: 'function',
            function: { name: 'weather', arguments: '{"city":"Tokyo"}' },
          },
        ],
      },
      { role: 'tool', tool_call_id: 'a', content: '18' },
      { role: 'tool', tool_call_id: 'b', content: '22' },
    ],
    tools: [
      {
        type: 'function',
        function: {
          name: 'weather',
          parameters: {
            type: 'object',
            properties: { city: { type: 'string' } },
          },
        },
      },
    ],
    max_tokens: 256,
  },
  Responses: {
    model: 'source',
    instructions: 'Be brief',
    input: [
      { role: 'user', content: 'Weather?' },
      {
        type: 'function_call',
        call_id: 'a',
        name: 'weather',
        arguments: '{"city":"Paris"}',
      },
      {
        type: 'function_call',
        call_id: 'b',
        name: 'weather',
        arguments: '{"city":"Tokyo"}',
      },
      { type: 'function_call_output', call_id: 'a', output: '18' },
      { type: 'function_call_output', call_id: 'b', output: '22' },
    ],
    tools: [
      {
        type: 'function',
        name: 'weather',
        parameters: {
          type: 'object',
          properties: { city: { type: 'string' } },
        },
      },
    ],
    max_output_tokens: 256,
  },
  Messages: {
    model: 'source',
    system: 'Be brief',
    max_tokens: 256,
    messages: [
      { role: 'user', content: 'Weather?' },
      {
        role: 'assistant',
        content: [
          {
            type: 'tool_use',
            id: 'a',
            name: 'weather',
            input: { city: 'Paris' },
          },
          {
            type: 'tool_use',
            id: 'b',
            name: 'weather',
            input: { city: 'Tokyo' },
          },
        ],
      },
      {
        role: 'user',
        content: [
          { type: 'tool_result', tool_use_id: 'a', content: '18' },
          { type: 'tool_result', tool_use_id: 'b', content: '22' },
        ],
      },
    ],
    tools: [
      {
        name: 'weather',
        input_schema: {
          type: 'object',
          properties: { city: { type: 'string' } },
        },
      },
    ],
  },
  Gemini: {
    model: 'source',
    contents: [
      { role: 'user', parts: [{ text: 'Weather?' }] },
      {
        role: 'model',
        parts: [
          {
            functionCall: { id: 'a', name: 'weather', args: { city: 'Paris' } },
          },
          {
            functionCall: { id: 'b', name: 'weather', args: { city: 'Tokyo' } },
          },
        ],
      },
      {
        role: 'user',
        parts: [
          {
            functionResponse: {
              id: 'a',
              name: 'weather',
              response: { result: '18' },
            },
          },
          {
            functionResponse: {
              id: 'b',
              name: 'weather',
              response: { result: '22' },
            },
          },
        ],
      },
    ],
    config: {
      systemInstruction: 'Be brief',
      maxOutputTokens: 256,
      tools: [
        {
          functionDeclarations: [
            {
              name: 'weather',
              parameters: {
                type: 'object',
                properties: { city: { type: 'string' } },
              },
            },
          ],
        },
      ],
    },
  },
};

const formats: Record<string, Format> = {
  ChatCompletion: 'chat',
  Responses: 'responses',
  Messages: 'messages',
  Gemini: 'gemini',
};

type Item = Record<string, any>;
function inspect(output: Record<string, unknown>, format: Format) {
  let calls: Item[] = [];
  let results: Item[] = [];
  if (format === 'chat') {
    const messages = output.messages as Item[];
    calls = messages
      .flatMap((m) => m.tool_calls ?? [])
      .map((c) => ({
        id: c.id,
        name: c.function.name,
        args: JSON.parse(c.function.arguments),
      }));
    results = messages
      .filter((m) => m.role === 'tool')
      .map((m) => ({ id: m.tool_call_id, value: m.content }));
  } else if (format === 'responses') {
    const input = output.input as Item[];
    calls = input
      .filter((m) => m.type === 'function_call')
      .map((m) => ({
        id: m.call_id,
        name: m.name,
        args: JSON.parse(m.arguments),
      }));
    results = input
      .filter((m) => m.type === 'function_call_output')
      .map((m) => ({ id: m.call_id, value: m.output }));
  } else if (format === 'messages') {
    const blocks = (output.messages as Item[]).flatMap((m) =>
      Array.isArray(m.content) ? m.content : [],
    );
    calls = blocks
      .filter((b) => b.type === 'tool_use')
      .map((b) => ({ id: b.id, name: b.name, args: b.input }));
    results = blocks
      .filter((b) => b.type === 'tool_result')
      .map((b) => ({ id: b.tool_use_id, value: b.content }));
  } else {
    const parts = (output.contents as Item[]).flatMap((m) => m.parts);
    calls = parts
      .filter((p) => p.functionCall)
      .map((p) => ({
        id: p.functionCall.id,
        name: p.functionCall.name,
        args: p.functionCall.args,
      }));
    results = parts
      .filter((p) => p.functionResponse)
      .map((p) => ({
        id: p.functionResponse.id,
        value: p.functionResponse.response,
      }));
  }
  return { calls, results };
}
function unwrapResult(value: unknown): unknown {
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value);
      return typeof parsed === 'object' && parsed !== null
        ? unwrapResult(parsed)
        : value;
    } catch {
      return value;
    }
  }
  if (Array.isArray(value))
    return value.map((block) => unwrapResult(block)).join('');
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if (record.type === 'text') return unwrapResult(record.text);
    if ('output' in record) return unwrapResult(record.output);
    if ('result' in record) return unwrapResult(record.result);
  }
  return value;
}
function assertTools(output: Record<string, unknown>, format: Format) {
  const { calls, results } = inspect(output, format);
  expect(calls).toEqual([
    { id: 'a', name: 'weather', args: { city: 'Paris' } },
    { id: 'b', name: 'weather', args: { city: 'Tokyo' } },
  ]);
  expect(results.map((r) => r.id)).toEqual(['a', 'b']);
  expect(results.map((r) => unwrapResult(r.value))).toEqual(['18', '22']);
}

test('all twelve format directions preserve parallel call identifiers and tools', async () => {
  for (const [sourceName, source] of Object.entries(samples)) {
    for (const [targetName, target] of Object.entries(formats)) {
      if (sourceName === targetName) continue;
      const result = await convertMessages(
        source,
        formats[sourceName],
        target,
        'target-model',
      );
      assertTools(result.output, target);
      const serialized = JSON.stringify(result.output);
      expect(result.output.model, `${sourceName} -> ${targetName}`).toBe(
        'target-model',
      );
      expect(serialized, `${sourceName} -> ${targetName}`).toContain('Paris');
      expect(serialized, `${sourceName} -> ${targetName}`).toContain('Tokyo');
      expect(serialized, `${sourceName} -> ${targetName}`).toContain('"a"');
      expect(serialized, `${sourceName} -> ${targetName}`).toContain('"b"');
      expect(serialized, `${sourceName} -> ${targetName}`).toContain('weather');
      const reverse = await convertMessages(
        result.output,
        target,
        formats[sourceName],
        'return-model',
      );
      assertTools(reverse.output, formats[sourceName]);
      const roundtrip = JSON.stringify(reverse.output);
      expect(
        roundtrip,
        `${sourceName} -> ${targetName} -> ${sourceName}`,
      ).toContain('Paris');
      expect(roundtrip).toContain('Tokyo');
      expect(roundtrip.indexOf('Paris')).toBeLessThan(
        roundtrip.indexOf('Tokyo'),
      );
      expect(roundtrip).toContain('\"a\"');
      expect(roundtrip).toContain('\"b\"');
    }
  }
});

test('blocks lossy invalid arguments, unknown options and invented token defaults', async () => {
  await expect(
    convertMessages(
      {
        model: 'x',
        messages: [
          {
            role: 'assistant',
            tool_calls: [
              {
                id: 'a',
                type: 'function',
                function: { name: 'f', arguments: 'BAD' },
              },
            ],
          },
        ],
      },
      'chat',
      'messages',
      'target',
    ),
  ).rejects.toThrow('$.messages[0].tool_calls[0].function.arguments');
  await expect(
    convertMessages(
      { messages: [{ role: 'user', content: 'x' }], frequency_penalty: 1 },
      'chat',
      'messages',
      'target',
    ),
  ).rejects.toThrow('$.frequency_penalty');
  await expect(
    convertMessages(
      { messages: [{ role: 'user', content: 'x' }] },
      'chat',
      'messages',
      'target',
    ),
  ).rejects.toThrow('requires a token limit');
  await expect(
    convertMessages(
      { contents: [], generationConfig: {} },
      'gemini',
      'chat',
      'target',
    ),
  ).rejects.toThrow('$.generationConfig');
  await expect(
    convertMessages(samples.ChatCompletion, 'chat', 'messages', ''),
  ).rejects.toThrow('target model');
});

test('rejects missing Gemini function IDs instead of inventing them', async () => {
  await expect(
    convertMessages(
      {
        contents: [
          { role: 'model', parts: [{ functionCall: { name: 'f', args: {} } }] },
        ],
      },
      'gemini',
      'chat',
      'target',
    ),
  ).rejects.toThrow('functionCall.id');
});

test('rejects mismatched, duplicate, or misplaced tool calls and blocks', async () => {
  const chat = samples.ChatCompletion;
  const badId = structuredClone(chat);
  badId.messages[3] = {
    role: 'tool',
    tool_call_id: 'other',
    content: '18',
  } as (typeof badId.messages)[number];
  await expect(convertMessages(badId, 'chat', 'messages', 'x')).rejects.toThrow(
    'does not match a pending call',
  );
  await expect(
    convertMessages(
      {
        messages: [
          { role: 'user', content: [{ type: 'input_text', text: 'x' }] },
        ],
      },
      'chat',
      'responses',
      'x',
    ),
  ).rejects.toThrow('unsupported content');
  await expect(
    convertMessages(
      {
        max_tokens: 4,
        messages: [
          {
            role: 'user',
            content: [{ type: 'tool_use', id: 'a', name: 'x', input: {} }],
          },
        ],
      },
      'messages',
      'chat',
      'x',
    ),
  ).rejects.toThrow('assistant role');
  await expect(
    convertMessages(
      {
        contents: [
          {
            role: 'user',
            parts: [{ functionCall: { id: 'a', name: 'x', args: {} } }],
          },
        ],
      },
      'gemini',
      'chat',
      'x',
    ),
  ).rejects.toThrow('model role');
});

test('requires or accepts an explicit Anthropic cap and reports actual streaming loss', async () => {
  const body = { messages: [{ role: 'user', content: 'hello' }] };
  await expect(
    convertMessages(body, 'chat', 'messages', 'target'),
  ).rejects.toThrow('requires a token limit');
  const converted = await convertMessages(
    body,
    'chat',
    'messages',
    'target',
    120,
  );
  expect(converted.output.max_tokens).toBe(120);
  await expect(
    convertMessages(body, 'chat', 'messages', 'target', 0),
  ).rejects.toThrow('positive integer');
  const dropped = await convertMessages(
    { ...body, stream: true },
    'chat',
    'gemini',
    'target',
  );
  expect(dropped.warnings).toContain('streamDropped');
  expect(dropped.warnings).not.toContain('geminiResults');
  const added = await convertMessages(
    { ...body, stream: true, max_tokens: 100 },
    'messages',
    'chat',
    'target',
  );
  expect(added.output.stream_options).toEqual({ include_usage: true });
  expect(added.warnings).toContain('streamOptions');

  try {
    await convertMessages({ messages: [{ role: 'user', content: 'hi' }], foo: 1 }, 'chat', 'responses', 'gpt');
    throw new Error('expected validation error');
  } catch (err) {
    expect(err).toBeInstanceOf(MessagesValidationError);
    if (err instanceof MessagesValidationError) {
      expect(err.code).toBe('unsupportedField');
      expect(err.path).toBe('$.foo');
    }
  }
});
