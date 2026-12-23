import { useEffect, useState } from 'react';
import type { Locale } from '../i18n/locale';
import { CopyButton } from './CopyButton';
import { PixelSelect, type SelectOption } from './PixelControls';
import { convertMessages, type Format, type Warning } from '../lib/messages';

const names: Record<Format, string> = {
  chat: 'OpenAI Chat Completions',
  responses: 'OpenAI Responses',
  messages: 'Anthropic Messages',
  gemini: 'Gemini generateContent SDK',
};
const sample = JSON.stringify(
  {
    model: 'source-model',
    max_tokens: 256,
    messages: [
      { role: 'system', content: 'Be concise.' },
      { role: 'user', content: 'Weather in Paris and Tokyo?' },
      {
        role: 'assistant',
        tool_calls: [
          {
            id: 'call_paris',
            type: 'function',
            function: { name: 'weather', arguments: '{"city":"Paris"}' },
          },
          {
            id: 'call_tokyo',
            type: 'function',
            function: { name: 'weather', arguments: '{"city":"Tokyo"}' },
          },
        ],
      },
      { role: 'tool', tool_call_id: 'call_paris', content: '18°C' },
      { role: 'tool', tool_call_id: 'call_tokyo', content: '22°C' },
    ],
    tools: [
      {
        type: 'function',
        function: {
          name: 'weather',
          description: 'Look up weather',
          parameters: {
            type: 'object',
            properties: { city: { type: 'string' } },
            required: ['city'],
          },
        },
      },
    ],
  },
  null,
  2,
);

const warningText: Record<Warning, [string, string]> = {
  model: ['Verify the target model ID for the chosen provider.', '请核实目标提供商的模型 ID。'],
  settings: [
    'Token accounting and generation settings may differ between providers.',
    '各提供商的 token 计数和生成设置可能不同。',
  ],
  geminiResults: [
    'Gemini tool result payloads may be wrapped as JSON; review the contents.',
    'Gemini 的工具结果可能被封装为 JSON，请核对内容。',
  ],
  instructions: [
    'System and developer instruction placement and priority may change.',
    'system 和 developer 指令的位置及优先级可能改变。',
  ],
  streamDropped: [
    'The source stream setting is not represented in Gemini SDK request JSON.',
    '来源 stream 设置不会出现在 Gemini SDK 请求 JSON 中。',
  ],
  streamOptions: [
    'The converter added stream_options.include_usage; review the target behavior.',
    '转换器添加了 stream_options.include_usage，请核对目标行为。',
  ],
};
function localizeError(message: string, zh: boolean): string {
  if (!zh) return message;
  const replacements: Array<[string, string]> = [
    ['unsupported field; remove it or convert it manually.', '不支持此字段；请移除或手动转换。'],
    ['expected an object.', '需要对象。'],
    ['expected an array.', '需要数组。'],
    ['expected a string.', '需要字符串。'],
    ['expected at least one item.', '至少需要一项。'],
    ['expected at least one content block.', '至少需要一个内容块。'],
    ['complete pending tool results before continuing.', '请先提供所有待处理工具结果，再继续。'],
    ['expected a boolean.', '需要布尔值。'],
    ['expected a finite number.', '需要有限数值。'],
    ['expected a positive integer.', '需要正整数。'],
    ['a non-empty ID is required.', '需要非空 ID。'],
    ['unsupported role.', '不支持此角色。'],
    ['expected a JSON-encoded object.', '需要 JSON 编码的对象。'],
    ['duplicate tool call ID.', '工具调用 ID 重复。'],
    ['tool result ID does not match a pending call.', '工具结果 ID 与待处理调用不匹配。'],
    ['tool result name does not match its call.', '工具结果名称与调用不匹配。'],
    ['every tool call needs a matching result.', '每个工具调用都需要对应结果。'],
    ['only assistant messages may call tools.', '只有 assistant 消息可以调用工具。'],
    ['function calls require the assistant role.', '函数调用需要 assistant 角色。'],
    ['function results require the user role.', '函数结果需要 user 角色。'],
    ['function calls require the model role.', '函数调用需要 model 角色。'],
    [
      'unsupported content; only text and client function calls/results are supported.',
      '不支持此内容；仅支持文本与客户端函数调用/结果。',
    ],
    [
      'Choose a target model; model identifiers are provider-specific.',
      '请输入目标模型；模型 ID 属于各自提供商。',
    ],
    ['Choose two different formats.', '请选择两种不同的格式。'],
    [
      'Target Anthropic Messages requires a token limit; enter a target token cap or add one to the source.',
      '目标 Anthropic Messages 需要 token 上限；请输入目标上限或在来源中设置。',
    ],
    ['Target token cap:', '目标 token 上限：'],
  ];
  for (const [en, cn] of replacements) if (message.includes(en)) return message.replace(en, cn);
  return `请检查 JSON 和字段路径：${message}`;
}

