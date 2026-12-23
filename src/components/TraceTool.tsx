import { useMemo, useState } from 'react';
import { interpolate } from '../i18n/locale';
import type { RecordsWorkbenchMessages } from '../i18n/workbenches/ai/types';
import type { CommonMessages } from '../i18n/workbenches/core/types';
import { object, pretty, type RecordDiagnostic } from '../lib/records';
import { Detail, Diagnostics, Frame, More, RecordsInput, ValueBlock } from '../lib/records-view';
import { inspectTrace, tracePreview, type TraceEntry } from '../lib/trace';
import type { ToolViewProps } from '../tools/views';
import { PixelCheckbox, PixelSelect } from './PixelControls';

const sample = JSON.stringify(
  {
    messages: [
      { role: 'user', content: 'Weather?' },
      {
        role: 'assistant',
        tool_calls: [
          {
            id: 'call_1',
            type: 'function',
            function: { name: 'weather', arguments: '{"city":"Paris"}' },
          },
        ],
      },
      { role: 'tool', tool_call_id: 'call_1', content: 'Sunny' },
    ],
    spans: [
      {
        span_id: '1',
        name: 'agent',
        start_time: '2025-01-01T00:00:00Z',
        end_time: '2025-01-01T00:00:01Z',
      },
      { span_id: '2', parent_span_id: '1', name: 'model', duration_ms: 250 },
    ],
  },
  null,
  2,
);

function TraceDetail({
  entry,
  entries,
  records,
  common,
}: {
  entry: TraceEntry;
  entries: TraceEntry[];
  records: RecordsWorkbenchMessages;
  common: CommonMessages;
}) {
  const matched = entry.match === undefined ? undefined : entries[entry.match];
  const call =
    entry.kind === 'tool call' ? entry : matched?.kind === 'tool call' ? matched : undefined;
  const result =
    entry.kind === 'tool result' ? entry : matched?.kind === 'tool result' ? matched : undefined;
  const args = call ? (object(call.raw.function)?.arguments ?? call.raw.input) : undefined;
  const tm = records.trace;
  return (
    <div className="min-w-0 space-y-4">
      <h2 className="font-bold">
        {tm.selectedRecord}: <span dir="ltr">{entry.name}</span>
      </h2>
      {call && (
        <p className="text-sm">
          {tm.toolCallLabel}: <strong dir="ltr">{call.name}</strong>
        </p>
      )}
      <ValueBlock title={tm.argumentsLabel} value={args} />
      <ValueBlock title={tm.toolResultLabel} value={result?.raw.content} />
      {!call && !result && (
        <ValueBlock title={tm.contentLabel} value={entry.raw.content ?? entry.usage} />
      )}
      <Detail
        records={records}
        common={common}
        value={matched ? { selected: entry.raw, matched: matched.raw } : entry.raw}
      />
    </div>
  );
}

