import { useMemo, useState } from 'react';
import type { Locale } from '../i18n/locale';
import { pythonToSchema, schemaToPython } from '../lib/schema';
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

export default function SchemaTool({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const [direction, setDirection] = useState<'schema' | 'python'>('schema');
  const [input, setInput] = useState(sample);
  const result = useMemo(() => {
    if (!input.trim()) return { output: '', warnings: [] as string[], error: '' };
    try {
      return {
        ...(direction === 'schema' ? schemaToPython(input) : pythonToSchema(input)),
        error: '',
      };
    } catch (e) {
      return {
        output: '',
        warnings: [] as string[],
        error: e instanceof Error ? e.message : String(e),
      };
    }
  }, [input, direction]);
  const localWarning = (w: string) => {
    if (!zh) return w;
    if (w.startsWith('Pydantic may coerce'))
      return 'Pydantic 可能进行类型强制转换、使用不同的正则引擎并输出不同的 JSON Schema；请检查验证行为和默认值。';
    if (w.startsWith('Pydantic runtime'))
      return 'JSON Schema 无法表达 Pydantic 的运行时类型转换、验证器和序列化行为。';
    if (w.includes('optional without a default'))
      return `${w.split(':')[0]}：可省略但无默认值的字段会变成 default=None；省略和 null 并不等价。`;
    if (w.includes('required schema default'))
      return `${w.split(':')[0]}：必填字段的 schema default 只是注解，不会作为 Pydantic 默认值输出。`;
    if (w.includes('ignores extra fields'))
      return `${w.split(':')[0]}：Pydantic 默认忽略多余字段；JSON Schema 允许它们，但无法表达丢弃行为。`;
    return w;
  };
  const button = 'neo-btn border-2 border-ink px-4 py-2 text-sm font-bold disabled:opacity-40';
  return (
    <section>
      <div className="mb-5">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          {zh ? 'JSON Schema 与 Pydantic v2 互转' : 'JSON Schema ↔ Pydantic v2'}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {zh
            ? '静态解析 Python 类声明，不运行代码。转换后请检查字段约束和默认值。'
            : 'Convert model declarations without running Python. Check field constraints and defaults in the result.'}
        </p>
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label={zh ? '转换方向' : 'Conversion direction'}
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            className={`${button} ${direction === 'schema' ? 'bg-mint-soft' : 'bg-white'}`}
            aria-pressed={direction === 'schema'}
            onClick={() => setDirection('schema')}
          >
            JSON Schema → Pydantic
          </button>
          <button
            type="button"
            className={`${button} ${direction === 'python' ? 'bg-mint-soft' : 'bg-white'}`}
            aria-pressed={direction === 'python'}
            onClick={() => setDirection('python')}
          >
            Pydantic → JSON Schema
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
          {zh ? '交换结果' : 'Swap output'}
        </button>
        <button
          type="button"
          className={`${button} bg-white`}
          onClick={() => {
            setDirection('schema');
            setInput(sample);
          }}
        >
          {zh ? '载入示例' : 'Load sample'}
        </button>
        <button type="button" className={`${button} bg-white`} onClick={() => setInput('')}>
          {zh ? '清空' : 'Clear'}
        </button>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="neo-panel bg-white p-4 sm:p-5">
          <label htmlFor="schema-input" className="mb-3 block text-sm font-bold">
            {zh ? '输入' : 'Input'} · {direction === 'schema' ? 'JSON Schema' : 'Python'}
          </label>
          <textarea
            id="schema-input"
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-[28rem] w-full resize-y neo-input bg-mist-panel p-4 font-mono text-sm leading-6 focus:outline-none"
          />
        </div>
        <div className="neo-panel bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-4">
            <label htmlFor="schema-output" className="text-sm font-bold">
              {zh ? '输出' : 'Output'} · {direction === 'schema' ? 'Python' : 'JSON Schema'}
            </label>
            <CopyButton text={result.output} locale={locale} />
          </div>
          <textarea
            id="schema-output"
            readOnly
            spellCheck={false}
            value={result.output}
            className="min-h-[28rem] w-full resize-y neo-input bg-mist-panel p-4 font-mono text-sm leading-6 focus:outline-none"
          />
        </div>
      </div>
      {result.error && (
        <div role="alert" className="mt-5 neo-panel bg-rose-soft p-4">
          <strong>{zh ? '无法转换' : 'Conversion stopped'}</strong>
          <p className="mt-1 break-words text-sm">
            {zh ? '请检查以下英文诊断，移除不支持的结构后重试：' : ''}
            {result.error}
          </p>
        </div>
      )}
      {!!result.warnings.length && (
        <div role="status" className="mt-5 neo-panel bg-tangerine-soft p-4">
          <strong>{zh ? '转换提示' : 'Review notes'}</strong>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {result.warnings.map((w, i) => (
              <li key={i}>{localWarning(w)}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-5 text-sm leading-6 text-ink-muted">
        {zh
          ? '支持基础类型、嵌套模型、数组、联合类型、本地引用及部分 Field 约束。不支持动态代码、递归模型或外部引用。最后一个 Python 模型作为根模型。'
          : 'Supports primitives, nested models, arrays, unions, local references and selected Field constraints. Dynamic code, recursive models and external references are not supported. The last Python model is the root.'}
      </p>
    </section>
  );
}
