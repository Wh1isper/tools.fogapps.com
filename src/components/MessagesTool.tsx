import { useEffect, useState } from 'react';
import {
  MessagesValidationError,
  convertMessages,
  type Format,
  type MessagesErrorCode,
  type Warning,
} from '../lib/messages';
import type { ToolViewProps } from '../tools/views';
import { CopyButton } from './CopyButton';
import { PixelSelect, type SelectOption } from './PixelControls';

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

type MessagesErrorState =
  | { kind: 'validation'; code: MessagesErrorCode; path?: string }
  | { kind: 'invalidJson'; detail?: string }
  | { kind: 'conversionFailed'; detail?: string }
  | null;

export default function MessagesTool({ messages }: ToolViewProps) {
  const m = messages.workbenches.messages;
  const common = messages.workbenches.common;
  const [from, setFrom] = useState<Format>('chat');
  const [to, setTo] = useState<Format>('messages');
  const [input, setInput] = useState(sample);
  const [model, setModel] = useState('claude-example-model');
  const [cap, setCap] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<MessagesErrorState>(null);
  const [warnings, setWarnings] = useState<Warning[]>([]);

  useEffect(() => {
    let cancelled = false;
    setOutput('');
    setWarnings([]);
    setError(null);
    if (!input.trim()) {
      return () => {
        cancelled = true;
      };
    }
    const timer = window.setTimeout(() => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(input);
      } catch (e) {
        if (!cancelled) {
          setError({ kind: 'invalidJson', detail: e instanceof Error ? e.message : undefined });
        }
        return;
      }

      void convertMessages(parsed, from, to, model, cap.trim() ? Number(cap) : undefined)
        .then((r) => {
          if (!cancelled) {
            setOutput(JSON.stringify(r.output, null, 2));
            setWarnings(r.warnings);
          }
        })
        .catch((e: unknown) => {
          if (cancelled) return;
          if (e instanceof MessagesValidationError) {
            setError({ kind: 'validation', code: e.code, path: e.path });
          } else {
            setError({
              kind: 'conversionFailed',
              detail: e instanceof Error ? e.message : undefined,
            });
          }
        });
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
      <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{m.title}</h1>
      <p className="mt-2 text-sm text-ink-muted">{m.subtitle}</p>
      <div
        className={`mt-5 grid gap-3 sm:grid-cols-2 ${to === 'messages' ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}
      >
        <div className="min-w-0 text-sm font-bold">
          <label htmlFor="messages-source-format" className="block">
            {m.sourceFormatLabel}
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
            {m.targetFormatLabel}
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
          {m.targetModelLabel}
          <input
            dir="ltr"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            placeholder={m.targetModelPlaceholder}
            className="neo-input mt-1 block h-10 w-full p-2"
          />
        </label>
        {to === 'messages' && (
          <label className="text-sm font-bold">
            {m.tokenCapLabel}
            <input
              dir="ltr"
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
          {m.swapDirection}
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
          {common.loadSample}
        </button>
        <button
          className={btn}
          onClick={() => {
            setInput('');
          }}
          type="button"
        >
          {common.clear}
        </button>
      </div>
      {error && (
        <div role="alert" className="mb-4 break-words border-2 border-ink bg-rose-soft p-4">
          <strong>{m.errorPrefix} </strong>
          {error.kind === 'validation' ? (
            <span className="text-sm">
              {error.path && (
                <>
                  <code dir="ltr" className="font-mono font-bold">
                    {error.path}
                  </code>
                  {': '}
                </>
              )}
              {m.errors[error.code]}
            </span>
          ) : (
            <span className="text-sm">
              {error.kind === 'invalidJson' ? m.invalidJson : m.conversionFailed}
              {error.detail && (
                <span dir="ltr" className="ms-1.5 font-mono text-xs text-ink-muted">
                  ({error.detail})
                </span>
              )}
            </span>
          )}
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="neo-panel min-w-0 bg-white p-4">
          <label htmlFor="messages-input" className="mb-2 flex h-8 items-center text-sm font-bold">
            {m.inputLabel}
          </label>
          <textarea
            id="messages-input"
            dir="ltr"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="min-h-64 lg:min-h-[25rem] w-full resize-y border-2 border-ink bg-mist-panel p-3 font-mono text-sm"
          />
        </div>
        <div className="neo-panel min-w-0 bg-white p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="messages-output" className="text-sm font-bold">
              {m.outputLabel}
            </label>
            <CopyButton text={output} messages={common} disabled={!output} />
          </div>
          <textarea
            id="messages-output"
            dir="ltr"
            value={output}
            readOnly
            className="min-h-64 lg:min-h-[25rem] w-full resize-y border-2 border-ink bg-mist-panel p-3 font-mono text-sm"
          />
        </div>
      </div>
      {warnings.length > 0 && (
        <div role="status" className="mt-5 border-2 border-ink bg-tangerine-soft p-4">
          <strong>{m.reviewTitle}</strong>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">
            {warnings.map((w) => (
              <li key={w}>{m.warnings[w]}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-6 border-2 border-ink bg-mint-soft p-4 text-sm leading-relaxed">
        {m.localNote}
      </div>
    </section>
  );
}
