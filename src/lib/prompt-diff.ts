import { diffLines, diffWords, diffWordsWithSpace, type Change } from 'diff';

export type DiffMode = 'line' | 'word';
export type PromptDiffErrorCode = 'inputTooLarge' | 'timedOut';

export class PromptDiffError extends Error {
  readonly code: PromptDiffErrorCode;

  constructor(code: PromptDiffErrorCode, message: string) {
    super(message);
    this.name = 'PromptDiffError';
    this.code = code;
  }
}

export interface PromptDiff {
  changes: Change[];
  added: number;
  removed: number;
}

/** A bounded comparison; counts refer to diff tokens (lines or words/punctuation). */
export function comparePrompts(
  before: string,
  after: string,
  mode: DiffMode,
  ignoreWhitespace: boolean,
): PromptDiff {
  if (before.length + after.length > 400_000)
    throw new PromptDiffError(
      'inputTooLarge',
      'Input exceeds the 400,000 character comparison limit.',
    );
  const options = { timeout: 1000 };
  const changes =
    mode === 'line'
      ? diffLines(before, after, { ...options, ignoreWhitespace })
      : ignoreWhitespace
        ? diffWords(before, after, {
            ...options,
            intlSegmenter:
              typeof Intl.Segmenter === 'function'
                ? new Intl.Segmenter(undefined, { granularity: 'word' })
                : undefined,
          })
        : diffWordsWithSpace(before, after, options);
  if (!changes)
    throw new PromptDiffError(
      'timedOut',
      'Comparison took too long. Try smaller inputs.',
    );
  return {
    changes,
    added: changes.reduce((sum, change) => sum + (change.added ? (change.count ?? 0) : 0), 0),
    removed: changes.reduce((sum, change) => sum + (change.removed ? (change.count ?? 0) : 0), 0),
  };
}

/** Separate changed lines even if the original document had no final newline. */
export function formatChange(change: Change, mode: DiffMode): string {
  const marker = change.added ? '+' : change.removed ? '-' : ' ';
  if (mode === 'word') return marker === ' ' ? change.value : `[${marker}${change.value}${marker}]`;
  return (
    change.value
      .replace(/\n$/, '')
      .split('\n')
      .map((line) => `${marker} ${line}`)
      .join('\n') + '\n'
  );
}
