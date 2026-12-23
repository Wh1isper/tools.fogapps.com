import { useMemo, useState } from 'react';
import { interpolate } from '../i18n/locale';
import {
  SchemaError,
  pythonToSchema,
  schemaToPython,
  type SchemaErrorCode,
  type SchemaWarningItem,
} from '../lib/schema';
import type { ToolViewProps } from '../tools/views';
import { CopyButton } from './CopyButton';

const sample = JSON.stringify(
  {
    type: 'object',
    properties: {
      name: { type: 'string', minLength: 1 },
      'email-address': { type: 'string' },
      age: { anyOf: [{ type: 'integer' }, { type: 'null' }], default: null },
      address: { $ref: '#/$defs/Address' },
    },
    required: ['name', 'email-address', 'address'],
    additionalProperties: false,
    $defs: {
      Address: {
        type: 'object',
        properties: { city: { type: 'string' }, postcode: { type: 'string' } },
        required: ['city', 'postcode'],
        additionalProperties: false,
      },
    },
  },
  null,
  2,
);

export default function SchemaTool({ messages }: ToolViewProps) {
  const m = messages.workbenches.schema;
  const common = messages.workbenches.common;
  const [direction, setDirection] = useState<'schema' | 'python'>('schema');
  const [input, setInput] = useState(sample);

  const result = useMemo(() => {
    if (!input.trim()) {
      return {
        output: '',
        warningItems: [] as SchemaWarningItem[],
        error: null as {
          code?: SchemaErrorCode;
          params?: Record<string, string | number>;
          detail: string;
        } | null,
      };
    }
    try {
      const converted = direction === 'schema' ? schemaToPython(input) : pythonToSchema(input);
      return {
        output: converted.output,
        warningItems: converted.warningItems,
        error: null,
      };
    } catch (e) {
      if (e instanceof SchemaError) {
        return {
          output: '',
          warningItems: [] as SchemaWarningItem[],
          error: { code: e.code, params: e.params, detail: e.message },
        };
      }
      return {
        output: '',
        warningItems: [] as SchemaWarningItem[],
        error: { detail: e instanceof Error ? e.message : String(e) },
      };
    }
  }, [input, direction]);

  const formatWarning = (item: SchemaWarningItem): string => {
    const template = m.warnings[item.code];
    return 'target' in item ? interpolate(template, { target: item.target }) : template;
  };

  const button = 'neo-btn border-2 border-ink px-4 py-2 text-sm font-bold disabled:opacity-40';

  return (
    <section>
      <div className="mb-5">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{m.title}</h1>
        <p className="mt-2 text-sm text-ink-muted">{m.subtitle}</p>
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div role="group" aria-label={m.directionGroupLabel} className="flex flex-wrap gap-2">
          <button
            type="button"
            className={`${button} ${direction === 'schema' ? 'bg-mint-soft' : 'bg-white'}`}
            aria-pressed={direction === 'schema'}
            onClick={() => setDirection('schema')}
          >
            <span dir="ltr">JSON Schema → Pydantic</span>
          </button>
          <button
            type="button"
            className={`${button} ${direction === 'python' ? 'bg-mint-soft' : 'bg-white'}`}
            aria-pressed={direction === 'python'}
            onClick={() => setDirection('python')}
          >
            <span dir="ltr">Pydantic → JSON Schema</span>
          </button>
        </div>
        <button
          type="button"
          className={`${button} bg-white`}
          disabled={!result.output}
          onClick={() => {
            setDirection(direction === 'schema' ? 'python' : 'schema');
            setInput(result.output);
          }}
        >
          {m.swapOutput}
        </button>
        <button
          type="button"
          className={`${button} bg-white`}
          onClick={() => {
            setDirection('schema');
            setInput(sample);
          }}
        >
          {common.loadSample}
        </button>
        <button type="button" className={`${button} bg-white`} onClick={() => setInput('')}>
          {common.clear}
        </button>
      </div>
      <div className="grid min-w-0 gap-5 lg:grid-cols-2">
        <div className="neo-panel min-w-0 bg-white p-4 sm:p-5">
          <label htmlFor="schema-input" className="mb-3 block text-sm font-bold">
            {m.inputLabel} · {direction === 'schema' ? 'JSON Schema' : 'Python'}
          </label>
          <textarea
            id="schema-input"
            dir="ltr"
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[28rem] w-full resize-y neo-input bg-mist-panel p-4 font-mono text-sm leading-6 focus:outline-none"
          />
        </div>
        <div className="neo-panel min-w-0 bg-white p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="schema-output" className="text-sm font-bold">
              {m.outputLabel} · {direction === 'schema' ? 'Python' : 'JSON Schema'}
            </label>
            <CopyButton text={result.output} messages={common} />
          </div>
          <textarea
            id="schema-output"
            dir="ltr"
            readOnly
            spellCheck={false}
            value={result.output}
            className="min-h-[28rem] w-full resize-y neo-input bg-mist-panel p-4 font-mono text-sm leading-6 focus:outline-none"
          />
        </div>
      </div>
      {result.error && (
        <div role="alert" className="mt-5 neo-panel bg-rose-soft p-4">
          <strong>{m.errorTitle}</strong>
          {result.error.code ? (
            <p className="mt-1 break-words text-sm">
              {interpolate(m.errors[result.error.code], result.error.params ?? {})}
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm">{m.errorHint}</p>
              <p dir="ltr" className="mt-1 break-words font-mono text-xs sm:text-sm">
                {result.error.detail}
              </p>
            </>
          )}
        </div>
      )}
      {!!result.warningItems.length && (
        <div role="status" className="mt-5 neo-panel bg-tangerine-soft p-4">
          <strong>{m.reviewNotesTitle}</strong>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">
            {result.warningItems.map((item, i) => (
              <li key={i}>{formatWarning(item)}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-5 text-sm leading-6 text-ink-muted">{m.footerNote}</p>
    </section>
  );
}
