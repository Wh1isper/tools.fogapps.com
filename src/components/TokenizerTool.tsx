import { useEffect, useRef, useState } from 'react';
import { getLocaleMeta } from '../i18n/locale';
import type { TokenizerWorkbenchMessages } from '../i18n/workbenches/ai/types';
import type { CommonMessages } from '../i18n/workbenches/core/types';
import { TokenizerClient } from '../lib/tokenizer-client';
import {
  MAX_INPUT_BYTES,
  MAX_PIECES,
  type EncodingResult,
  type TokenizerResult,
} from '../lib/tokenizer-shared';
import type { ToolViewProps } from '../tools/views';
import { CopyButton } from './CopyButton';

const SAMPLE = 'Hello, world! 你好，世界！\nTokens can split a character.';

function ResultCard({
  name,
  result,
  htmlLang,
  m,
  common,
}: {
  name: string;
  result: EncodingResult;
  htmlLang: string;
  m: TokenizerWorkbenchMessages;
  common: CommonMessages;
}) {
  return (
    <section
      className="min-w-0 border-2 border-ink bg-white p-4 shadow-[4px_4px_0_#111] sm:p-5"
      aria-label={name}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink pb-4">
        <div>
          <h3 dir="ltr" className="font-mono text-sm font-bold">
            {name}
          </h3>
          <p className="mt-1 text-3xl font-black tabular-nums">
            {result.ids.length.toLocaleString(htmlLang)}{' '}
            <span className="text-sm font-semibold text-ink-muted">{m.tokensUnit}</span>
          </p>
        </div>
        <CopyButton text={result.ids.join(', ')} messages={common} label={m.copyIds} />
      </div>
      <h4 className="mt-4 text-xs font-bold uppercase tracking-wide">{m.piecesTitle}</h4>
      <div
        dir="ltr"
        className="mt-3 flex max-h-96 flex-wrap content-start gap-2 overflow-y-auto"
        aria-label={m.piecesTitle}
      >
        {result.pieces.map((piece, i) => (
          <div
            key={i}
            className={`max-w-full border border-ink px-2 py-1 ${piece.fragment ? 'bg-tangerine-soft' : i % 2 ? 'bg-sky-soft' : 'bg-mint-soft'}`}
          >
            <span className="block whitespace-pre-wrap break-all font-mono text-sm">
              {piece.text}
            </span>
            <span className="block font-mono text-[10px] text-ink-muted">{piece.id}</span>
          </div>
        ))}
      </div>
      {result.ids.length > MAX_PIECES && (
        <p className="mt-3 text-xs text-ink-muted">{m.showingLimit}</p>
      )}
    </section>
  );
}

export default function TokenizerTool({ locale, messages }: ToolViewProps) {
  const m = messages.workbenches.tokenizer;
  const common = messages.workbenches.common;
  const htmlLang = getLocaleMeta(locale).htmlLang;
  const [text, setText] = useState(SAMPLE);
  const [completed, setCompleted] = useState<{
    text: string;
    result: TokenizerResult;
  } | null>(null);
  const result = completed?.text === text ? completed.result : null;
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'timeout' | 'unsupported'>(
    'loading',
  );
  const clientRef = useRef<TokenizerClient | null>(null);
  const requestRef = useRef(0);
  const bytes = new TextEncoder().encode(text).length;

  useEffect(
    () => () => {
      clientRef.current?.dispose();
      clientRef.current = null;
    },
    [],
  );

  useEffect(() => {
    const request = ++requestRef.current;
    setCompleted(null);
    if (!text || bytes > MAX_INPUT_BYTES) {
      setStatus('ready');
      return;
    }
    if (typeof Worker === 'undefined') {
      setStatus('unsupported');
      return;
    }
    setStatus('loading');
    const timer = window.setTimeout(() => {
      const client =
        clientRef.current ??
        new TokenizerClient(
          () =>
            new Worker(new URL('../lib/tokenizer.worker.ts', import.meta.url), {
              type: 'module',
            }),
        );
      clientRef.current = client;
      client.run(text, (outcome) => {
        if (request !== requestRef.current) return;
        if (outcome.result) {
          setCompleted({ text, result: outcome.result });
          setStatus('ready');
        } else {
          setStatus(outcome.error === 'timeout' ? 'timeout' : 'error');
        }
      });
    }, 300);
    return () => {
      window.clearTimeout(timer);
      clientRef.current?.cancel();
    };
  }, [text, bytes]);

  const difference = result ? result.o200k_base.ids.length - result.cl100k_base.ids.length : 0;

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{m.title}</h1>
        <p className="mt-2 text-sm text-ink-muted">{m.intro}</p>
      </div>
      <section className="border-2 border-ink bg-mist-panel p-4 shadow-[4px_4px_0_#111] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="tokenizer-input" className="font-bold">
            {m.inputLabel}
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setText(SAMPLE)}
              className="neo-btn-sm bg-mint px-3 py-1 text-xs font-bold"
            >
              {common.sample}
            </button>
            <button
              type="button"
              onClick={() => setText('')}
              className="neo-btn-sm bg-white px-3 py-1 text-xs font-bold"
            >
              {common.clear}
            </button>
            <CopyButton text={text} messages={common} />
          </div>
        </div>
        <textarea
          id="tokenizer-input"
          dir="auto"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={m.placeholder}
          spellCheck={false}
          className="min-h-44 w-full resize-y border-2 border-ink bg-white p-3 font-mono text-sm leading-relaxed"
          aria-describedby="tokenizer-status"
        />
        <p
          className={`mt-2 text-xs ${bytes > MAX_INPUT_BYTES ? 'font-bold text-red-700' : 'text-ink-muted'}`}
        >
          {bytes.toLocaleString(htmlLang)} / {MAX_INPUT_BYTES.toLocaleString(htmlLang)}{' '}
          {m.bytesLabel}
        </p>
      </section>
      <p id="tokenizer-status" role="status" className="my-5 min-h-5 text-sm text-ink-muted">
        {bytes > MAX_INPUT_BYTES
          ? m.limitError
          : status === 'loading'
            ? m.loading
            : status === 'error'
              ? m.error
              : status === 'timeout'
                ? m.timeout
                : status === 'unsupported'
                  ? m.noWorker
                  : !text
                    ? m.empty
                    : m.hint}
      </p>
      {result && (
        <>
          <div className="mb-5 flex flex-wrap items-baseline gap-3 border-s-4 border-mint bg-white px-4 py-3">
            <strong>
              {m.difference}:{' '}
              <span dir="ltr" className="font-mono">
                {difference > 0 ? '+' : ''}
                {difference}
              </span>
            </strong>
            <span className="text-sm text-ink-muted">{m.diffHelp}</span>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <ResultCard
              name="cl100k_base"
              result={result.cl100k_base}
              htmlLang={htmlLang}
              m={m}
              common={common}
            />
            <ResultCard
              name="o200k_base"
              result={result.o200k_base}
              htmlLang={htmlLang}
              m={m}
              common={common}
            />
          </div>
        </>
      )}
    </div>
  );
}
