import type { TokenizerResult } from './tokenizer-shared';

export const TOKENIZER_TIMEOUT_MS = 15_000;

type Reply = { id: number; result?: TokenizerResult; error?: boolean };
type Completion = (outcome: { result?: TokenizerResult; error?: 'failed' | 'timeout' }) => void;

/** Owns one warm worker; active synchronous tokenization is cancelled by terminating it. */
export class TokenizerClient {
  private worker: Worker | null = null;
  private active: { id: number; timer: ReturnType<typeof setTimeout> } | null = null;
  private nextId = 0;

  private readonly createWorker: () => Worker;

  constructor(createWorker: () => Worker) {
    this.createWorker = createWorker;
  }

  private terminate() {
    this.worker?.terminate();
    this.worker = null;
  }

  cancel() {
    if (!this.active) return;
    clearTimeout(this.active.timer);
    this.active = null;
    this.terminate();
  }

  dispose() {
    this.cancel();
    this.terminate();
  }

  run(text: string, complete: Completion) {
    this.cancel();
    const id = ++this.nextId;
    try {
      const worker = this.worker ?? this.createWorker();
      this.worker = worker;
      const finish = (outcome: Parameters<Completion>[0], terminate: boolean) => {
        if (this.worker !== worker || this.active?.id !== id) return;
        clearTimeout(this.active.timer);
        this.active = null;
        if (terminate) this.terminate();
        complete(outcome);
      };
      worker.onmessage = (event: MessageEvent<Reply>) => {
        if (event.data.id !== id) return;
        if (event.data.error || !event.data.result) finish({ error: 'failed' }, true);
        else finish({ result: event.data.result }, false);
      };
      worker.onerror = () => finish({ error: 'failed' }, true);
      worker.onmessageerror = () => finish({ error: 'failed' }, true);
      const timer = setTimeout(() => finish({ error: 'timeout' }, true), TOKENIZER_TIMEOUT_MS);
      this.active = { id, timer };
      worker.postMessage({ id, text });
    } catch {
      if (this.active) clearTimeout(this.active.timer);
      this.active = null;
      this.terminate();
      complete({ error: 'failed' });
    }
  }
}
