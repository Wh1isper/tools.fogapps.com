// Parsing follows the WHATWG HTML event-stream algorithm. This module never opens a connection.
export interface CapturedEvent {
  type: string;
  data: string;
  id: string;
  retry: string | null;
  comments: string[];
  raw: string;
}

export interface ParsedCapture {
  events: CapturedEvent[];
  /** Complete blocks without data do not dispatch, but can contain comments or control fields. */
  auxiliary: string[];
  trailing: string;
}

/** Parse dispatched events only; an unterminated final block is reported, not dispatched. */
export function parseEventStream(input: string): ParsedCapture {
  const text = input.replace(/^\uFEFF/, '');
  const lines = text.match(/[^\r\n]*(?:\r\n|\r|\n|$)/g)?.filter(Boolean) ?? [];
  const events: CapturedEvent[] = [];
  const auxiliary: string[] = [];
  let data: string[] = [];
  let type = '';
  let id = '';
  let retry: string | null = null;
  let comments: string[] = [];
  let raw = '';
  let hasData = false;
  for (const part of lines) {
    const line = part.replace(/(?:\r\n|\r|\n)$/, '');
    const terminated = part.length !== line.length;
    if (!terminated) {
      raw += part;
      break;
    }
    raw += part;
    if (line === '') {
      if (hasData)
        events.push({ type: type || 'message', data: data.join('\n'), id, retry, comments, raw });
      else if (raw.trim()) auxiliary.push(raw);
      data = [];
      type = '';
      comments = [];
      raw = '';
      hasData = false;
      continue;
    }
    if (line.startsWith(':')) {
      comments.push(line.slice(1));
      continue;
    }
    const colon = line.indexOf(':');
    const field = colon < 0 ? line : line.slice(0, colon);
    let value = colon < 0 ? '' : line.slice(colon + 1);
    if (value.startsWith(' ')) value = value.slice(1);
    if (field === 'data') {
      data.push(value);
      hasData = true;
    } else if (field === 'event') type = value;
    else if (field === 'id' && !value.includes('\0')) id = value;
    else if (field === 'retry' && /^[0-9]+$/.test(value)) retry = value;
  }
  return { events, auxiliary, trailing: raw };
}

/** Extract only recognized text deltas; unsupported payloads do not imply empty model output. */
export function textDelta(data: string): string {
  if (data === '[DONE]') return '';
  try {
    const value: unknown = JSON.parse(data);
    if (!value || typeof value !== 'object') return '';
    const obj = value as Record<string, unknown>;
    if (obj.type === 'content_block_delta' && obj.delta && typeof obj.delta === 'object') {
      const delta = obj.delta as Record<string, unknown>;
      if (delta.type === 'text_delta' && typeof delta.text === 'string') return delta.text;
    }
    if (obj.type === 'response.output_text.delta' && typeof obj.delta === 'string')
      return obj.delta;
    if (Array.isArray(obj.choices)) {
      const choices = obj.choices.filter(
        (choice: unknown): choice is Record<string, unknown> =>
          !!choice && typeof choice === 'object',
      );
      const choice =
        choices.find((item) => item.index === 0) ??
        choices.find((item) => item.index === undefined);
      const delta = choice?.delta;
      if (!delta || typeof delta !== 'object') return '';
      const content = (delta as Record<string, unknown>).content;
      return typeof content === 'string' ? content : '';
    }
  } catch {
    /* data need not be JSON */
  }
  return '';
}
