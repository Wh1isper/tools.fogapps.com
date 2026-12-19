import { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '../i18n/locale';
import { parseEventStream, textDelta } from '../lib/sse';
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

export default function SseTool({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const t = (en: string, cn: string) => (zh ? cn : en);
  const [input, setInput] = useState('');
  const [position, setCursor] = useState<number | null>(null);
  const revision = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [fileError, setFileError] = useState('');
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
    setFileError('');
  }
  return (
    <div className="flex flex-col gap-5">
      <section className="neo-panel bg-white p-5 sm:p-6">
        <h1 className="text-2xl font-black">{t('SSE Stream Viewer', 'SSE 流查看器')}</h1>
        <p className="mt-2 text-sm text-ink-muted">
          {t(
            'Inspect and replay a captured stream locally. No connection is made.',
            '在本地查看并回放捕获的流，不会连接服务器。',
          )}
        </p>
        <label htmlFor="sse-input" className="mt-4 block text-sm font-bold">
          {t('Captured event stream', '捕获的事件流')}
        </label>
        <textarea
          id="sse-input"
          value={input}
          onChange={(e) => update(e.target.value)}
          spellCheck={false}
          className="neo-input mt-2 min-h-52 w-full p-3 font-mono text-sm"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            className="neo-btn-sm h-9 bg-white px-3 text-xs font-bold disabled:opacity-50"
            onClick={() => update(SAMPLE)}
          >
            {t('Sample', '示例')}
          </button>
          <button
            className="neo-btn-sm h-9 bg-white px-3 text-xs font-bold disabled:opacity-50"
            onClick={() => update('')}
          >
            {t('Clear', '清空')}
          </button>
          <label className="neo-btn-sm inline-flex h-9 cursor-pointer items-center bg-white px-3 text-xs font-bold focus-within:outline-2">
            {t('Import file', '导入文件')}{' '}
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
                  if (revision.current === id)
                    setFileError(t('Could not read file.', '无法读取文件。'));
                }
              }}
            />
          </label>
        </div>
        {fileError && (
          <p role="alert" className="mt-2">
            {fileError}
          </p>
        )}
        {parsed.auxiliary.length > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-bold">
              {t(
                'Comment / control-only blocks (not dispatched)',
                '仅含注释 / 控制字段的块（不会派发）',
              )}{' '}
              ({parsed.auxiliary.length})
            </summary>
            <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap break-all text-xs">
              {parsed.auxiliary.join('')}
            </pre>
          </details>
        )}
        {parsed.trailing && (
          <p role="status" className="mt-3 text-sm">
            {t(
              'The final block is incomplete and was not dispatched; SSE events require a blank terminating line.',
              '最后一个事件块不完整，未被派发；SSE 事件需要以空行结束。',
            )}
          </p>
        )}
      </section>
      <section className="neo-panel bg-white p-5 sm:p-6">
        <h2 className="text-lg font-black">
          {t('Replay timeline', '回放时间线')} ({cursor}/{parsed.events.length})
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            className="neo-btn-sm h-9 bg-mint px-3 text-xs font-bold disabled:opacity-50"
            disabled={!parsed.events.length}
            onClick={() => {
              if (cursor === parsed.events.length) setCursor(0);
              setPlaying(!playing);
            }}
          >
            {playing
              ? t('Pause', '暂停')
              : cursor && cursor === parsed.events.length
                ? t('Replay', '重新播放')
                : t('Play', '播放')}
          </button>
          <button
            className="neo-btn-sm h-9 bg-white px-3 text-xs font-bold disabled:opacity-50"
            disabled={cursor >= parsed.events.length}
            onClick={() => {
              setPlaying(false);
              setCursor(cursor + 1);
            }}
          >
            {t('Step', '单步')}
          </button>
          <button
            className="neo-btn-sm h-9 bg-white px-3 text-xs font-bold disabled:opacity-50"
            onClick={() => {
              setPlaying(false);
              setCursor(0);
            }}
          >
            {t('Reset', '重置')}
          </button>
          <button
            className="neo-btn-sm h-9 bg-white px-3 text-xs font-bold disabled:opacity-50"
            onClick={() => {
              setPlaying(false);
              setCursor(parsed.events.length);
            }}
          >
            {t('Inspect all', '查看全部')}
          </button>
        </div>
        {parsed.events.length > 0 && (
          <label className="mt-3 block text-sm font-bold">
            {t('Replay position', '回放位置')}{' '}
            <input
              aria-label={t('Replay position', '回放位置')}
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
        {!parsed.events.length && (
          <p className="mt-4 text-sm text-ink-muted">
            {t('Paste a capture or load the sample to begin.', '粘贴捕获内容或加载示例开始。')}
          </p>
        )}
        <div className="mt-5 flex items-center justify-between gap-2">
          <h3 className="font-bold">{t('Recognized text deltas', '识别出的文本增量')}</h3>
          <CopyButton locale={locale} text={output} />
        </div>
        <p className="mt-1 text-xs text-ink-muted">
          {t(
            'Only common OpenAI choice 0 and Anthropic text deltas are reconstructed.',
            '仅重组 OpenAI 选项 0 和常见 Anthropic 文本增量。',
          )}
        </p>
        <pre className="mt-2 max-h-64 min-h-16 overflow-auto whitespace-pre-wrap break-all border-2 border-ink/20 p-3 text-sm">
          {output}
        </pre>
        {cursor > 100 && (
          <p className="mt-3 text-sm">
            {t('Showing the last 100 replayed events.', '显示最近回放的 100 个事件。')}
          </p>
        )}
        <ol className="mt-4 flex flex-col gap-3">
          {visible.map((event, offset) => {
            const index = Math.max(0, cursor - 100) + offset;
            const json = prettyJson(event.data);
            return (
              <li key={index} className="min-w-0 border-2 border-ink p-3">
                <p className="font-mono text-sm font-bold break-all">
                  #{index + 1} · {event.type} · ID: {event.id || '—'}{' '}
                  {event.retry !== null && `· retry: ${event.retry} ms`}
                </p>
                {event.comments.length > 0 && (
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all text-xs">
                    {event.comments.map((c) => `:${c}`).join('\n')}
                  </pre>
                )}
                <details className="mt-2">
                  <summary className="cursor-pointer font-bold">{t('Data', '数据')}</summary>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all text-xs">
                    {event.data}
                  </pre>
                </details>
                {json !== null && (
                  <details className="mt-2">
                    <summary className="cursor-pointer font-bold">
                      {t('Parsed JSON', '解析后的 JSON')}
                    </summary>
                    <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all text-xs">
                      {json}
                    </pre>
                  </details>
                )}
                <details className="mt-2">
                  <summary className="cursor-pointer font-bold">
                    {t('Raw block', '原始事件块')}
                  </summary>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all text-xs">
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
