import { expect, test, vi } from 'vitest';
import { countPromptTokens, formatSignedDelta } from './prompt-token-diff';
import { TOKENIZER_TIMEOUT_MS, TokenizerClient } from './tokenizer-client';
import { MAX_INPUT_BYTES, tokenize } from './tokenizer';

function workerHarness() {
  type Reply = { id: number; result?: Awaited<ReturnType<typeof tokenize>>; error?: boolean };
  const pending: { id: number; text: string; complete: (event: MessageEvent<Reply>) => void }[] = [];
  const worker = {
    onmessage: (_event: MessageEvent<Reply>) => {},
    postMessage({ id, text }: { id: number; text: string }) {
      pending.push({ id, text, complete: this.onmessage });
    },
    terminate: vi.fn(),
  };
  const spawn = vi.fn(() => worker as unknown as Worker);
  const load = vi.fn(async () => new TokenizerClient(spawn));
  async function reply(index: number, error = false) {
    const { id, text, complete } = pending[index];
    const data = error ? { id, error: true } : { id, result: await tokenize(text) };
    complete(new MessageEvent('message', { data }));
  }
  return { pending, worker, spawn, load, reply };
}

test.each([
  ['Hello', 'Hello world'],
  ['こんにちは 🌱', 'Hi'],
  ['', ''],
])('counts A then B using one worker and matches independent tokenization of %j → %j', async (before, after) => {
  const h = workerHarness();
  const counting = countPromptTokens(before, after, h.load, new AbortController().signal);
  await Promise.resolve();
  expect(h.pending.map(({ text }) => text)).toEqual([before]);
  await h.reply(0);
  expect(h.pending.map(({ text }) => text)).toEqual([before, after]);
  await h.reply(1);
  const [a, b] = await Promise.all([tokenize(before), tokenize(after)]);
  const delta = (before: number, after: number) => ({ before, after, delta: after - before });
  await expect(counting).resolves.toEqual({ result: {
    cl100k_base: delta(a.cl100k_base.ids.length, b.cl100k_base.ids.length),
    o200k_base: delta(a.o200k_base.ids.length, b.o200k_base.ids.length),
    bytes: delta(Buffer.byteLength(before), Buffer.byteLength(after)),
  } });
  expect(h.spawn).toHaveBeenCalledOnce();
  expect(h.worker.terminate).toHaveBeenCalledOnce();
});

test.each([0, 1])('rejects oversized UTF-8 input on side %d without importing the worker client', async (side) => {
  const h = workerHarness();
  const values: [string, string] = ['small', 'small'];
  values[side] = 'é'.repeat(MAX_INPUT_BYTES / 2) + 'a';
  await expect(countPromptTokens(...values, h.load, new AbortController().signal)).resolves.toEqual({ error: 'oversize' });
  expect(h.load).not.toHaveBeenCalled();
});

test('accepts exactly 128 KiB on each side', async () => {
  const client = { run: vi.fn(), dispose: vi.fn() };
  const abort = new AbortController();
  const text = 'é'.repeat(MAX_INPUT_BYTES / 2);
  const counting = countPromptTokens(text, text, async () => client, abort.signal);
  await Promise.resolve();
  expect(client.run).toHaveBeenCalledOnce();
  abort.abort();
  await expect(counting).resolves.toBeNull();
  expect(client.dispose).toHaveBeenCalledOnce();
});

test('aborting while the client module loads never spawns a worker', async () => {
  const h = workerHarness();
  const abort = new AbortController();
  const counting = countPromptTokens('A', 'B', h.load, abort.signal);
  abort.abort();
  await expect(counting).resolves.toBeNull();
  expect(h.spawn).not.toHaveBeenCalled();
});

test.each([0, 1])('cancellation during side %d terminates work and discards a stale reply', async (side) => {
  const h = workerHarness();
  const abort = new AbortController();
  const counting = countPromptTokens('A', 'B', h.load, abort.signal);
  await Promise.resolve();
  if (side === 1) await h.reply(0);
  abort.abort();
  await h.reply(side);
  await expect(counting).resolves.toBeNull();
  expect(h.pending).toHaveLength(side + 1);
  expect(h.worker.terminate).toHaveBeenCalledOnce();
});

test('reports an import failure without starting a worker', async () => {
  await expect(countPromptTokens('A', 'B', async () => { throw new Error('chunk unavailable'); }, new AbortController().signal)).resolves.toEqual({ error: 'failed' });
});

test.each([0, 1])('reports a worker error during side %d without returning partial results', async (side) => {
  const h = workerHarness();
  const counting = countPromptTokens('A', 'B', h.load, new AbortController().signal);
  await Promise.resolve();
  if (side === 1) await h.reply(0);
  await h.reply(side, true);
  await expect(counting).resolves.toEqual({ error: 'failed' });
  expect(h.worker.terminate).toHaveBeenCalledOnce();
  expect(h.pending).toHaveLength(side + 1);
});

test('reports a timeout from the worker and terminates it', async () => {
  vi.useFakeTimers();
  try {
    const h = workerHarness();
    const counting = countPromptTokens('A', 'B', h.load, new AbortController().signal);
    await Promise.resolve();
    await vi.advanceTimersByTimeAsync(TOKENIZER_TIMEOUT_MS);
    await expect(counting).resolves.toEqual({ error: 'timeout' });
    expect(h.worker.terminate).toHaveBeenCalledOnce();
    expect(h.pending).toHaveLength(1);
  } finally {
    vi.useRealTimers();
  }
});

test('formats positive, negative, and zero differences', () => {
  expect([3, -2, 0].map(formatSignedDelta)).toEqual(['+3', '−2', '0']);
});
