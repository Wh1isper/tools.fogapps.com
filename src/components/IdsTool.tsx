import { useMemo, useRef, useState } from 'react';
import type { Locale } from '../i18n/locale';
import { generateIds, inspectId } from '../lib/ids';
import type { IdKind } from '../lib/ids';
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

export default function IdsTool({ locale }: { locale: Locale }) {
  const zh = locale === 'zh';
  const t = (en: string, chinese: string) => (zh ? chinese : en);
  const [kind, setKind] = useState<IdKind>('uuid4');
  const [count, setCount] = useState('10');
  const [batch, setBatch] = useState('');
  const [batchKind, setBatchKind] = useState<IdKind | null>(null);
  const inspectRef = useRef<HTMLTextAreaElement>(null);
  const [error, setError] = useState('');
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
      setError('');
    } catch {
      setError(
        t(
          'Enter a whole number from 1 to 1000. Secure randomness must be available in this browser.',
          '请输入 1 到 1000 的整数，并确保浏览器支持安全随机数。',
        ),
      );
    }
  }
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          {t('ID generator & inspector', '标识符生成与检查')}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {t(
            'Secure generation and inspection happen in your browser; inputs are not saved.',
            '使用浏览器安全随机数在本地生成和检查，输入不会保存。',
          )}
        </p>
      </header>
      <section
        className="neo-panel space-y-4 bg-mist-panel p-4 sm:p-6"
        aria-labelledby="id-generate"
      >
        <h2 id="id-generate" className="text-xl font-black">
          {t('Generate a batch', '批量生成')}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0 space-y-1 font-bold">
            <label htmlFor="ids-format" className="block">
              {t('Format', '格式')}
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
            {t('Count (1–1000)', '数量（1–1000）')}
            <input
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
        <p className="text-sm text-ink-muted">
          {t(
            'UUID v7 and ULID contain a creation timestamp. NanoID uses its standard 21-character alphabet.',
            'UUID v7 和 ULID 包含创建时间戳。NanoID 使用标准的 21 字符格式。',
          )}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className={`${buttonClass} !bg-mint`}
            onClick={generate}
          >
            {t('Generate', '生成')}
          </button>
          <CopyButton
            text={batch}
            locale={locale}
            enLabel="Copy batch"
            zhLabel="复制全部"
          />
          <button
            type="button"
            className={buttonClass}
            disabled={!batch}
            onClick={() => {
              setInput(batch);
              inspectRef.current?.focus();
            }}
          >
            {t('Inspect generated IDs', '检查生成的标识符')}
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setBatch('');
              setBatchKind(null);
              setError('');
            }}
          >
            {t('Clear', '清空')}
          </button>
        </div>
        {error && (
          <p role="alert" className="font-semibold text-red-700">
            {error}
          </p>
        )}
        <label className="block space-y-1 font-bold">
          {t('Generated IDs', '生成结果')}
          {batchKind && ` — ${kindNames[batchKind]}`}
          <textarea
            className={`${inputClass} min-h-48 resize-y`}
            readOnly
            value={batch}
            placeholder={t(
              'Your IDs will appear here',
              '生成的标识符显示在这里',
            )}
          />
        </label>
      </section>
      <section
        className="neo-panel space-y-4 bg-mint-soft p-4 sm:p-6"
        aria-labelledby="id-inspect"
      >
        <h2 id="id-inspect" className="text-xl font-black">
          {t('Inspect identifiers', '检查标识符')}
        </h2>
        <p className="text-sm text-ink-muted">
          {t(
            'One ID per line; the first 100 are inspected. Syntax cannot prove where an ID came from or whether it is unique. A NanoID-shaped string is only a possible match.',
            '每行输入一个标识符；最多检查前 100 行。格式无法证明来源或唯一性。符合 NanoID 格式只表示可能匹配。',
          )}
        </p>
        <label className="block space-y-1 font-bold">
          {t('Identifiers', '标识符')}
          <textarea
            ref={inspectRef}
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
            {t('Sample', '示例')}
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => setInput('')}
          >
            {t('Clear', '清空')}
          </button>
        </div>
        <div aria-live="polite" className="space-y-2">
          {inspections.map((item, i) => (
            <div
              key={`${i}-${item.value}`}
              className="border-2 border-ink bg-white p-3"
            >
              <p className="break-all font-mono text-sm">{item.value}</p>
              <p className="mt-1 font-bold">
                {item.kind === 'uuid'
                  ? `UUID v${item.version}`
                  : item.kind === 'ulid'
                    ? 'ULID'
                    : item.kind === 'possible-nanoid'
                      ? t(
                          'Possible NanoID (21 characters)',
                          '可能是 NanoID（21 字符）',
                        )
                      : t('Unknown or invalid format', '未知或无效格式')}
              </p>
              {item.timestamp && (
                <p className="break-all text-sm">
                  {t('Embedded timestamp (UTC)', '内嵌时间戳（UTC）')}:{' '}
                  <span className="font-mono">{item.timestamp}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
