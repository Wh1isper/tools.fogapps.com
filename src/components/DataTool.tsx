import { useState } from 'react';
import { interpolate } from '../i18n/locale';
import {
  DataError,
  compareData,
  parseData,
  previewData,
  serializeData,
  type DataDifference,
  type DataErrorCode,
  type DataFormat,
  type DataValue,
} from '../lib/data';
import type { ToolViewProps } from '../tools/views';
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

type DataErrorState = {
  side?: 'source' | 'target';
  code?: Exclude<DataErrorCode, 'externalParser'>;
  params?: Record<string, string | number>;
  detail: string;
} | null;

function toDataErrorState(error: unknown, side?: 'source' | 'target'): NonNullable<DataErrorState> {
  if (error instanceof DataError) {
    return {
      side,
      code: error.code === 'externalParser' ? undefined : error.code,
      params: error.params,
      detail: error.message,
    };
  }
  return {
    side,
    detail: error instanceof Error ? error.message : String(error),
  };
}

export default function DataTool({ messages }: ToolViewProps) {
  const m = messages.workbenches.data;
  const common = messages.workbenches.common;
  const [sourceFormat, setSourceFormat] = useState<DataFormat>('json');
  const [targetFormat, setTargetFormat] = useState<DataFormat>('yaml');
  const [source, setSource] = useState(sample);
  const [target, setTarget] = useState('');
  const [error, setError] = useState<DataErrorState>(null);
  const [differences, setDifferences] = useState<DataDifference[] | null>(null);
  const [compared, setCompared] = useState(false);
  const [visibleCount, setVisibleCount] = useState(20);

  const reset = () => {
    setError(null);
    setDifferences(null);
    setCompared(false);
    setVisibleCount(20);
  };

  const convert = (minify = false) => {
    reset();
    try {
      setTarget(serializeData(parseData(source, sourceFormat), targetFormat, minify));
    } catch (e) {
      setError(toDataErrorState(e));
    }
  };

  const compare = () => {
    reset();
    let left: DataValue;
    let right: DataValue;
    try {
      left = parseData(source, sourceFormat);
    } catch (e) {
      setError(toDataErrorState(e, 'source'));
      return;
    }
    try {
      right = parseData(target, targetFormat);
    } catch (e) {
      setError(toDataErrorState(e, 'target'));
      return;
    }
    try {
      setDifferences(compareData(left, right));
      setCompared(true);
    } catch (e) {
      setError(toDataErrorState(e));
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

  const diffKindLabel = (kind: DataDifference['kind']): string => {
    switch (kind) {
      case 'added':
        return m.diffKinds.added;
      case 'removed':
        return m.diffKinds.removed;
      case 'changed':
        return m.diffKinds.changed;
      case 'key-order':
        return m.diffKinds.keyOrder;
    }
  };

  const differenceRow = (d: DataDifference) => (
    <li key={`${d.kind}:${d.path}`} className="break-all border-t border-mist-panel py-2">
      <div className="font-bold">
        <span dir="ltr">{d.path}</span> — {diffKindLabel(d.kind)}
      </div>
      <div>
        {m.sourceLabel}:{' '}
        {'before' in d ? <span dir="ltr">{previewData(d.before)}</span> : m.missingValue}
      </div>
      <div>
        {m.destinationShort}:{' '}
        {'after' in d ? <span dir="ltr">{previewData(d.after)}</span> : m.missingValue}
      </div>
    </li>
  );

  return (
    <div className="space-y-5">
      <section className="neo-panel bg-white p-4 sm:p-5">
        <h1 className="text-2xl font-black tracking-tight">{m.title}</h1>
        <p className="mt-2 text-sm text-ink-muted">{m.subtitle}</p>
        <details className="mt-2 text-xs text-ink-muted">
          <summary className="cursor-pointer font-bold">{m.limitsSummary}</summary>
          {m.limitsBody}
        </details>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={`${button} bg-mint`} onClick={() => convert()}>
            {m.convertButton}
          </button>
          <button
            type="button"
            className={button}
            onClick={() => convert(true)}
            disabled={targetFormat !== 'json'}
          >
            {m.minifyButton}
          </button>
          <button type="button" className={button} onClick={compare}>
            {m.compareButton}
          </button>
          <button
            type="button"
            className={button}
            onClick={() => {
              setSource(target);
              setTarget(source);
              setSourceFormat(targetFormat);
              setTargetFormat(sourceFormat);
              reset();
            }}
          >
            {common.swap}
          </button>
          <button
            type="button"
            className={button}
            onClick={() => {
              setSource('');
              setTarget('');
              reset();
            }}
          >
            {common.clear}
          </button>
          <button
            type="button"
            className={button}
            onClick={() => {
              setSource(sample);
              setTarget('');
              setSourceFormat('json');
              setTargetFormat('yaml');
              reset();
            }}
          >
            {common.sample}
          </button>
        </div>
      </section>
      {error && (
        <div role="alert" className="neo-panel bg-rose-soft p-4 text-sm">
          <strong>{m.errorPrefix} </strong>
          {error.side && (
            <span className="font-bold">
              {error.side === 'source' ? m.sourceLabel : m.destinationShort}:{' '}
            </span>
          )}
          {error.code ? (
            <span className="break-words">
              {interpolate(m.errors[error.code], error.params ?? {})}
            </span>
          ) : (
            <span dir="ltr" className="break-words whitespace-pre-wrap font-mono text-xs sm:text-sm">
              {error.detail}
            </span>
          )}
        </div>
      )}
      <div className="grid min-w-0 gap-5 lg:grid-cols-2">
        <section className="neo-panel min-w-0 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="data-source" className="font-bold">
              {m.sourceLabel}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="data-source-format" className="sr-only">
                {m.sourceFormatLabel}
              </label>
              <PixelSelect
                id="data-source-format"
                value={sourceFormat}
                onValueChange={(next) => {
                  setSourceFormat(next);
                  reset();
                }}
                options={formatOptions}
                ariaLabel={m.sourceFormatLabel}
                className="h-8 min-w-[5.5rem] font-mono text-xs"
              />
              <CopyButton messages={common} text={source} />
            </div>
          </div>
          <textarea
            id="data-source"
            dir="ltr"
            spellCheck={false}
            className="min-h-80 w-full resize-y border-2 border-ink bg-mist p-3 font-mono text-sm leading-relaxed"
            value={source}
            onChange={(e) => changeSource(e.target.value)}
          />
        </section>
        <section className="neo-panel min-w-0 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="data-target" className="font-bold">
              {m.destinationLabel}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="data-target-format" className="sr-only">
                {m.destinationFormatLabel}
              </label>
              <PixelSelect
                id="data-target-format"
                value={targetFormat}
                onValueChange={(next) => {
                  setTargetFormat(next);
                  reset();
                }}
                options={formatOptions}
                ariaLabel={m.destinationFormatLabel}
                className="h-8 min-w-[5.5rem] font-mono text-xs"
              />
              <CopyButton messages={common} text={target} />
            </div>
          </div>
          <textarea
            id="data-target"
            dir="ltr"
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
              ? m.valuesMatch
              : meaningful === 1
                ? m.valueDiffOne
                : interpolate(m.valueDiffMany, { count: meaningful })}
          </h2>
          {visibleValues.length > 0 && (
            <ul className="mt-2 font-mono text-xs">{visibleValues.map(differenceRow)}</ul>
          )}
          {orderDifferences.length > 0 && (
            <div className="mt-4">
              <h3 className="font-bold">
                {interpolate(m.keyOrderDiffCount, { count: orderDifferences.length })}
              </h3>
              <ul className="mt-2 font-mono text-xs">{visibleOrders.map(differenceRow)}</ul>
            </div>
          )}
          {visibleCount < differences.length && (
            <button
              type="button"
              className={`${button} mt-3`}
              onClick={() => setVisibleCount((n) => n + 20)}
            >
              {interpolate(m.showMore, { remaining: differences.length - visibleCount })}
            </button>
          )}
        </section>
      )}
    </div>
  );
}
