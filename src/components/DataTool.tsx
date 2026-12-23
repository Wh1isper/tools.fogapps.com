import { useState } from 'react';
import type { Locale } from '../i18n/locale';
import {
  compareData,
  parseData,
  previewData,
  serializeData,
  type DataFormat,
  type DataDifference,
} from '../lib/data';
import { CopyButton } from './CopyButton';
import { PixelSelect, type SelectOption } from './PixelControls';

const sample =
  '{\n  "name": "Fog Apps",\n  "enabled": true,\n  "ports": [3000, 8080],\n  "server": { "host": "localhost" }\n}';
const button = 'neo-btn-sm px-3 py-2 text-xs font-bold hover:bg-mint-soft disabled:opacity-50';
const formatOptions: readonly SelectOption<DataFormat>[] = [
  { value: 'json', label: 'JSON' },
  { value: 'yaml', label: 'YAML' },
  { value: 'toml', label: 'TOML' },
];

export default function DataTool({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const [sourceFormat, setSourceFormat] = useState<DataFormat>('json');
  const [targetFormat, setTargetFormat] = useState<DataFormat>('yaml');
  const [source, setSource] = useState(sample);
  const [target, setTarget] = useState('');
  const [error, setError] = useState('');
  const [differences, setDifferences] = useState<DataDifference[] | null>(null);
  const [compared, setCompared] = useState(false);
  const [visibleCount, setVisibleCount] = useState(20);
  const reset = () => {
    setError('');
    setDifferences(null);
    setCompared(false);
    setVisibleCount(20);
  };
  const convert = (minify = false) => {
    reset();
    try {
      setTarget(serializeData(parseData(source, sourceFormat), targetFormat, minify));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  const compare = () => {
    reset();
    try {
      let left, right;
      try {
        left = parseData(source, sourceFormat);
      } catch (e) {
        throw new Error(`${zh ? '来源' : 'Source'}: ${e instanceof Error ? e.message : String(e)}`);
      }
      try {
        right = parseData(target, targetFormat);
      } catch (e) {
        throw new Error(
          `${zh ? '目标' : 'Destination'}: ${e instanceof Error ? e.message : String(e)}`,
        );
      }
      setDifferences(compareData(left, right));
      setCompared(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  const changeSource = (value: string) => {
    setSource(value);
    reset();
  };
  const changeTarget = (value: string) => {
    setTarget(value);
    reset();
  };
  const valueDifferences = differences?.filter((d) => d.kind !== 'key-order') ?? [];
  const orderDifferences = differences?.filter((d) => d.kind === 'key-order') ?? [];
  const meaningful = valueDifferences.length;
  const visibleValues = valueDifferences.slice(0, visibleCount);
  const visibleOrders = orderDifferences.slice(0, Math.max(0, visibleCount - visibleValues.length));
  const differenceRow = (d: DataDifference) => (
    <li key={`${d.kind}:${d.path}`} className="break-all border-t border-mist-panel py-2">
      <div className="font-bold">
        {d.path} —{' '}
        {zh
          ? (
              {
                added: '目标新增',
                removed: '目标缺少',
                changed: '值不同',
                'key-order': '键顺序不同',
              } as const
            )[d.kind]
          : (
              {
                added: 'added',
                removed: 'removed',
                changed: 'changed',
                'key-order': 'key order',
              } as const
            )[d.kind]}
      </div>
      <div>
        {zh ? '来源' : 'Source'}:{' '}
        {'before' in d ? previewData(d.before) : zh ? '（不存在）' : '(missing)'}
      </div>
      <div>
        {zh ? '目标' : 'Destination'}:{' '}
        {'after' in d ? previewData(d.after) : zh ? '（不存在）' : '(missing)'}
      </div>
    </li>
  );
  return (
    <div className="space-y-5">
      <section className="neo-panel bg-white p-4 sm:p-5">
        <h1 className="text-2xl font-black tracking-tight">
          {zh ? 'JSON、YAML、TOML 转换与对比' : 'Convert & compare JSON, YAML and TOML'}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {zh
            ? '转换会替换目标内容；比较时按数组下标逐项检查。'
            : 'Conversion replaces the destination. Comparison checks arrays by index.'}
        </p>
        <details className="mt-2 text-xs text-ink-muted">
          <summary className="cursor-pointer font-bold">
            {zh
              ? '转换限制：注释、类型和数字精度'
              : 'Conversion limits: comments, types and precision'}
          </summary>
          {zh
            ? '仅保留数据值，不保留注释、格式或 YAML 锚点。TOML 不支持 null 或非对象根节点；特殊类型和不安全整数会被拒绝。小数使用 JavaScript 浮点数，可能舍入；TOML 的整数与浮点数类型区别可能丢失。'
            : 'Values only: comments, formatting and YAML anchors are not preserved. TOML cannot represent null or non-object roots; special types and unsafe integers are rejected. Decimals use JavaScript floating point and may round; TOML integer/float distinctions may be lost.'}
        </details>
        <div className="mt-4 flex flex-wrap gap-2">
          <button className={`${button} bg-mint`} onClick={() => convert()}>
            {zh ? '转换 / 格式化 →' : 'Convert / format →'}
          </button>
          <button
            className={button}
            onClick={() => convert(true)}
            disabled={targetFormat !== 'json'}
          >
            {zh ? '压缩 JSON →' : 'Minify JSON →'}
          </button>
          <button className={button} onClick={compare}>
            {zh ? '比较两侧' : 'Compare sides'}
          </button>
          <button
            className={button}
            onClick={() => {
              setSource(target);
              setTarget(source);
              setSourceFormat(targetFormat);
              setTargetFormat(sourceFormat);
              reset();
            }}
          >
            {zh ? '交换' : 'Swap'}
          </button>
          <button
            className={button}
            onClick={() => {
              setSource('');
              setTarget('');
              reset();
            }}
          >
            {zh ? '清空' : 'Clear'}
          </button>
          <button
            className={button}
            onClick={() => {
              setSource(sample);
              setTarget('');
              setSourceFormat('json');
              setTargetFormat('yaml');
              reset();
            }}
          >
            {zh ? '示例' : 'Sample'}
          </button>
        </div>
      </section>
      {error && (
        <div role="alert" className="neo-panel bg-rose-soft p-4 text-sm">
          <strong>{zh ? '无法处理：' : 'Could not process: '}</strong>
          <span className="break-words whitespace-pre-wrap">{error}</span>
        </div>
      )}
      <div className="grid min-w-0 gap-5 lg:grid-cols-2">
        <section className="neo-panel min-w-0 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="data-source" className="font-bold">
              {zh ? '来源' : 'Source'}
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="data-source-format" className="sr-only">
                {zh ? '来源格式' : 'Source format'}
              </label>
              <PixelSelect
                id="data-source-format"
                value={sourceFormat}
                onValueChange={(next) => {
                  setSourceFormat(next);
                  reset();
                }}
                options={formatOptions}
                ariaLabel={zh ? '来源格式' : 'Source format'}
                className="h-8 min-w-[5.5rem] font-mono text-xs"
              />
              <CopyButton locale={locale} text={source} />
            </div>
          </div>
          <textarea
            id="data-source"
            spellCheck={false}
            className="min-h-80 w-full resize-y border-2 border-ink bg-mist p-3 font-mono text-sm leading-relaxed"
            value={source}
            onChange={(e) => changeSource(e.target.value)}
          />
        </section>
        <section className="neo-panel min-w-0 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="data-target" className="font-bold">
              {zh ? '目标（可编辑）' : 'Destination (editable)'}
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="data-target-format" className="sr-only">
                {zh ? '目标格式' : 'Destination format'}
              </label>
              <PixelSelect
                id="data-target-format"
                value={targetFormat}
                onValueChange={(next) => {
                  setTargetFormat(next);
                  reset();
                }}
                options={formatOptions}
                ariaLabel={zh ? '目标格式' : 'Destination format'}
                className="h-8 min-w-[5.5rem] font-mono text-xs"
              />
              <CopyButton locale={locale} text={target} />
            </div>
          </div>
          <textarea
            id="data-target"
            spellCheck={false}
            className="min-h-80 w-full resize-y border-2 border-ink bg-mist p-3 font-mono text-sm leading-relaxed"
            value={target}
            onChange={(e) => changeTarget(e.target.value)}
          />
        </section>
      </div>
      {compared && differences && (
        <section aria-live="polite" className="neo-panel bg-white p-4">
          <h2 className="font-bold">
            {meaningful === 0
              ? zh
                ? '数据值相同'
                : 'Values match'
              : zh
                ? `${meaningful} 处值差异`
                : `${meaningful} value difference${meaningful === 1 ? '' : 's'}`}
          </h2>
          {visibleValues.length > 0 && (
            <ul className="mt-2 font-mono text-xs">{visibleValues.map(differenceRow)}</ul>
          )}
          {orderDifferences.length > 0 && (
            <div className="mt-4">
              <h3 className="font-bold">
                {zh
                  ? `键顺序不同：${orderDifferences.length} 处`
                  : `Mapping key order differs: ${orderDifferences.length}`}
              </h3>
              <ul className="mt-2 font-mono text-xs">{visibleOrders.map(differenceRow)}</ul>
            </div>
          )}
          {visibleCount < differences.length && (
            <button className={`${button} mt-3`} onClick={() => setVisibleCount((n) => n + 20)}>
              {zh
                ? `显示更多（剩余 ${differences.length - visibleCount}）`
                : `Show more (${differences.length - visibleCount} remaining)`}
            </button>
          )}
        </section>
      )}
    </div>
  );
}
