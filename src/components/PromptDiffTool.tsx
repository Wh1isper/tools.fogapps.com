import { useEffect, useRef, useState } from 'react';
import {
  PromptDiffError,
  comparePrompts,
  formatChange,
  type DiffMode,
  type PromptDiff,
  type PromptDiffErrorCode,
} from '../lib/prompt-diff';
import { countPromptTokens, formatSignedDelta, PROMPT_TOKEN_METRICS, type PromptTokenDiff } from '../lib/prompt-token-diff';
import type { ToolViewProps } from '../tools/views';
import { CopyButton } from './CopyButton';
import { PixelCheckbox, PixelSelect } from './PixelControls';
import { ToolLink } from './ToolLink';

type TokenState =
  | { status: 'loading' | 'oversize' | 'failed' | 'timeout' | 'unsupported' }
  | { status: 'ready'; result: PromptTokenDiff }
  | null;

export default function PromptDiffTool({ locale, messages, onNavigate }: ToolViewProps) {
  const m = messages.workbenches.promptDiff;
  const common = messages.workbenches.common;
  const tokenizer = messages.workbenches.tokenizer;
  const copy = messages.guides;
  const [tokens, setTokens] = useState<TokenState>(null);
  const tokenRequest = useRef<AbortController | null>(null);

  useEffect(() => () => tokenRequest.current?.abort(), []);
  const [before, setBefore] = useState('');
  const [after, setAfter] = useState('');
  const [mode, setMode] = useState<DiffMode>('line');
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [result, setResult] = useState<PromptDiff | null>(null);
  const [error, setError] = useState<{ code?: PromptDiffErrorCode; detail?: string } | null>(null);

  function changed() {
    setResult(null);
    setError(null);
  }

  function draftsChanged() {
    changed();
    tokenRequest.current?.abort();
    tokenRequest.current = null;
    setTokens(null);
  }

  async function runTokenCount() {
    if (tokenRequest.current) return;
    if (typeof Worker === 'undefined') {
      setTokens({ status: 'unsupported' });
      return;
    }
    const request = new AbortController();
    tokenRequest.current = request;
    setTokens({ status: 'loading' });
    const outcome = await countPromptTokens(
      before,
      after,
      async () => (await import('../lib/create-tokenizer-client')).createTokenizerClient(),
      request.signal,
    );
    if (request.signal.aborted || !outcome) return;
    tokenRequest.current = null;
    setTokens('result' in outcome ? { status: 'ready', result: outcome.result } : { status: outcome.error });
  }

  function run() {
    try {
      setResult(comparePrompts(before, after, mode, ignoreWhitespace));
      setError(null);
    } catch (e) {
      setResult(null);
      if (e instanceof PromptDiffError) {
        setError({ code: e.code });
      } else {
        setError({ detail: e instanceof Error ? e.message : undefined });
      }
    }
  }

  const plain = result?.changes.map((change) => formatChange(change, mode)).join('') ?? '';
  const button = 'neo-btn-sm h-9 bg-white px-3 text-xs font-bold';

  return (
    <div className="flex flex-col gap-5">
      <section className="neo-panel bg-white p-5 sm:p-6">
        <h1 className="text-2xl font-black">{m.title}</h1>
        <p className="mt-2 text-sm text-ink-muted">{m.subtitle}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-bold">
            {m.originalLabel}
            <textarea
              dir="auto"
              value={before}
              onChange={(e) => {
                setBefore(e.target.value);
                draftsChanged();
              }}
              spellCheck={false}
              className="neo-input mt-2 min-h-40 w-full p-3 font-mono text-sm font-normal sm:min-h-56"
            />
          </label>
          <label className="block text-sm font-bold">
            {m.revisedLabel}
            <textarea
              dir="auto"
              value={after}
              onChange={(e) => {
                setAfter(e.target.value);
                draftsChanged();
              }}
              spellCheck={false}
              className="neo-input mt-2 min-h-40 w-full p-3 font-mono text-sm font-normal sm:min-h-56"
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={button}
            onClick={() => {
              setBefore('Summarize the text.\nUse three bullets.');
              setAfter('Summarize the text in Chinese.\nUse three concise bullets.');
              draftsChanged();
            }}
          >
            {common.sample}
          </button>
          <button
            type="button"
            className={button}
            onClick={() => {
              setBefore(after);
              setAfter(before);
              draftsChanged();
            }}
          >
            {common.swap}
          </button>
          <button
            type="button"
            className={button}
            onClick={() => {
              setBefore('');
              setAfter('');
              draftsChanged();
            }}
          >
            {common.clear}
          </button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
          <div className="inline-flex items-center gap-2">
            <label htmlFor="prompt-diff-mode" className="font-bold">
              {m.compareByLabel}
            </label>
            <PixelSelect
              id="prompt-diff-mode"
              value={mode}
              onValueChange={(next) => {
                setMode(next);
                changed();
              }}
              options={[
                { value: 'line', label: m.modeLine },
                { value: 'word', label: m.modeWord },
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
            {mode === 'line' ? m.ignoreLineEdge : m.ignoreWhitespace}
          </PixelCheckbox>
          <button type="button" className="neo-btn-sm h-9 bg-mint px-4 text-sm font-bold" onClick={run}>
            {m.compareButton}
          </button>
        </div>
        <div className="mt-4 border-t-2 border-ink/15 pt-4">
          <button
            type="button"
            className="neo-btn-sm bg-sky px-3 py-2 text-sm font-bold disabled:opacity-60"
            onClick={() => void runTokenCount()}
            disabled={tokens?.status === 'loading'}
          >
            {copy.countTokens}
          </button>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            {copy.tools['prompt-diff'].scope}{' '}
            <ToolLink locale={locale} tool="tokenizer" onNavigate={onNavigate} className="font-bold underline underline-offset-2">
              {copy.inspectTokens}
            </ToolLink>
          </p>
          {tokens && tokens.status !== 'ready' && (
            <p role="status" className="mt-2 text-sm font-semibold">
              {{
                loading: tokenizer.loading,
                oversize: copy.countSizeLimit,
                failed: tokenizer.error,
                timeout: tokenizer.timeout,
                unsupported: tokenizer.noWorker,
              }[tokens.status]}
            </p>
          )}
          {tokens?.status === 'ready' && (
            <div role="status" className="mt-3 overflow-x-auto">
              <table aria-label={copy.countTokens} className="w-full border-2 border-ink/20 text-start text-sm">
                <thead className="bg-mist-panel">
                  <tr>
                    <th scope="col" className="p-2 text-start"><span className="sr-only">{copy.countTokens}</span></th>
                    <th scope="col" className="p-2 text-end">{m.originalLabel} (A)</th>
                    <th scope="col" className="p-2 text-end">{m.revisedLabel} (B)</th>
                    <th scope="col" dir="ltr" className="p-2 text-end">Δ</th>
                  </tr>
                </thead>
                <tbody>
                  {PROMPT_TOKEN_METRICS.map((metric) => {
                    const row = tokens.result[metric];
                    return (
                      <tr key={metric} className="border-t border-ink/20 font-mono">
                        <th scope="row" className="p-2 text-start">
                          {metric === 'bytes' ? tokenizer.bytesLabel : <bdi>{metric}</bdi>}
                        </th>
                        <td className="p-2 text-end"><bdi>{row.before}</bdi></td>
                        <td className="p-2 text-end"><bdi>{row.after}</bdi></td>
                        <td className="p-2 text-end font-bold"><bdi dir="ltr">{formatSignedDelta(row.delta)}</bdi></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {error && (
          <div role="alert" className="mt-3 text-sm">
            <p className="font-semibold text-red-700">
              {error.code ? m.errors[error.code] : m.errorMessage}
            </p>
            {!error.code && error.detail && (
              <p dir="ltr" className="mt-1 font-mono text-xs text-ink-muted">
                {error.detail}
              </p>
            )}
          </div>
        )}
      </section>
      <section className="neo-panel min-w-0 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-black">{m.resultTitle}</h2>
          <CopyButton messages={common} text={plain} />
        </div>
        {!result ? (
          <p className="mt-3 text-sm text-ink-muted">{m.emptyHint}</p>
        ) : (
          <>
            <p className="mt-3 text-sm font-bold">
              <span dir="ltr">
                +{result.added} / −{result.removed}
              </span>{' '}
              {mode === 'line' ? m.unitLines : m.unitWords}
            </p>
            <div
              dir="auto"
              className="mt-3 max-h-[36rem] overflow-auto whitespace-pre-wrap break-words border-2 border-ink/20 p-3 font-mono text-sm"
              aria-label={m.outputAriaLabel}
            >
              {result.changes.map((change, index) => (
                <span
                  key={index}
                  className={
                    change.added ? 'bg-mint' : change.removed ? 'bg-red-200 line-through' : ''
                  }
                  title={change.added ? m.addedTitle : change.removed ? m.removedTitle : undefined}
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
