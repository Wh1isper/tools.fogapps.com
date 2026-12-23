import { useRef, useState, type ReactNode } from 'react';
import { CopyButton } from '../components/CopyButton';
import { interpolate } from '../i18n/locale';
import type { RecordsWorkbenchMessages } from '../i18n/workbenches/ai/types';
import type { CommonMessages } from '../i18n/workbenches/core/types';
import { parseRecords, pretty, type RecordDiagnostic } from './records';

export const button = 'neo-btn-sm bg-white px-3 py-2 text-sm font-bold hover:bg-mint-soft';

export function formatRecordDiagnostic(
  item: RecordDiagnostic,
  records: RecordsWorkbenchMessages,
): string {
  const templates = records.diagnostics;
  switch (item.code) {
    case 'invalidJsonLine':
      return interpolate(templates.invalidJsonLine, { line: item.line });
    case 'duplicateToolId':
      return interpolate(templates.duplicateToolId, { id: item.id });
    case 'unmatchedToolId':
      return interpolate(templates.unmatchedToolId, { id: item.id });
    case 'duplicateId':
      return interpolate(templates.duplicateId, { id: item.id });
    case 'noSupportedTrace':
      return templates.noSupportedTrace;
    case 'missingCallId':
      return templates.missingCallId;
    case 'missingResponseId':
      return templates.missingResponseId;
    case 'noSupportedMcp':
      return templates.noSupportedMcp;
  }
}

export function RecordsInput({
  records,
  common,
  sample,
  onLoad,
}: {
  records: RecordsWorkbenchMessages;
  common: CommonMessages;
  sample: string;
  onLoad: (values: unknown[], diagnostics: RecordDiagnostic[]) => void;
}) {
  const [text, setText] = useState('');
  const [hasFileError, setHasFileError] = useState(false);
  const revision = useRef(0);

  const load = (value: string) => {
    revision.current++;
    setHasFileError(false);
    const parsed = parseRecords(value);
    onLoad(parsed.values, parsed.diagnosticItems);
  };

  return (
    <section className="neo-panel space-y-4 bg-mist-panel p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <strong>{records.importTitle}</strong>
        <span className="text-sm text-ink-muted">{records.importFormatNote}</span>
      </div>
      <label className="block text-sm font-bold" htmlFor="records-input">
        {records.pasteLabel}
      </label>
      <textarea
        id="records-input"
        dir="ltr"
        className="neo-input block min-h-36 w-full resize-y p-3 font-mono text-xs"
        value={text}
        onChange={(e) => {
          revision.current++;
          setText(e.target.value);
          setHasFileError(false);
          onLoad([], []);
        }}
        spellCheck={false}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button className={`${button} bg-mint`} type="button" onClick={() => load(text)}>
          {records.inspectButton}
        </button>
        <label className={`${button} cursor-pointer`}>
          {records.openFileButton}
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
                if (revision.current === id) setHasFileError(true);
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
          {common.loadSample}
        </button>
        <button
          className={button}
          type="button"
          onClick={() => {
            setText('');
            load('');
          }}
        >
          {common.clear}
        </button>
        <CopyButton messages={common} text={text} />
      </div>
      {hasFileError && (
        <p role="alert" className="text-red-700">
          {records.fileError}
        </p>
      )}
    </section>
  );
}

export function Diagnostics({
  records,
  items,
}: {
  records: RecordsWorkbenchMessages;
  items: RecordDiagnostic[];
}) {
  if (!items.length) return null;
  return (
    <div role="status" className="neo-panel bg-tangerine-soft p-4 text-sm">
      <strong>{records.diagnosticsTitle}</strong>
      <ul className="mt-2 list-inside list-disc break-words">
        {items.slice(0, 50).map((item, i) => (
          <li key={i}>{formatRecordDiagnostic(item, records)}</li>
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
        dir="ltr"
        tabIndex={0}
        className="max-h-60 overflow-auto whitespace-pre-wrap break-all border-2 border-ink bg-white p-3 font-mono text-xs"
      >
        {typeof value === 'string' ? value : pretty(value)}
      </pre>
    </section>
  );
}

export function Detail({
  records,
  common,
  value,
}: {
  records: RecordsWorkbenchMessages;
  common: CommonMessages;
  value: unknown;
}) {
  const text = pretty(value);
  return (
    <details className="min-w-0 space-y-2">
      <summary className="cursor-pointer font-bold">{records.rawJsonSummary}</summary>
      <CopyButton messages={common} text={text} />
      <pre
        dir="ltr"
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
  records,
  count,
  total,
  onClick,
}: {
  records: RecordsWorkbenchMessages;
  count: number;
  total: number;
  onClick: () => void;
}) {
  return count < total ? (
    <button type="button" className={button} onClick={onClick}>
      {interpolate(records.showMore, { count, total })}
    </button>
  ) : null;
}
