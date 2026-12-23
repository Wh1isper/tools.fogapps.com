import { useMemo, useState } from 'react';
import { interpolate } from '../i18n/locale';
import type { RecordsWorkbenchMessages } from '../i18n/workbenches/ai/types';
import type { CommonMessages } from '../i18n/workbenches/core/types';
import { inspectMcp, matchingSchema, type McpCall } from '../lib/mcp';
import { object, pretty, str, type Obj, type RecordDiagnostic } from '../lib/records';
import { Detail, Diagnostics, Frame, More, RecordsInput, ValueBlock } from '../lib/records-view';
import type { ToolViewProps } from '../tools/views';
import { PixelSelect } from './PixelControls';

const sample = JSON.stringify(
  [
    {
      jsonrpc: '2.0',
      id: 1,
      result: {
        tools: [
          {
            name: 'weather',
            description: 'Get weather',
            inputSchema: {
              type: 'object',
              properties: { city: { type: 'string' } },
              required: ['city'],
            },
          },
        ],
      },
    },
    { jsonrpc: '2.0', id: 2, result: { content: [{ type: 'text', text: 'Sunny' }] } },
    {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: { name: 'weather', arguments: { city: 'Paris' } },
    },
  ],
  null,
  2,
);

type Row =
  | { type: 'tool'; value: Obj; title: string; kind: string }
  | { type: 'call'; value: McpCall; title: string; kind: string };

function McpDetail({
  row,
  tools,
  records,
  common,
}: {
  row: Row;
  tools: Obj[];
  records: RecordsWorkbenchMessages;
  common: CommonMessages;
}) {
  const mm = records.mcp;
  if (row.type === 'tool')
    return (
      <div className="min-w-0 space-y-4">
        <h2 dir="ltr" className="font-bold">
          {row.title}
        </h2>
        <ValueBlock title={mm.descriptionLabel} value={row.value.description} />
        <ValueBlock title={mm.inputSchemaLabel} value={row.value.inputSchema} />
        <Detail records={records} common={common} value={row.value} />
      </div>
    );
  const call = row.value;
  const schema = matchingSchema(call, tools);
  const argumentsValue = object(call.request?.params)?.arguments;
  const response = call.response;
  return (
    <div className="min-w-0 space-y-4">
      <h2 dir="ltr" className="font-bold">
        {row.title}
      </h2>
      <p className="text-sm">
        ID: {call.id === undefined ? mm.idMissing : <span dir="ltr">{pretty(call.id)}</span>}
      </p>
      <ValueBlock title={mm.argumentsLabel} value={argumentsValue} />
      <ValueBlock title={mm.inputSchemaLabel} value={schema} />
      {call.request && schema === undefined && (
        <p className="text-sm text-ink-muted">{mm.noSchemaMatch}</p>
      )}
      <ValueBlock
        title={mm.rpcErrorLabel}
        value={response && 'error' in response ? response.error : undefined}
      />
      <ValueBlock
        title={call.status === 'tool-error' ? mm.toolErrorResultLabel : mm.resultLabel}
        value={response && 'result' in response ? response.result : undefined}
      />
      <Detail records={records} common={common} value={call} />
    </div>
  );
}

export default function McpTool({ messages }: ToolViewProps) {
  const records = messages.workbenches.records;
  const mm = records.mcp;
  const common = messages.workbenches.common;
  const [values, setValues] = useState<unknown[]>([]);
  const [errors, setErrors] = useState<RecordDiagnostic[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<Row | undefined>();
  const [limit, setLimit] = useState(200);

  const data = useMemo(() => inspectMcp(values), [values]);
  const rows = useMemo(() => {
    const all: Row[] = [
      ...data.tools.map((tool) => ({
        type: 'tool' as const,
        title: String(tool.name ?? mm.unnamedTool),
        kind: 'tool',
        value: tool,
      })),
      ...data.calls.map((call) => ({
        type: 'call' as const,
        title: str(object(call.request?.params)?.name) ?? mm.unknownTool,
        kind: call.status,
        value: call,
      })),
    ];
    return all.filter(
      (row) =>
        (filter === 'all' ||
          (filter === 'error'
            ? row.kind === 'rpc-error' || row.kind === 'tool-error'
            : row.kind === filter)) &&
        (!query || pretty(row.value).toLowerCase().includes(query.toLowerCase())),
    );
  }, [data, filter, mm.unknownTool, mm.unnamedTool, query]);

  const visible = rows.slice(0, limit);
  const active = visible.find((row) => row.value === selected?.value) ?? visible[0];

  const status = (s: string) => {
    switch (s) {
      case 'tool':
        return mm.statuses.tool;
      case 'pending':
        return mm.statuses.pending;
      case 'orphan':
        return mm.statuses.orphan;
      case 'ambiguous':
        return mm.statuses.ambiguous;
      case 'rpc-error':
        return mm.statuses.rpcError;
      case 'tool-error':
        return mm.statuses.toolError;
      case 'result':
        return mm.statuses.result;
      default:
        return s;
    }
  };

  return (
    <Frame title={mm.title} description={mm.description}>
      <RecordsInput
        records={records}
        common={common}
        sample={sample}
        onLoad={(v, d) => {
          setValues(v);
          setErrors(d);
          setSelected(undefined);
          setLimit(200);
          setQuery('');
          setFilter('all');
        }}
      />
      <Diagnostics records={records} items={[...errors, ...data.diagnosticItems]} />
      {(data.tools.length > 0 || data.calls.length > 0) && (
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
              <label htmlFor="mcp-status-filter">{records.filterLabel}</label>
              <PixelSelect
                id="mcp-status-filter"
                value={filter}
                onValueChange={(next) => {
                  setFilter(next);
                  setLimit(200);
                }}
                options={[
                  { value: 'all', label: records.allOption },
                  { value: 'tool', label: status('tool') },
                  { value: 'error', label: records.errorsOption },
                  ...['pending', 'orphan', 'ambiguous', 'rpc-error', 'tool-error', 'result'].map(
                    (s) => ({ value: s, label: status(s) }),
                  ),
                ]}
                className="h-10 min-w-[8rem] font-normal"
              />
            </div>
          </div>
          <p className="text-sm text-ink-muted">
            {interpolate(mm.countSummary, {
              tools: data.tools.length,
              calls: data.calls.length,
              shown: rows.length,
            })}
          </p>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="max-h-[36rem] space-y-2 overflow-auto">
              {visible.map((row, index) => (
                <button
                  key={index}
                  type="button"
                  aria-pressed={active === row}
                  onClick={() => setSelected(row)}
                  className={`block w-full cursor-pointer break-words border-2 border-ink p-3 text-start text-sm hover:bg-mint-soft ${active === row ? 'bg-mint-soft' : 'bg-white'}`}
                >
                  <strong dir="ltr" className="break-all">
                    {row.title}
                  </strong>
                  <span className="block text-ink-muted">
                    {status(row.kind)}
                    {row.type === 'call' &&
                      ` · ID: ${row.value.id === undefined ? mm.idMissing : pretty(row.value.id)}`}
                  </span>
                </button>
              ))}
              <More
                records={records}
                count={Math.min(limit, rows.length)}
                total={rows.length}
                onClick={() => setLimit(limit + 200)}
              />
            </div>
            {active && (
              <McpDetail row={active} tools={data.tools} records={records} common={common} />
            )}
          </div>
        </section>
      )}
    </Frame>
  );
}
