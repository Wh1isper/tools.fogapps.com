import { useMemo, useRef, useState } from 'react';
import { generateIds, inspectId } from '../lib/ids';
import type { IdKind } from '../lib/ids';
import type { ToolViewProps } from '../tools/views';
import { CopyButton } from './CopyButton';
import { PixelSelect } from './PixelControls';

const inputClass = 'neo-input w-full rounded-sm px-3 py-2 font-mono text-sm';
const buttonClass = 'neo-btn-sm bg-white px-3 py-2 text-sm font-bold';
const kindNames: Record<IdKind, string> = {
  uuid4: 'UUID v4',
  uuid7: 'UUID v7',
  ulid: 'ULID',
  nanoid: 'NanoID',
};

export default function IdsTool({ messages }: ToolViewProps) {
  const m = messages.workbenches.ids;
  const common = messages.workbenches.common;
  const [kind, setKind] = useState<IdKind>('uuid4');
  const [count, setCount] = useState('10');
  const [batch, setBatch] = useState('');
  const [batchKind, setBatchKind] = useState<IdKind | null>(null);
  const inspectRef = useRef<HTMLTextAreaElement>(null);
  const [hasError, setHasError] = useState(false);
  const [input, setInput] = useState('');

  const inspections = useMemo(
    () =>
      input
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 100)
        .map((value) => ({ value, ...inspectId(value) })),
    [input],
  );

  function generate() {
    try {
      if (!/^\d+$/.test(count)) throw new Error('count');
      setBatch(generateIds(kind, Number(count)).join('\n'));
      setBatchKind(kind);
      setHasError(false);
    } catch {
      setHasError(true);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{m.title}</h1>
        <p className="mt-2 text-sm text-ink-muted">{m.subtitle}</p>
      </header>
      <section
        className="neo-panel space-y-4 bg-mist-panel p-4 sm:p-6"
        aria-labelledby="id-generate"
      >
        <h2 id="id-generate" className="text-xl font-black">
          {m.generateTitle}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0 space-y-1 font-bold">
            <label htmlFor="ids-format" className="block">
              {m.formatLabel}
            </label>
            <PixelSelect
              id="ids-format"
              value={kind}
              onValueChange={setKind}
              options={[
                { value: 'uuid4', label: 'UUID v4' },
                { value: 'uuid7', label: 'UUID v7' },
                { value: 'ulid', label: 'ULID' },
                { value: 'nanoid', label: 'NanoID (21)' },
              ]}
              className="h-10 w-full font-mono text-sm font-normal"
            />
          </div>
          <label className="block space-y-1 font-bold">
            {m.countLabel}
            <input
              dir="ltr"
              className={inputClass}
              type="number"
              min="1"
              max="1000"
              step="1"
              value={count}
              onChange={(e) => setCount(e.target.value)}
            />
          </label>
        </div>
        <p className="text-sm text-ink-muted">{m.formatHint}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className={`${buttonClass} !bg-mint`} onClick={generate}>
            {m.generateButton}
          </button>
          <CopyButton text={batch} messages={common} label={m.copyBatchButton} />
          <button
            type="button"
            className={buttonClass}
            disabled={!batch}
            onClick={() => {
              setInput(batch);
              inspectRef.current?.focus();
            }}
          >
            {m.inspectGeneratedButton}
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setBatch('');
              setBatchKind(null);
              setHasError(false);
            }}
          >
            {common.clear}
          </button>
        </div>
        {hasError && (
          <p role="alert" className="font-semibold text-red-700">
            {m.generateError}
          </p>
        )}
        <label className="block space-y-1 font-bold">
          {m.generatedLabel}
          {batchKind && ` — ${kindNames[batchKind]}`}
          <textarea
            dir="ltr"
            className={`${inputClass} min-h-48 resize-y`}
            readOnly
            value={batch}
            placeholder={m.generatedPlaceholder}
          />
        </label>
      </section>
      <section
        className="neo-panel space-y-4 bg-mint-soft p-4 sm:p-6"
        aria-labelledby="id-inspect"
      >
        <h2 id="id-inspect" className="text-xl font-black">
          {m.inspectTitle}
        </h2>
        <p className="text-sm text-ink-muted">{m.inspectHint}</p>
        <label className="block space-y-1 font-bold">
          {m.identifiersLabel}
          <textarea
            ref={inspectRef}
            dir="ltr"
            className={`${inputClass} min-h-32 resize-y`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="01890f3e-7b00-7cc1-8c00-123456789abc"
          />
        </label>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className={buttonClass}
            onClick={() =>
              setInput(
                '01890f3e-7b00-7cc1-8c00-123456789abc\n01ARZ3NDEKTSV4RRFFQ69G5FAV\nV1StGXR8_Z5jdHi6B-myT',
              )
            }
          >
            {common.sample}
          </button>
          <button type="button" className={buttonClass} onClick={() => setInput('')}>
            {common.clear}
          </button>
        </div>
        <div aria-live="polite" className="space-y-2">
          {inspections.map((item, i) => (
            <div key={`${i}-${item.value}`} className="border-2 border-ink bg-white p-3">
              <p dir="ltr" className="break-all font-mono text-sm">
                {item.value}
              </p>
              <p className="mt-1 font-bold">
                {item.kind === 'uuid'
                  ? `UUID v${item.version}`
                  : item.kind === 'ulid'
                    ? 'ULID'
                    : item.kind === 'possible-nanoid'
                      ? m.possibleNanoid
                      : m.unknownFormat}
              </p>
              {item.timestamp && (
                <p className="break-all text-sm">
                  {m.embeddedTimestamp}:{' '}
                  <span dir="ltr" className="font-mono">
                    {item.timestamp}
                  </span>
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
