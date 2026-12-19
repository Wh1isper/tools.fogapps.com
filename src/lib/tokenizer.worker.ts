import { tokenize } from './tokenizer';

self.onmessage = async (event: MessageEvent<{ id: number; text: string }>) => {
  try {
    const result = await tokenize(event.data.text);
    self.postMessage({ id: event.data.id, result });
  } catch {
    self.postMessage({ id: event.data.id, error: true });
  }
};
