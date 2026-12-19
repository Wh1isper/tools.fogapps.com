import { useRef, useState, type ReactNode } from 'react';
import type { Locale } from '../i18n/locale';
import { CopyButton } from '../components/CopyButton';
import { parseRecords, pretty } from './records';

export const t = (locale: Locale, en: string, zh: string) => (locale === 'zh' ? zh : en);
export const button = 'neo-btn-sm bg-white px-3 py-2 text-sm font-bold hover:bg-mint-soft';

export function RecordsInput({
  locale,
  sample,
  onLoad,
}: {
  locale: Locale;
  sample: string;
  onLoad: (values: unknown[], diagnostics: string[]) => void;
}) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const revision = useRef(0);
  const load = (value: string) => {
    revision.current++;
    setError('');
    const parsed = parseRecords(value);
    onLoad(parsed.values, parsed.diagnostics);
  };
  return (
    <section className="neo-panel space-y-4 bg-mist-panel p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <strong>{t(locale, 'Import records', '导入记录')}</strong>
        <span className="text-sm text-ink-muted">
          {t(locale, 'JSON or JSONL · processed locally', 'JSON 或 JSONL · 本地处理')}
        </span>
      </div>
      <label className="block text-sm font-bold" htmlFor="records-input">
        {t(locale, 'Paste JSON or JSONL', '粘贴 JSON 或 JSONL')}
      </label>
      <textarea
        id="records-input"
        className="neo-input block min-h-36 w-full resize-y p-3 font-mono text-xs"
        value={text}
        onChange={(e) => {
          revision.current++;
          setText(e.target.value);
          setError('');
          onLoad([], []);
        }}
        spellCheck={false}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button className={`${button} bg-mint`} type="button" onClick={() => load(text)}>
          {t(locale, 'Inspect', '查看')}
        </button>
        <label className={`${button} cursor-pointer`}>
          {t(locale, 'Open file', '打开文件')}
          <input
            className="sr-only"
            type="file"
            accept=".json,.jsonl,.ndjson,application/json,text/plain"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              e.target.value = '';
              const id = ++revision.current;
              try {
                const value = await f.text();
                if (revision.current !== id) return;
                setText(value);
                load(value);
              } catch {
                if (revision.current === id)
                  setError(t(locale, 'Could not read file.', '无法读取文件。'));
              }
            }}
          />
        </label>
        <button
          className={button}
          type="button"
          onClick={() => {
            setText(sample);
            load(sample);
          }}
        >
          {t(locale, 'Load sample', '加载示例')}
        </button>
        <button
          className={button}
          type="button"
          onClick={() => {
            setText('');
            load('');
          }}
        >
          {t(locale, 'Clear', '清空')}
        </button>
        <CopyButton locale={locale} text={text} />
      </div>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}

function translateDiagnostic(x: string): string {
  return x
    .replace(/^Line (\d+): invalid JSON$/, '第 $1 行：JSON 格式错误')
    .replace('Duplicate tool id', '工具 ID 重复')
    .replace('Duplicate id', 'ID 重复')
    .replace('records were not paired.', '记录未配对。')
    .replace('Unmatched tool id', '未匹配的工具 ID')
    .replace(
      'Call request has a missing or invalid id; it cannot be paired.',
      '调用请求缺少有效 ID，无法配对。',
    )
    .replace(
      'Response has a missing or invalid id; it cannot be paired.',
      '响应缺少有效 ID，无法配对。',
    )
    .replace('No tool definitions or call records found.', '未找到工具定义或调用记录。')
    .replace('No supported messages or spans found.', '未找到支持的消息或 span。');
}

export function Diagnostics({ locale, items }: { locale: Locale; items: string[] }) {
  if (!items.length) return null;
  return (
    <div role="status" className="neo-panel bg-tangerine-soft p-4 text-sm">
      <strong>{t(locale, 'Diagnostics', '诊断信息')}</strong>
      <ul className="mt-2 list-inside list-disc break-words">
        {items.slice(0, 50).map((x, i) => (
          <li key={i}>{locale === 'zh' ? translateDiagnostic(x) : x}</li>
        ))}
      </ul>
      {items.length > 50 && <p>+{items.length - 50}</p>}
    </div>
  );
}

export function ValueBlock({ title, value }: { title: string; value: unknown }) {
  if (value === undefined) return null;
  return (
    <section className="space-y-1">
      <h3 className="text-sm font-bold">{title}</h3>
      <pre
        tabIndex={0}
        className="max-h-60 overflow-auto whitespace-pre-wrap break-all border-2 border-ink bg-white p-3 font-mono text-xs"
      >
        {typeof value === 'string' ? value : pretty(value)}
      </pre>
    </section>
  );
}

export function Detail({ locale, value }: { locale: Locale; value: unknown }) {
  const text = pretty(value);
  return (
    <details className="min-w-0 space-y-2">
      <summary className="cursor-pointer font-bold">{t(locale, 'Raw JSON', '原始 JSON')}</summary>
      <CopyButton locale={locale} text={text} />
      <pre
        tabIndex={0}
        className="max-h-96 overflow-auto whitespace-pre-wrap break-all border-2 border-ink bg-white p-3 font-mono text-xs"
      >
        {text}
      </pre>
    </details>
  );
}

export function Frame({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-ink-muted">{description}</p>
      </header>
      {children}
    </div>
  );
}

export function More({
  locale,
  count,
  total,
  onClick,
}: {
  locale: Locale;
  count: number;
  total: number;
  onClick: () => void;
}) {
  return count < total ? (
    <button type="button" className={button} onClick={onClick}>
      {t(locale, `Show more (${count} of ${total})`, `显示更多（${count} / ${total}）`)}
    </button>
  ) : null;
}
