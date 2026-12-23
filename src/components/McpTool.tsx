import { useMemo, useState } from 'react';
import type { Locale } from '../i18n/locale';
import { callName, inspectMcp, matchingSchema, type McpCall } from '../lib/mcp';
import { object, pretty, type Obj } from '../lib/records';
import { Detail, Diagnostics, Frame, More, RecordsInput, ValueBlock, t } from '../lib/records-view';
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

function McpDetail({ row, tools, locale }: { row: Row; tools: Obj[]; locale: Locale }) {
  if (row.type === 'tool')
    return (
      <div className="min-w-0 space-y-4">
        <h2 className="font-bold">{row.title}</h2>
        <ValueBlock title={t(locale, 'Description', '描述')} value={row.value.description} />
        <ValueBlock
          title={t(locale, 'Input schema', '输入 Schema')}
          value={row.value.inputSchema}
        />
        <Detail locale={locale} value={row.value} />
      </div>
    );
  const call = row.value;
  const schema = matchingSchema(call, tools);
  const argumentsValue = object(call.request?.params)?.arguments;
  const response = call.response;
  return (
    <div className="min-w-0 space-y-4">
      <h2 className="font-bold">{row.title}</h2>
      <p className="text-sm">
        ID: {call.id === undefined ? t(locale, 'missing', '缺失') : pretty(call.id)}
      </p>
      <ValueBlock title={t(locale, 'Arguments', '参数')} value={argumentsValue} />
      <ValueBlock title={t(locale, 'Input schema', '输入 Schema')} value={schema} />
      {call.request && schema === undefined && (
        <p className="text-sm text-ink-muted">
          {t(
            locale,
            'No uniquely matching tool schema was imported.',
            '未导入唯一匹配的工具 Schema。',
          )}
        </p>
      )}
      <ValueBlock
        title={t(locale, 'RPC error', 'RPC 错误')}
        value={response && 'error' in response ? response.error : undefined}
      />
      <ValueBlock
        title={
          call.status === 'tool-error'
            ? t(locale, 'Tool error result', '工具错误结果')
            : t(locale, 'Result', '结果')
        }
        value={response && 'result' in response ? response.result : undefined}
      />
      <Detail locale={locale} value={call} />
    </div>
  );
}

export default function McpTool({ locale }: { locale: Locale }) {
  const [values, setValues] = useState<unknown[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<Row | undefined>();
  const [limit, setLimit] = useState(200);
  const data = useMemo(() => inspectMcp(values), [values]);
  const rows = useMemo(() => {
    const all: Row[] = [
      ...data.tools.map((tool) => ({
        type: 'tool' as const,
        title: String(tool.name ?? '(unnamed)'),
        kind: 'tool',
        value: tool,
      })),
      ...data.calls.map((call) => ({
        type: 'call' as const,
        title: callName(call),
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
  }, [data, filter, query]);
  const visible = rows.slice(0, limit);
  const active = visible.find((row) => row.value === selected?.value) ?? visible[0];
  const status = (s: string) =>
    (
      ({
        tool: t(locale, 'Tool definition', '工具定义'),
        pending: t(locale, 'Awaiting response', '等待响应'),
        orphan: t(locale, 'Unmatched response', '未匹配响应'),
        ambiguous: t(locale, 'Duplicate ID', 'ID 重复'),
        'rpc-error': t(locale, 'RPC error', 'RPC 错误'),
        'tool-error': t(locale, 'Tool error (isError)', '工具错误 (isError)'),
        result: t(locale, 'Result', '结果'),
      }) as Record<string, string>
    )[s] ?? s;
  return (
    <Frame
      title={t(locale, 'MCP inspector', 'MCP 检查器')}
      description={t(
        locale,
        'Inspect imported tool definitions and recorded calls locally.',
        '在本地查看导入的工具定义与调用记录。',
      )}
    >
      <RecordsInput
        locale={locale}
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
      <Diagnostics locale={locale} items={[...errors, ...data.diagnostics]} />
      {(data.tools.length > 0 || data.calls.length > 0) && (
        <section className="neo-panel space-y-4 bg-mist-panel p-4 sm:p-5">
          <div className="flex flex-wrap gap-3">
            <label className="text-sm font-bold">
              {t(locale, 'Search', '搜索')}{' '}
              <input
                className="neo-input p-2 font-normal"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(200);
                }}
              />
            </label>
            <div className="inline-flex items-center gap-2 text-sm font-bold">
              <label htmlFor="mcp-status-filter">{t(locale, 'Filter', '筛选')}</label>
              <PixelSelect
                id="mcp-status-filter"
                value={filter}
                onValueChange={(next) => {
                  setFilter(next);
                  setLimit(200);
                }}
                options={[
                  { value: 'all', label: t(locale, 'All', '全部') },
                  { value: 'tool', label: status('tool') },
                  { value: 'error', label: t(locale, 'Errors', '错误') },
                  ...['pending', 'orphan', 'ambiguous', 'rpc-error', 'tool-error', 'result'].map(
                    (s) => ({ value: s, label: status(s) }),
                  ),
                ]}
                className="h-10 min-w-[8rem] font-normal"
              />
            </div>
          </div>
          <p className="text-sm text-ink-muted">
            {data.tools.length} {t(locale, 'tools', '个工具')} · {data.calls.length}{' '}
            {t(locale, 'call records', '条调用记录')} · {rows.length}{' '}
            {t(locale, 'shown in filter', '条符合筛选')}
          </p>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="max-h-[36rem] space-y-2 overflow-auto">
              {visible.map((row, index) => (
                <button
                  key={index}
                  type="button"
                  aria-pressed={active === row}
                  onClick={() => setSelected(row)}
                  className={`block w-full cursor-pointer break-words border-2 border-ink p-3 text-left text-sm hover:bg-mint-soft ${active === row ? 'bg-mint-soft' : 'bg-white'}`}
                >
                  <strong className="break-all">{row.title}</strong>
                  <span className="block text-ink-muted">
                    {status(row.kind)}
                    {row.type === 'call' &&
                      ` · ID: ${row.value.id === undefined ? t(locale, 'missing', '缺失') : pretty(row.value.id)}`}
                  </span>
                </button>
              ))}
              <More
                locale={locale}
                count={Math.min(limit, rows.length)}
                total={rows.length}
                onClick={() => setLimit(limit + 200)}
              />
            </div>
            {active && <McpDetail row={active} tools={data.tools} locale={locale} />}
          </div>
        </section>
      )}
    </Frame>
  );
}
