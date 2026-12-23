import { useEffect, useMemo, useRef, useState } from 'react';
import { parseEventStream, textDelta } from '../lib/sse';
import type { ToolViewProps } from '../tools/views';
import { CopyButton } from './CopyButton';

function prettyJson(data: string): string | null {
  try {
    return JSON.stringify(JSON.parse(data), null, 2);
  } catch {
    return null;
  }
}

const SAMPLE =
  ': captured example\nid: 1\ndata: {"choices":[{"delta":{"content":"Hello "}}]}\n\nid: 2\ndata: {"choices":[{"delta":{"content":"world"}}]}\n\ndata: [DONE]\n\n';

export default function SseTool({ messages }: ToolViewProps) {
  const m = messages.workbenches.sse;
  const common = messages.workbenches.common;
  const [input, setInput] = useState('');
  const [position, setCursor] = useState<number | null>(null);
  const revision = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [fileError, setFileError] = useState(false);

  const parsed = useMemo(() => parseEventStream(input), [input]);
  const cursor = position ?? parsed.events.length;
  const visible = parsed.events.slice(Math.max(0, cursor - 100), cursor);
  const deltas = useMemo(() => parsed.events.map((event) => textDelta(event.data)), [parsed]);
  const output = deltas.slice(0, cursor).join('');

  useEffect(() => {
    if (!playing) return;
    if (cursor >= parsed.events.length) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setCursor(cursor + 1), 450);
    return () => window.clearTimeout(timer);
  }, [playing, cursor, parsed.events.length]);

  function update(value: string) {
    revision.current++;
    setInput(value);
    setCursor(null);
    setPlaying(false);
    setFileError(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="neo-panel bg-white p-5 sm:p-6">
        <h1 className="text-2xl font-black">{m.title}</h1>
        <p className="mt-2 text-sm text-ink-muted">{m.subtitle}</p>
        <label htmlFor="sse-input" className="mt-4 block text-sm font-bold">
          {m.inputLabel}
        </label>
        <textarea
          id="sse-input"
          dir="ltr"
          value={input}
          onChange={(e) => update(e.target.value)}
          spellCheck={false}
          className="neo-input mt-2 min-h-52 w-full p-3 font-mono text-sm"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="neo-btn-sm h-9 bg-white px-3 text-xs font-bold disabled:opacity-50"
            onClick={() => update(SAMPLE)}
          >
            {common.sample}
          </button>
          <button
            type="button"
            className="neo-btn-sm h-9 bg-white px-3 text-xs font-bold disabled:opacity-50"
            onClick={() => update('')}
          >
            {common.clear}
          </button>
          <label className="neo-btn-sm inline-flex h-9 cursor-pointer items-center bg-white px-3 text-xs font-bold focus-within:outline-2">
            {m.importFile}{' '}
            <input
              className="sr-only"
              type="file"
              accept=".txt,.sse,.log,text/plain,text/event-stream"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                e.target.value = '';
                const id = ++revision.current;
                try {
                  const value = await file.text();
                  if (revision.current === id) update(value);
                } catch {
                  if (revision.current === id) setFileError(true);
                }
              }}
            />
          </label>
        </div>
        {fileError && (
          <p role="alert" className="mt-2">
            {m.fileError}
          </p>
        )}
        {parsed.auxiliary.length > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-bold">
              {m.auxiliarySummary} ({parsed.auxiliary.length})
            </summary>
            <pre
              dir="ltr"
              className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap break-all text-xs"
            >
              {parsed.auxiliary.join('')}
            </pre>
          </details>
        )}
        {parsed.trailing && (
          <p role="status" className="mt-3 text-sm">
            {m.trailingNotice}
          </p>
        )}
      </section>
      <section className="neo-panel bg-white p-5 sm:p-6">
        <h2 className="text-lg font-black">
          {m.timelineTitle} ({cursor}/{parsed.events.length})
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="neo-btn-sm h-9 bg-mint px-3 text-xs font-bold disabled:opacity-50"
            disabled={!parsed.events.length}
            onClick={() => {
              if (cursor === parsed.events.length) setCursor(0);
              setPlaying(!playing);
            }}
          >
            {playing
              ? m.pause
              : cursor && cursor === parsed.events.length
                ? m.replay
                : m.play}
          </button>
          <button
            type="button"
            className="neo-btn-sm h-9 bg-white px-3 text-xs font-bold disabled:opacity-50"
            disabled={cursor >= parsed.events.length}
            onClick={() => {
              setPlaying(false);
              setCursor(cursor + 1);
            }}
          >
            {m.step}
          </button>
          <button
            type="button"
            className="neo-btn-sm h-9 bg-white px-3 text-xs font-bold disabled:opacity-50"
            onClick={() => {
              setPlaying(false);
              setCursor(0);
            }}
          >
            {m.reset}
          </button>
          <button
            type="button"
            className="neo-btn-sm h-9 bg-white px-3 text-xs font-bold disabled:opacity-50"
            onClick={() => {
              setPlaying(false);
              setCursor(parsed.events.length);
            }}
          >
            {m.inspectAll}
          </button>
        </div>
        {parsed.events.length > 0 && (
          <label className="mt-3 block text-sm font-bold">
            {m.replayPosition}{' '}
            <input
              aria-label={m.replayPosition}
              className="w-full"
              type="range"
              min={0}
              max={parsed.events.length}
              value={cursor}
              onChange={(e) => {
                setPlaying(false);
                setCursor(Number(e.target.value));
              }}
            />
          </label>
        )}
        {!parsed.events.length && <p className="mt-4 text-sm text-ink-muted">{m.emptyHint}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold">{m.deltasTitle}</h3>
          <CopyButton messages={common} text={output} />
        </div>
        <p className="mt-1 text-xs text-ink-muted">{m.deltasHint}</p>
        <pre
          dir="auto"
          className="mt-2 max-h-64 min-h-16 overflow-auto whitespace-pre-wrap break-all border-2 border-ink/20 p-3 text-sm"
        >
          {output}
        </pre>
        {cursor > 100 && <p className="mt-3 text-sm">{m.showingLast}</p>}
        <ol className="mt-4 flex flex-col gap-3">
          {visible.map((event, offset) => {
            const index = Math.max(0, cursor - 100) + offset;
            const json = prettyJson(event.data);
            return (
              <li key={index} className="min-w-0 border-2 border-ink p-3">
                <p dir="ltr" className="font-mono text-sm font-bold break-all">
                  #{index + 1} · {event.type} · ID: {event.id || '—'}{' '}
                  {event.retry !== null && `· retry: ${event.retry} ms`}
                </p>
                {event.comments.length > 0 && (
                  <pre
                    dir="ltr"
                    className="mt-2 overflow-x-auto whitespace-pre-wrap break-all text-xs"
                  >
                    {event.comments.map((c) => `:${c}`).join('\n')}
                  </pre>
                )}
                <details className="mt-2">
                  <summary className="cursor-pointer font-bold">{m.dataSummary}</summary>
                  <pre
                    dir="ltr"
                    className="mt-2 overflow-x-auto whitespace-pre-wrap break-all text-xs"
                  >
                    {event.data}
                  </pre>
                </details>
                {json !== null && (
                  <details className="mt-2">
                    <summary className="cursor-pointer font-bold">{m.parsedJsonSummary}</summary>
                    <pre
                      dir="ltr"
                      className="mt-2 overflow-x-auto whitespace-pre-wrap break-all text-xs"
                    >
                      {json}
                    </pre>
                  </details>
                )}
                <details className="mt-2">
                  <summary className="cursor-pointer font-bold">{m.rawBlockSummary}</summary>
                  <pre
                    dir="ltr"
                    className="mt-2 overflow-x-auto whitespace-pre-wrap break-all text-xs"
                  >
                    {event.raw}
                  </pre>
                </details>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