export default function TraceTool({ messages }: ToolViewProps) {
  const records = messages.workbenches.records;
  const tm = records.trace;
  const common = messages.workbenches.common;
  const [values, setValues] = useState<unknown[]>([]);
  const [parseErrors, setErrors] = useState<RecordDiagnostic[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<number | null>(null);
  const [limit, setLimit] = useState(200);
  const [tree, setTree] = useState(false);

  const data = useMemo(() => inspectTrace(values), [values]);
  const filtered = useMemo(
    () =>
      data.entries
        .map((entry, index) => ({ entry, index }))
        .filter(
          ({ entry }) =>
            (statusFilter === 'all' || entry.status === statusFilter) &&
            (filter === 'all' ||
              (filter === 'error'
                ? /error|fail/i.test(entry.status ?? '')
                : entry.kind === filter)) &&
            (!query ||
              pretty(entry.raw).toLowerCase().includes(query.toLowerCase()) ||
              entry.name.toLowerCase().includes(query.toLowerCase())),
        ),
    [data, filter, query, statusFilter],
  );
  const visible = filtered.slice(0, limit);
  const active = visible.find((row) => row.index === selected) ?? visible[0];
  const ids = useMemo(() => {
    const map = new Map<string, number>();
    data.entries.forEach((entry, index) => {
      if (entry.id && !map.has(entry.id)) map.set(entry.id, index);
    });
    return map;
  }, [data]);

  function depth(index: number) {
    let n = 0;
    let current = data.entries[index];
    const seen = new Set<number>([index]);
    while (current.parent && n < 8) {
      const parent = ids.get(current.parent);
      if (parent === undefined || seen.has(parent)) break;
      seen.add(parent);
      current = data.entries[parent];
      n++;
    }
    return n;
  }

  const kindLabel = (kind: string) => {
    switch (kind) {
      case 'message':
        return tm.kinds.message;
      case 'tool call':
        return tm.kinds.toolCall;
      case 'tool result':
        return tm.kinds.toolResult;
      case 'usage':
        return tm.kinds.usage;
      case 'span':
        return tm.kinds.span;
      default:
        return kind;
    }
  };

  return (
    <Frame title={tm.title} description={tm.description}>
      <RecordsInput
        records={records}
        common={common}
        sample={sample}
        onLoad={(v, d) => {
          setValues(v);
          setErrors(d);
          setSelected(null);
          setLimit(200);
          setQuery('');
          setFilter('all');
          setStatusFilter('all');
          setTree(false);
        }}
      />
      <Diagnostics records={records} items={[...parseErrors, ...data.diagnosticItems]} />
      {data.entries.length > 0 && (
        <section className="neo-panel space-y-4 bg-mist-panel p-4 sm:p-5">
          <div className="flex flex-wrap gap-3">
            <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-bold">
              <span>{records.searchLabel}</span>
              <input
                className="neo-input w-full min-w-0 p-2 font-normal sm:w-auto"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(200);
                }}
              />
            </label>
            <div className="inline-flex items-center gap-2 text-sm font-bold">
              <label htmlFor="trace-kind-filter">{records.filterLabel}</label>
              <PixelSelect
                id="trace-kind-filter"
                value={filter}
                onValueChange={(next) => {
                  setFilter(next);
                  setLimit(200);
                }}
                options={[
                  { value: 'all', label: records.allOption },
                  { value: 'error', label: records.errorsOption },
                  ...['message', 'tool call', 'tool result', 'usage', 'span'].map((kind) => ({
                    value: kind,
                    label: kindLabel(kind),
                  })),
                ]}
                className="h-10 min-w-[7.5rem] font-normal"
              />
            </div>
            <div className="inline-flex items-center gap-2 text-sm font-bold">
              <label htmlFor="trace-status-filter">{records.statusLabel}</label>
              <PixelSelect
                id="trace-status-filter"
                value={statusFilter}
                onValueChange={(next) => {
                  setStatusFilter(next);
                  setLimit(200);
                }}
                options={[
                  { value: 'all', label: records.allOption },
                  ...[
                    ...new Set(data.entries.map((e) => e.status).filter((s): s is string => !!s)),
                  ].map((s) => ({ value: s, label: s })),
                ]}
                className="h-10 min-w-[6.5rem] font-normal"
              />
            </div>
            <PixelCheckbox checked={tree} onChange={setTree} className="text-sm">
              {tm.indentTree}
            </PixelCheckbox>
          </div>
          <p className="text-sm text-ink-muted">
            {interpolate(tm.countSummary, {
              shown: filtered.length,
              total: data.entries.length,
            })}
          </p>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="max-h-[36rem] space-y-2 overflow-auto">
              {visible.map(({ entry, index }) => (
                <button
                  key={index}
                  type="button"
                  aria-pressed={active?.index === index}
                  onClick={() => setSelected(index)}
                  style={{ paddingInlineStart: tree ? `${12 + depth(index) * 16}px` : undefined }}
                  className={`block w-full cursor-pointer break-words border-2 border-ink p-3 text-start text-sm hover:bg-mint-soft ${active?.index === index ? 'bg-mint-soft' : 'bg-white'}`}
                >
                  <strong dir="ltr" className="break-all">
                    {entry.name}
                  </strong>
                  <span className="text-ink-muted">
                    {' '}
                    · {kindLabel(entry.kind)}
                    {entry.status ? ` · ${entry.status}` : ''}
                    {typeof entry.raw.start_time === 'string'
                      ? ` · ${entry.raw.start_time}`
                      : typeof entry.raw.timestamp === 'string'
                        ? ` · ${entry.raw.timestamp}`
                        : ''}
                    {entry.duration !== undefined ? ` · ${entry.duration} ms` : ''}
                    {entry.match !== undefined
                      ? ` · ${interpolate(tm.pairedWith, { index: entry.match + 1 })}`
                      : ''}{' '}
                    · #{index + 1}
                  </span>
                  {tracePreview(entry) && (
                    <span dir="auto" className="mt-1 block break-all">
                      {tracePreview(entry)}
                    </span>
                  )}
                </button>
              ))}
              <More
                records={records}
                count={Math.min(limit, filtered.length)}
                total={filtered.length}
                onClick={() => setLimit(limit + 200)}
              />
            </div>
            {active && (
              <TraceDetail
                entry={active.entry}
                entries={data.entries}
                records={records}
                common={common}
              />
            )}
          </div>
        </section>
      )}
    </Frame>
  );
}
