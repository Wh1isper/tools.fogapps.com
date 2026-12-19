export type Format = 'chat' | 'responses' | 'messages' | 'gemini';
type Obj = Record<string, unknown>;
export type Warning =
  | 'model'
  | 'settings'
  | 'geminiResults'
  | 'instructions'
  | 'streamDropped'
  | 'streamOptions';
export interface Conversion {
  output: Obj;
  warnings: Warning[];
}
const constructors = {
  chat: {
    responses: 'ChatCompletionToResponsesConverter',
    messages: 'ChatCompletionToMessagesConverter',
    gemini: 'ChatCompletionToGeminiConverter',
  },
  responses: {
    chat: 'ResponsesToChatCompletionConverter',
    messages: 'ResponsesToMessagesConverter',
    gemini: 'ResponsesToGeminiConverter',
  },
  messages: {
    chat: 'MessagesToChatCompletionConverter',
    responses: 'MessagesToResponsesConverter',
    gemini: 'MessagesToGeminiConverter',
  },
  gemini: {
    chat: 'GeminiToChatCompletionConverter',
    responses: 'GeminiToResponsesConverter',
    messages: 'GeminiToMessagesConverter',
  },
} as const;
function obj(v: unknown, p: string): Obj {
  if (!v || typeof v !== 'object' || Array.isArray(v))
    throw Error(`${p}: expected an object.`);
  return v as Obj;
}
function list(v: unknown, p: string): unknown[] {
  if (!Array.isArray(v)) throw Error(`${p}: expected an array.`);
  return v;
}
function text(v: unknown, p: string): string {
  if (typeof v !== 'string') throw Error(`${p}: expected a string.`);
  return v;
}
function only(o: Obj, keys: string[], p: string) {
  for (const k of Object.keys(o))
    if (!keys.includes(k))
      throw Error(
        `${p}.${k}: unsupported field; remove it or convert it manually.`,
      );
}
function requireId(v: unknown, p: string) {
  if (!text(v, p)) throw Error(`${p}: a non-empty ID is required.`);
}
type Event = (
  kind: 'call' | 'result' | 'text',
  id: string,
  path: string,
  name?: string,
) => void;
function blocks(
  v: unknown,
  p: string,
  format: Format,
  role = '',
  event?: Event,
) {
  if (typeof v === 'string' && format !== 'gemini') {
    if (role !== 'result' && role !== 'tool' && role !== '')
      event?.('text', '', p);
    return;
  }
  const items = list(v, p);
  if (!items.length) throw Error(`${p}: expected at least one content block.`);
  for (const [i, x] of items.entries()) {
    const q = `${p}[${i}]`,
      b = obj(x, q);
    if (format === 'gemini') {
      only(b, ['text', 'functionCall', 'functionResponse'], q);
      if (Object.keys(b).length !== 1)
        throw Error(`${q}: expected exactly one text or function part.`);
      if (b.text !== undefined) {
        text(b.text, `${q}.text`);
        if (role) event?.('text', '', q);
      }
      if (b.functionCall !== undefined) {
        const f = obj(b.functionCall, `${q}.functionCall`);
        only(f, ['id', 'name', 'args'], `${q}.functionCall`);
        requireId(f.id, `${q}.functionCall.id`);
        text(f.name, `${q}.functionCall.name`);
        obj(f.args, `${q}.functionCall.args`);
        if (role !== 'model')
          throw Error(`${q}: function calls require the model role.`);
        event?.('call', f.id as string, q, f.name as string);
      }
      if (b.functionResponse !== undefined) {
        const f = obj(b.functionResponse, `${q}.functionResponse`);
        only(f, ['id', 'name', 'response'], `${q}.functionResponse`);
        requireId(f.id, `${q}.functionResponse.id`);
        text(f.name, `${q}.functionResponse.name`);
        obj(f.response, `${q}.functionResponse.response`);
        if (role !== 'user')
          throw Error(`${q}: function results require the user role.`);
        event?.('result', f.id as string, q, f.name as string);
      }
    } else if (
      (format !== 'responses' && b.type === 'text') ||
      (format === 'responses' &&
        ((role === 'assistant' && b.type === 'output_text') ||
          (role !== 'assistant' && b.type === 'input_text')))
    ) {
      only(b, ['type', 'text'], q);
      text(b.text, `${q}.text`);
      if (role !== 'result' && role !== 'tool' && role !== '')
        event?.('text', '', q);
    } else if (format === 'messages' && b.type === 'tool_use') {
      only(b, ['type', 'id', 'name', 'input'], q);
      requireId(b.id, `${q}.id`);
      text(b.name, `${q}.name`);
      obj(b.input, `${q}.input`);
      if (role !== 'assistant')
        throw Error(`${q}: function calls require the assistant role.`);
      event?.('call', b.id as string, q, b.name as string);
    } else if (format === 'messages' && b.type === 'tool_result') {
      only(b, ['type', 'tool_use_id', 'content'], q);
      requireId(b.tool_use_id, `${q}.tool_use_id`);
      if (role !== 'user')
        throw Error(`${q}: function results require the user role.`);
      blocks(b.content, `${q}.content`, format, 'result');
      event?.('result', b.tool_use_id as string, q);
    } else
      throw Error(
        `${q}.type: unsupported content; only text and client function calls/results are supported.`,
      );
  }
}
function calls(v: unknown, p: string, event: Event) {
  for (const [i, x] of list(v, p).entries()) {
    const q = `${p}[${i}]`,
      c = obj(x, q);
    only(c, ['id', 'type', 'function'], q);
    requireId(c.id, `${q}.id`);
    if (c.type !== 'function')
      throw Error(`${q}.type: only function is supported.`);
    const f = obj(c.function, `${q}.function`);
    only(f, ['name', 'arguments'], `${q}.function`);
    text(f.name, `${q}.function.name`);
    let parsed: unknown;
    try {
      parsed = JSON.parse(text(f.arguments, `${q}.function.arguments`));
    } catch {
      throw Error(`${q}.function.arguments: expected a JSON-encoded object.`);
    }
    obj(parsed, `${q}.function.arguments`);
    event('call', c.id as string, q, f.name as string);
  }
}
function nonempty(v: unknown, p: string): unknown[] {
  const entries = list(v, p);
  if (!entries.length) throw Error(`${p}: expected at least one item.`);
  return entries;
}
function validate(
  input: unknown,
  format: Format,
): { source: Obj; hasResults: boolean; hasInstructions: boolean } {
  const s = obj(input, '$');
  const pending = new Map<string, { name?: string; path: string }>();
  const seen = new Set<string>();
  let hasResults = false;
  let hasInstructions = false;
  const event: Event = (kind, id, path, name) => {
    if (kind === 'text') {
      if (pending.size)
        throw Error(
          `${path}: complete pending tool results before continuing.`,
        );
      return;
    }
    if (kind === 'call') {
      if (seen.has(id)) throw Error(`${path}: duplicate tool call ID.`);
      seen.add(id);
      pending.set(id, { name, path });
    } else {
      hasResults = true;
      const call = pending.get(id);
      if (!call)
        throw Error(`${path}: tool result ID does not match a pending call.`);
      if (name !== undefined && call.name !== name)
        throw Error(`${path}: tool result name does not match its call.`);
      pending.delete(id);
    }
  };
  const common = ['model', 'temperature', 'top_p', 'stream'];
  if (format === 'chat') {
    only(
      s,
      [...common, 'messages', 'tools', 'max_tokens', 'max_completion_tokens'],
      '$',
    );
    for (const [i, x] of nonempty(s.messages, '$.messages').entries()) {
      const p = `$.messages[${i}]`,
        m = obj(x, p);
      only(m, ['role', 'content', 'tool_calls', 'tool_call_id'], p);
      if (m.role === 'system' || m.role === 'developer') hasInstructions = true;
      if (
        !['system', 'developer', 'user', 'assistant', 'tool'].includes(
          String(m.role),
        )
      )
        throw Error(`${p}.role: unsupported role.`);
      if (m.role === 'tool') {
        requireId(m.tool_call_id, `${p}.tool_call_id`);
        event('result', m.tool_call_id as string, p);
      } else if (m.tool_call_id !== undefined)
        throw Error(
          `${p}.tool_call_id: only tool messages may have a tool call ID.`,
        );
      if (m.tool_calls !== undefined && m.role !== 'assistant')
        throw Error(`${p}.tool_calls: only assistant messages may call tools.`);
      if (m.content != null)
        blocks(m.content, `${p}.content`, format, m.role as string, event);
      if (m.tool_calls !== undefined) {
        nonempty(m.tool_calls, `${p}.tool_calls`);
        calls(m.tool_calls, `${p}.tool_calls`, event);
      }
      if (m.content == null && m.tool_calls === undefined)
        throw Error(`${p}.content: content or tool calls required.`);
    }
  } else if (format === 'responses') {
    only(
      s,
      [...common, 'input', 'instructions', 'tools', 'max_output_tokens'],
      '$',
    );
    if (s.instructions !== undefined) {
      hasInstructions = true;
      text(s.instructions, '$.instructions');
    }
    if (typeof s.input !== 'string')
      for (const [i, x] of nonempty(s.input, '$.input').entries()) {
        const p = `$.input[${i}]`,
          m = obj(x, p);
        if (m.type === 'function_call') {
          only(m, ['type', 'call_id', 'name', 'arguments', 'status'], p);
          requireId(m.call_id, `${p}.call_id`);
          text(m.name, `${p}.name`);
          let args: unknown;
          try {
            args = JSON.parse(text(m.arguments, `${p}.arguments`));
          } catch {
            throw Error(`${p}.arguments: expected a JSON-encoded object.`);
          }
          obj(args, `${p}.arguments`);
          event('call', m.call_id as string, p, m.name as string);
        } else if (m.type === 'function_call_output') {
          only(m, ['type', 'call_id', 'output'], p);
          requireId(m.call_id, `${p}.call_id`);
          text(m.output, `${p}.output`);
          event('result', m.call_id as string, p);
        } else {
          if (m.role === 'system' || m.role === 'developer')
            hasInstructions = true;
          only(m, ['type', 'role', 'content'], p);
          if (m.type !== undefined && m.type !== 'message')
            throw Error(`${p}.type: unsupported item.`);
          if (
            !['system', 'developer', 'user', 'assistant'].includes(
              String(m.role),
            )
          )
            throw Error(`${p}.role: unsupported role.`);
          blocks(m.content, `${p}.content`, format, m.role as string, event);
        }
      }
  } else if (format === 'messages') {
    only(s, [...common, 'messages', 'system', 'tools', 'max_tokens'], '$');
    if (s.system !== undefined) {
      hasInstructions = true;
      blocks(s.system, '$.system', format);
    }
    for (const [i, x] of nonempty(s.messages, '$.messages').entries()) {
      const p = `$.messages[${i}]`,
        m = obj(x, p);
      only(m, ['role', 'content'], p);
      if (!['user', 'assistant'].includes(String(m.role)))
        throw Error(`${p}.role: expected user or assistant.`);
      blocks(m.content, `${p}.content`, format, m.role as string, event);
    }
  } else {
    only(s, ['model', 'contents', 'config'], '$');
    const config = s.config === undefined ? {} : obj(s.config, '$.config');
    only(
      config,
      ['systemInstruction', 'tools', 'maxOutputTokens', 'temperature', 'topP'],
      '$.config',
    );
    if (config.systemInstruction !== undefined) {
      hasInstructions = true;
      if (typeof config.systemInstruction === 'string')
        text(config.systemInstruction, '$.config.systemInstruction');
      else {
        const v = obj(config.systemInstruction, '$.config.systemInstruction');
        only(v, ['parts', 'role'], '$.config.systemInstruction');
        blocks(v.parts, '$.config.systemInstruction.parts', format);
      }
    }
    for (const [i, x] of nonempty(s.contents, '$.contents').entries()) {
      const p = `$.contents[${i}]`,
        m = obj(x, p);
      only(m, ['role', 'parts'], p);
      if (!['user', 'model'].includes(String(m.role)))
        throw Error(`${p}.role: expected user or model.`);
      blocks(m.parts, `${p}.parts`, format, m.role as string, event);
    }
  }
  if (pending.size)
    throw Error(
      `${pending.values().next().value?.path}: every tool call needs a matching result.`,
    );
  // Limit tool definitions to client functions; schemas remain opaque JSON Schema.
  const cfg =
    format === 'gemini' && s.config !== undefined
      ? obj(s.config, '$.config')
      : s;
  if (cfg.tools !== undefined)
    for (const [i, x] of list(cfg.tools, '$.tools').entries()) {
      const p = `${format === 'gemini' ? '$.config' : '$'}.tools[${i}]`,
        t = obj(x, p);
      if (format === 'gemini') {
        only(t, ['functionDeclarations'], p);
        for (const [j, f] of list(
          t.functionDeclarations,
          `${p}.functionDeclarations`,
        ).entries()) {
          const q = `${p}.functionDeclarations[${j}]`,
            d = obj(f, q);
          only(
            d,
            ['name', 'description', 'parameters', 'parametersJsonSchema'],
            q,
          );
          text(d.name, `${q}.name`);
        }
      } else if (format === 'chat') {
        only(t, ['type', 'function'], p);
        if (t.type !== 'function') throw Error(`${p}.type: expected function.`);
        const f = obj(t.function, `${p}.function`);
        only(
          f,
          ['name', 'description', 'parameters', 'strict'],
          `${p}.function`,
        );
        if (f.strict != null)
          throw Error(
            `${p}.function.strict: strict enforcement cannot be preserved; remove it or convert manually.`,
          );
        text(f.name, `${p}.function.name`);
        obj(f.parameters, `${p}.function.parameters`);
      } else {
        only(
          t,
          format === 'responses'
            ? ['type', 'name', 'description', 'parameters', 'strict']
            : ['type', 'name', 'description', 'input_schema'],
          p,
        );
        if (format === 'responses' && t.strict != null)
          throw Error(
            `${p}.strict: strict enforcement cannot be preserved; remove it or convert manually.`,
          );
        if (format === 'responses' && t.type !== 'function')
          throw Error(`${p}.type: expected function.`);
        if (
          format === 'messages' &&
          t.type !== undefined &&
          t.type !== 'custom'
        )
          throw Error(`${p}.type: server tools are not supported.`);
        text(t.name, `${p}.name`);
        obj(
          format === 'responses' ? t.parameters : t.input_schema,
          `${p}.schema`,
        );
      }
    }
  if (s.model !== undefined) text(s.model, '$.model');
  const config =
    format === 'gemini' && s.config !== undefined
      ? obj(s.config, '$.config')
      : s;
  for (const key of format === 'gemini'
    ? ['maxOutputTokens', 'temperature', 'topP']
    : [
        'max_tokens',
        'max_completion_tokens',
        'max_output_tokens',
        'temperature',
        'top_p',
      ]) {
    if (
      config[key] !== undefined &&
      (typeof config[key] !== 'number' || !Number.isFinite(config[key]))
    )
      throw Error(
        `$.${format === 'gemini' ? 'config.' : ''}${key}: expected a finite number.`,
      );
    if (
      config[key] !== undefined &&
      /tokens$/i.test(key) &&
      (!Number.isInteger(config[key]) || (config[key] as number) < 1)
    )
      throw Error(`$.${key}: expected a positive integer.`);
  }
  if (s.stream !== undefined && typeof s.stream !== 'boolean')
    throw Error('$.stream: expected a boolean.');
  if (s.max_tokens !== undefined && s.max_completion_tokens !== undefined)
    throw Error('$.max_tokens: provide only one token limit.');
  return { source: s, hasResults, hasInstructions };
}
export async function convertMessages(
  input: unknown,
  from: Format,
  to: Format,
  targetModel: string,
  targetTokenCap?: number,
): Promise<Conversion> {
  const { source, hasResults, hasInstructions } = validate(input, from);
  if (from === to) throw Error('Choose two different formats.');
  if (!targetModel.trim())
    throw Error(
      'Choose a target model; model identifiers are provider-specific.',
    );
  const token =
    from === 'responses'
      ? source.max_output_tokens
      : from === 'gemini'
        ? (source.config as Obj | undefined)?.maxOutputTokens
        : (source.max_completion_tokens ?? source.max_tokens);
  if (
    targetTokenCap !== undefined &&
    (!Number.isInteger(targetTokenCap) || targetTokenCap < 1)
  )
    throw Error('Target token cap: expected a positive integer.');
  if (to === 'messages' && token === undefined && targetTokenCap === undefined)
    throw Error(
      'Target Anthropic Messages requires a token limit; enter a target token cap or add one to the source.',
    );
  const lib = await import('@zenmux/rosetta-ai');
  const name = constructors[from][
    to as keyof (typeof constructors)[typeof from]
  ] as keyof typeof lib;
  const Converter = lib[name] as unknown as new () => {
    convertRequest: (body: never) => unknown;
  };
  const output = obj(
    new Converter().convertRequest(source as never),
    '$output',
  );
  output.model = targetModel.trim();
  if (to === 'messages' && targetTokenCap !== undefined)
    output.max_tokens = targetTokenCap;
  const warnings: Warning[] = ['model'];
  if (
    token !== undefined ||
    targetTokenCap !== undefined ||
    source.temperature !== undefined ||
    source.top_p !== undefined ||
    (from === 'gemini' &&
      source.config !== undefined &&
      ((source.config as Obj).temperature !== undefined ||
        (source.config as Obj).topP !== undefined))
  )
    warnings.push('settings');
  if (hasResults && (to === 'gemini' || from === 'gemini'))
    warnings.push('geminiResults');
  if (hasInstructions) warnings.push('instructions');
  if (source.stream !== undefined && to === 'gemini')
    warnings.push('streamDropped');
  if (output.stream_options !== undefined) warnings.push('streamOptions');
  return { output, warnings };
}
