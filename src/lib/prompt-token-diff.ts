import type { TokenizerClient } from './tokenizer-client';
import { MAX_INPUT_BYTES, type TokenizerResult } from './tokenizer-shared';

export const PROMPT_TOKEN_METRICS = ['cl100k_base', 'o200k_base', 'bytes'] as const;
export type PromptTokenMetric = (typeof PROMPT_TOKEN_METRICS)[number];
export type PromptTokenDiff = Record<PromptTokenMetric, { before: number; after: number; delta: number }>;

type Outcome =
  | { result: PromptTokenDiff }
  | { error: 'oversize' | 'failed' | 'timeout' }
  | null; // Cancelled

type Client = Pick<TokenizerClient, 'run' | 'dispose'>;

/** Count both revisions on one worker, without retaining either revision after completion. */
export async function countPromptTokens(
  before: string,
  after: string,
  loadClient: () => Promise<Client>,
  signal: AbortSignal,
): Promise<Outcome> {
  if (signal.aborted) return null;
  const encoder = new TextEncoder();
  const beforeBytes = encoder.encode(before).byteLength;
  const afterBytes = encoder.encode(after).byteLength;
  if (beforeBytes > MAX_INPUT_BYTES || afterBytes > MAX_INPUT_BYTES) return { error: 'oversize' };

  let client: Client;
  try {
    client = await loadClient();
  } catch {
    return signal.aborted ? null : { error: 'failed' };
  }
  if (signal.aborted) {
    client.dispose();
    return null;
  }

  return new Promise((resolve) => {
    const finish = (outcome: Outcome) => {
      signal.removeEventListener('abort', abort);
      client.dispose();
      resolve(outcome);
    };
    const abort = () => finish(null);
    signal.addEventListener('abort', abort, { once: true });
    const measure = (a: number, b: number) => ({ before: a, after: b, delta: b - a });
    const complete = (a: TokenizerResult, b: TokenizerResult) => finish({
      result: {
        cl100k_base: measure(a.cl100k_base.ids.length, b.cl100k_base.ids.length),
        o200k_base: measure(a.o200k_base.ids.length, b.o200k_base.ids.length),
        bytes: measure(beforeBytes, afterBytes),
      },
    });
    client.run(before, (a) => {
      if (signal.aborted) return;
      if (!a.result) return finish({ error: a.error ?? 'failed' });
      const result = a.result;
      client.run(after, (b) => {
        if (signal.aborted) return;
        if (!b.result) return finish({ error: b.error ?? 'failed' });
        complete(result, b.result);
      });
    });
  });
}

export function formatSignedDelta(value: number): string {
  return value > 0 ? `+${value}` : value < 0 ? `−${-value}` : '0';
}
