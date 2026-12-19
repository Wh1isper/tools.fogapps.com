import { afterEach, expect, it, vi } from 'vitest';
import { TokenizerClient, TOKENIZER_TIMEOUT_MS } from './tokenizer-client';
import type { TokenizerResult } from './tokenizer-shared';

const result: TokenizerResult = {
  cl100k_base: { ids: [1], pieces: [] },
  o200k_base: { ids: [2], pieces: [] },
};

function fakeWorker() {
  return {
    onmessage: null as ((event: MessageEvent) => void) | null,
    onerror: null,
    onmessageerror: null,
    postMessage: vi.fn(),
    terminate: vi.fn(),
  };
}

afterEach(() => vi.useRealTimers());

it('reuses an idle worker and terminates it on disposal', () => {
  const worker = fakeWorker();
  const create = vi.fn(() => worker as unknown as Worker);
  const client = new TokenizerClient(create);
  const completed = vi.fn();
  client.run('first', completed);
  worker.onmessage?.({ data: { id: 1, result } } as MessageEvent);
  client.cancel(); // An idle worker must survive effect cleanup.
  client.run('second', completed);
  worker.onmessage?.({ data: { id: 2, result } } as MessageEvent);
  expect(create).toHaveBeenCalledTimes(1);
  expect(completed).toHaveBeenCalledTimes(2);
  expect(worker.terminate).not.toHaveBeenCalled();
  client.dispose();
  expect(worker.terminate).toHaveBeenCalledTimes(1);
});

it('cancels in-flight work and ignores stale replies', () => {
  const first = fakeWorker();
  const second = fakeWorker();
  const create = vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(second);
  const client = new TokenizerClient(create);
  const completed = vi.fn();
  client.run('first', completed);
  const oldReply = first.onmessage;
  client.cancel();
  client.run('second', completed);
  oldReply?.({ data: { id: 1, result } } as MessageEvent);
  expect(completed).not.toHaveBeenCalled();
  second.onmessage?.({ data: { id: 2, result } } as MessageEvent);
  expect(completed).toHaveBeenCalledWith({ result });
  expect(first.terminate).toHaveBeenCalledOnce();
  client.dispose();
});

it('times out stuck work and can recover with a fresh worker', () => {
  vi.useFakeTimers();
  const first = fakeWorker();
  const second = fakeWorker();
  const create = vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(second);
  const client = new TokenizerClient(create);
  const completed = vi.fn();
  client.run('stuck', completed);
  vi.advanceTimersByTime(TOKENIZER_TIMEOUT_MS);
  expect(completed).toHaveBeenCalledWith({ error: 'timeout' });
  expect(first.terminate).toHaveBeenCalledOnce();
  client.run('recovery', completed);
  second.onmessage?.({ data: { id: 2, result } } as MessageEvent);
  expect(completed).toHaveBeenLastCalledWith({ result });
  client.dispose();
});

it('reports worker startup and postMessage errors', () => {
  const callback = vi.fn();
  new TokenizerClient(() => {
    throw new Error('startup');
  }).run('a', callback);
  expect(callback).toHaveBeenLastCalledWith({ error: 'failed' });
  const worker = fakeWorker();
  worker.postMessage.mockImplementation(() => {
    throw new Error('post');
  });
  new TokenizerClient(() => worker as unknown as Worker).run('a', callback);
  expect(callback).toHaveBeenLastCalledWith({ error: 'failed' });
  expect(worker.terminate).toHaveBeenCalledOnce();
});