export default function MessagesTool({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const [from, setFrom] = useState<Format>('chat');
  const [to, setTo] = useState<Format>('messages');
  const [input, setInput] = useState(sample);
  const [model, setModel] = useState('claude-example-model');
  const [cap, setCap] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [warnings, setWarnings] = useState<Warning[]>([]);
  useEffect(() => {
    let cancelled = false;
    setOutput('');
    setWarnings([]);
    setError('');
    if (!input.trim())
      return () => {
        cancelled = true;
      };
    const timer = window.setTimeout(() => {
      try {
        const parsed: unknown = JSON.parse(input);
        void convertMessages(parsed, from, to, model, cap.trim() ? Number(cap) : undefined)
          .then((r) => {
            if (!cancelled) {
              setOutput(JSON.stringify(r.output, null, 2));
              setWarnings(r.warnings);
            }
          })
          .catch((e: unknown) => {
            if (!cancelled) setError(e instanceof Error ? e.message : 'Conversion failed.');
          });
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Invalid JSON.');
      }
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [input, from, to, model, cap]);
  const options = (other: Format): SelectOption<Format>[] =>
    (Object.keys(names) as Format[]).map((x) => ({
      value: x,
      label: names[x],
      disabled: x === other,
    }));
  const btn = 'neo-btn-sm bg-white px-3 py-2 text-sm font-bold';
  return (
    <section>
      <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
        {zh ? '大模型请求格式转换' : 'LLM request converter'}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        {zh
          ? '转换文本和已完成的工具调用。Gemini 使用 SDK 的 config 格式。示例模型 ID 需替换为实际模型。'
          : 'Convert text and completed tool calls. Gemini uses the SDK config format. Replace the example model ID before use.'}
      </p>
      <div
        className={`mt-5 grid gap-3 sm:grid-cols-2 ${to === 'messages' ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}
      >
        <div className="min-w-0 text-sm font-bold">
          <label htmlFor="messages-source-format" className="block">
            {zh ? '来源格式' : 'Source format'}
          </label>
          <PixelSelect
            id="messages-source-format"
            value={from}
            onValueChange={setFrom}
            options={options(to)}
            className="mt-1 h-10 w-full font-normal"
          />
        </div>
        <div className="min-w-0 text-sm font-bold">
          <label htmlFor="messages-target-format" className="block">
            {zh ? '目标格式' : 'Target format'}
          </label>
          <PixelSelect
            id="messages-target-format"
            value={to}
            onValueChange={(next) => {
              setTo(next);
              setModel('');
              setCap('');
            }}
            options={options(from)}
            className="mt-1 h-10 w-full font-normal"
          />
        </div>
        <label className="text-sm font-bold">
          {zh ? '目标模型（必填）' : 'Target model (required)'}
          <input
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder={zh ? '输入目标提供商的模型 ID' : 'Enter a target provider model ID'}
            className="neo-input mt-1 block h-10 w-full p-2"
          />
        </label>
        {to === 'messages' && (
          <label className="text-sm font-bold">
            {zh ? '覆盖 token 上限（可选）' : 'Token limit override (optional)'}
            <input
              type="number"
              min="1"
              step="1"
              value={cap}
              onChange={(e) => setCap(e.target.value)}
              className="neo-input mt-1 block h-10 w-full p-2"
            />
          </label>
        )}
      </div>
      <div className="my-4 flex flex-wrap gap-3">
        <button
          className={btn}
          onClick={() => {
            if (output) setInput(output);
            setFrom(to);
            setTo(from);
            setModel('');
            setCap('');
          }}
          type="button"
        >
          {zh ? '交换方向' : 'Swap direction'}
        </button>
        <button
          className={btn}
          onClick={() => {
            setFrom('chat');
            setTo('messages');
            setInput(sample);
            setModel('claude-example-model');
            setCap('');
          }}
          type="button"
        >
          {zh ? '加载示例' : 'Load example'}
        </button>
        <button
          className={btn}
          onClick={() => {
            setInput('');
          }}
          type="button"
        >
          {zh ? '清空' : 'Clear'}
        </button>
      </div>
      {error && (
        <div role="alert" className="mb-4 break-words border-2 border-ink bg-rose-soft p-4">
          <strong>{zh ? '无法转换：' : 'Cannot convert: '}</strong>
          <span className="font-mono text-sm">{localizeError(error, zh)}</span>
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="neo-panel min-w-0 bg-white p-4">
          <label htmlFor="messages-input" className="mb-2 flex h-8 items-center text-sm font-bold">
            {zh ? '输入请求 JSON' : 'Input request JSON'}
          </label>
          <textarea
            id="messages-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="min-h-64 lg:min-h-[25rem] w-full resize-y border-2 border-ink bg-mist-panel p-3 font-mono text-sm"
          />
        </div>
        <div className="neo-panel min-w-0 bg-white p-4">
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="messages-output" className="text-sm font-bold">
              {zh ? '转换结果' : 'Converted output'}
            </label>
            <CopyButton text={output} locale={locale} disabled={!output} />
          </div>
          <textarea
            id="messages-output"
            value={output}
            readOnly
            className="min-h-64 lg:min-h-[25rem] w-full resize-y border-2 border-ink bg-mist-panel p-3 font-mono text-sm"
          />
        </div>
      </div>
      {warnings.length > 0 && (
        <div role="status" className="mt-5 border-2 border-ink bg-tangerine-soft p-4">
          <strong>{zh ? '发送前请检查' : 'Review before sending'}</strong>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {warnings.map((w) => (
              <li key={w}>{warningText[w][zh ? 1 : 0]}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-6 border-2 border-ink bg-mint-soft p-4 text-sm leading-relaxed">
        {zh
          ? '仅在浏览器本地处理：不会上传、保存或执行输入，也不会使用密钥。仅支持文本和客户端函数工具，不支持的字段会被阻止。Gemini 使用 SDK 请求格式 {model, contents, config}，而非 REST 的顶层 generationConfig。目标 Anthropic 请求必须提供明确的输出 token 上限。示例模型 ID 仅供演示，发送前请替换。'
          : 'Runs locally in your browser: inputs are not uploaded, saved, or executed, and no API keys are used. Only text and client functions are supported; unsupported fields are blocked. Gemini uses the SDK request shape {model, contents, config}, not REST top-level generationConfig. An explicit output token limit is required for Anthropic. The example model ID is illustrative; replace it before sending.'}
      </div>
    </section>
  );
}
