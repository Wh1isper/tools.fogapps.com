import { useState } from 'react';
import type { Locale } from '../i18n/locale';
import { comparePrompts, formatChange, type DiffMode, type PromptDiff } from '../lib/prompt-diff';
import { CopyButton } from './CopyButton';
import { PixelCheckbox, PixelSelect } from './PixelControls';

export default function PromptDiffTool({ locale }: { locale: Locale }) {
  const t = (en: string, zh: string) => (locale === 'zh' ? zh : en);
  const [before, setBefore] = useState('');
  const [after, setAfter] = useState('');
  const [mode, setMode] = useState<DiffMode>('line');
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [result, setResult] = useState<PromptDiff | null>(null);
  const [error, setError] = useState('');
  function changed() {
    setResult(null);
    setError('');
  }
  function run() {
    try {
      setResult(comparePrompts(before, after, mode, ignoreWhitespace));
      setError('');
    } catch (e) {
      setResult(null);
      setError(e instanceof Error ? e.message : 'Comparison failed');
    }
  }
  const plain = result?.changes.map((change) => formatChange(change, mode)).join('') ?? '';
  const button = 'neo-btn-sm h-9 bg-white px-3 text-xs font-bold';
  return (
    <div className="flex flex-col gap-5">
      <section className="neo-panel bg-white p-5 sm:p-6">
        <h1 className="text-2xl font-black">{t('Prompt Diff', '提示词对比')}</h1>
        <p className="mt-2 text-sm text-ink-muted">
          {t('Compare two texts locally by line or word.', '在本地按行或按词对比两段文本。')}
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-bold">
            {t('Original', '原文')}
            <textarea
              value={before}
              onChange={(e) => {
                setBefore(e.target.value);
                changed();
              }}
              spellCheck={false}
              className="neo-input mt-2 min-h-40 w-full p-3 font-mono text-sm font-normal sm:min-h-56"
            />
          </label>
          <label className="block text-sm font-bold">
            {t('Revised', '修改后')}
            <textarea
              value={after}
              onChange={(e) => {
                setAfter(e.target.value);
                changed();
              }}
              spellCheck={false}
              className="neo-input mt-2 min-h-40 w-full p-3 font-mono text-sm font-normal sm:min-h-56"
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            className={button}
            onClick={() => {
              setBefore('Summarize the text.\nUse three bullets.');
              setAfter('Summarize the text in Chinese.\nUse three concise bullets.');
              changed();
            }}
          >
            {t('Sample', '示例')}
          </button>
          <button
            className={button}
            onClick={() => {
              setBefore(after);
              setAfter(before);
              changed();
            }}
          >
            {t('Swap', '交换')}
          </button>
          <button
            className={button}
            onClick={() => {
              setBefore('');
              setAfter('');
              setResult(null);
              setError('');
            }}
          >
            {t('Clear', '清空')}
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
          <div className="inline-flex items-center gap-2">
            <label htmlFor="prompt-diff-mode" className="font-bold">
              {t('Compare by', '对比单位')}
            </label>
            <PixelSelect
              id="prompt-diff-mode"
              value={mode}
              onValueChange={(next) => {
                setMode(next);
                changed();
              }}
              options={[
                { value: 'line', label: t('Line', '行') },
                { value: 'word', label: t('Word', '词') },
              ]}
              className="h-9 min-w-[5.5rem]"
            />
          </div>
          <PixelCheckbox
            checked={ignoreWhitespace}
            onChange={(checked) => {
              setIgnoreWhitespace(checked);
              changed();
            }}
          >
            {mode === 'line'
              ? t('Ignore line-edge whitespace', '忽略行首尾空白')
              : t('Ignore whitespace differences', '忽略空白差异')}
          </PixelCheckbox>
          <button className="neo-btn-sm h-9 bg-mint px-4 text-sm font-bold" onClick={run}>
            {t('Compare', '对比')}
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm">
            {t(error, '对比失败：输入可能过大或计算超时，请缩短文本。')}
          </p>
        )}
      </section>
      <section className="neo-panel min-w-0 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-black">{t('Comparison', '对比结果')}</h2>
          <CopyButton locale={locale} text={plain} />
        </div>
        {!result ? (
          <p className="mt-3 text-sm text-ink-muted">
            {t('Enter text and select Compare.', '输入文本后点击对比。')}
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm font-bold">
              +{result.added} / −{result.removed}{' '}
              {mode === 'line'
                ? t('lines', '行')
                : t('word / punctuation / whitespace tokens', '词 / 标点 / 空白片段')}
            </p>
            <div
              className="mt-3 max-h-[36rem] overflow-auto whitespace-pre-wrap break-words border-2 border-ink/20 p-3 font-mono text-sm"
              aria-label={t('Diff output', '对比结果')}
            >
              {result.changes.map((change, index) => (
                <span
                  key={index}
                  className={
                    change.added ? 'bg-mint' : change.removed ? 'bg-red-200 line-through' : ''
                  }
                  title={
                    change.added
                      ? t('Added', '新增')
                      : change.removed
                        ? t('Removed', '删除')
                        : undefined
                  }
                >
                  {mode === 'line' ? formatChange(change, mode) : change.value}
                </span>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
