import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../i18n/locale';
import {
  MAX_INPUT_BYTES,
  MAX_PIECES,
  type EncodingResult,
  type TokenizerResult,
} from '../lib/tokenizer-shared';
import { CopyButton } from './CopyButton';
import { TokenizerClient } from '../lib/tokenizer-client';

const SAMPLE = 'Hello, world! 你好，世界！\nTokens can split a character.';
const labels = {
  en: {
    title: 'Token counter',
    intro:
      'Compare cl100k_base and o200k_base locally. Counts exclude message formatting and tool definitions.',
    input: 'Your text',
    placeholder: 'Type or paste text to tokenize…',
    sample: 'Sample',
    clear: 'Clear',
    bytes: 'UTF-8 bytes',
    limit: 'Input exceeds the 128 KiB limit. Shorten the text to continue.',
    loading: 'Tokenizing…',
    error: 'Tokenizer could not load or process this text. Please try again.',
    difference: 'Difference',
    diffHelp: 'o200k_base minus cl100k_base',
    tokens: 'tokens',
    pieces: 'Token pieces & IDs',
    hint: '· marks a space; ↵ marks a newline. Hex bytes indicate an incomplete UTF-8 fragment.',
    showing: 'Showing the first 300 pieces. Copy IDs for the complete list.',
    copyIds: 'Copy IDs',
    empty: 'Enter text to see tokens.',
    noWorker: 'Your browser does not support web workers.',
    timeout: 'Tokenization took too long and was stopped. Shorten or edit the text to try again.',
  },
  zh: {
    title: 'Token 计数与分词',
    intro:
      '在本地对比 cl100k_base 和 o200k_base 的分词结果。计数不包含消息格式和工具定义的额外开销。',
    input: '输入文本',
    placeholder: '输入或粘贴要分词的文本…',
    sample: '载入示例',
    clear: '清空',
    bytes: 'UTF-8 字节',
    limit: '输入超过 128 KiB 上限，请缩短文本后继续。',
    loading: '正在分词…',
    error: '分词器加载或处理失败，请重试。',
    difference: '数量差',
    diffHelp: 'o200k_base 减去 cl100k_base',
    tokens: '个 token',
    pieces: '分词片段与 ID',
    hint: '· 表示空格；↵ 表示换行。十六进制表示不完整的 UTF-8 字节片段。',
    showing: '仅显示前 300 个片段。复制 ID 可获取完整列表。',
    copyIds: '复制 ID',
    empty: '输入文本后查看分词结果。',
    noWorker: '浏览器不支持 Web Worker。',
    timeout: '分词耗时过长，已停止。请缩短或编辑文本后重试。',
  },
};

function ResultCard({
  name,
  result,
  locale,
}: {
  name: string;
  result: EncodingResult;
  locale: Locale;
}) {
  const c = labels[locale];
  return (
    <section
      className="min-w-0 border-2 border-ink bg-white p-4 shadow-[4px_4px_0_#111] sm:p-5"
      aria-label={name}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink pb-4">
        <div>
          <h3 className="font-mono text-sm font-bold">{name}</h3>
          <p className="mt-1 text-3xl font-black tabular-nums">
            {result.ids.length.toLocaleString()}{' '}
            <span className="text-sm font-semibold text-ink-muted">{c.tokens}</span>
          </p>
        </div>
        <CopyButton
          text={result.ids.join(', ')}
          locale={locale}
          enLabel="Copy IDs"
          zhLabel="复制 ID"
        />
      </div>
      <h4 className="mt-4 text-xs font-bold uppercase tracking-wide">{c.pieces}</h4>
      <div
        className="mt-3 flex max-h-96 flex-wrap content-start gap-2 overflow-y-auto"
        aria-label={c.pieces}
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
      {result.ids.length > MAX_PIECES && <p className="mt-3 text-xs text-ink-muted">{c.showing}</p>}
    </section>
  );
}

export default function TokenizerTool({ locale }: { locale: Locale }) {
  const c = labels[locale];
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
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{c.title}</h1>
        <p className="mt-2 text-sm text-ink-muted">{c.intro}</p>
      </div>
      <section className="border-2 border-ink bg-mist-panel p-4 shadow-[4px_4px_0_#111] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="tokenizer-input" className="font-bold">
            {c.input}
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setText(SAMPLE)}
              className="neo-btn-sm bg-mint px-3 py-1 text-xs font-bold"
            >
              {c.sample}
            </button>
            <button
              type="button"
              onClick={() => setText('')}
              className="neo-btn-sm bg-white px-3 py-1 text-xs font-bold"
            >
              {c.clear}
            </button>
            <CopyButton text={text} locale={locale} />
          </div>
        </div>
        <textarea
          id="tokenizer-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={c.placeholder}
          spellCheck={false}
          className="min-h-44 w-full resize-y border-2 border-ink bg-white p-3 font-mono text-sm leading-relaxed"
          aria-describedby="tokenizer-status"
        />
        <p
          className={`mt-2 text-xs ${bytes > MAX_INPUT_BYTES ? 'font-bold text-red-700' : 'text-ink-muted'}`}
        >
          {bytes.toLocaleString()} / {MAX_INPUT_BYTES.toLocaleString()} {c.bytes}
        </p>
      </section>
      <p id="tokenizer-status" role="status" className="my-5 min-h-5 text-sm text-ink-muted">
        {bytes > MAX_INPUT_BYTES
          ? c.limit
          : status === 'loading'
            ? c.loading
            : status === 'error'
              ? c.error
              : status === 'timeout'
                ? c.timeout
                : status === 'unsupported'
                  ? c.noWorker
                  : !text
                    ? c.empty
                    : c.hint}
      </p>
      {result && (
        <>
          <div className="mb-5 flex flex-wrap items-baseline gap-3 border-l-4 border-mint bg-white px-4 py-3">
            <strong>
              {c.difference}:{' '}
              <span className="font-mono">
                {difference > 0 ? '+' : ''}
                {difference}
              </span>
            </strong>
            <span className="text-sm text-ink-muted">{c.diffHelp}</span>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <ResultCard name="cl100k_base" result={result.cl100k_base} locale={locale} />
            <ResultCard name="o200k_base" result={result.o200k_base} locale={locale} />
          </div>
        </>
      )}
    </div>
  );
}
