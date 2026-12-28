import { TokenizerClient } from './tokenizer-client';

export function createTokenizerClient(): TokenizerClient {
  return new TokenizerClient(
    () => new Worker(new URL('./tokenizer.worker.ts', import.meta.url), { type: 'module' }),
  );
}
