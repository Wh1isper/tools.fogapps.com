import { expect, test } from 'vitest';
import { parseEventStream, textDelta } from './sse';

test('parses CRLF, multiline data, comments, persistent id and retry', () => {
  const parsed = parseEventStream(
    '\uFEFF: hello\r\nid: 42\r\nretry: 2000\r\nevent: token\r\ndata: one\r\ndata: two\r\n\r\ndata:\r\n\r\n',
  );
  expect(parsed.events).toHaveLength(2);
  expect(parsed.events[0]).toMatchObject({
    type: 'token',
    data: 'one\ntwo',
    id: '42',
    retry: '2000',
    comments: [' hello'],
  });
  expect(parsed.events[1]).toMatchObject({ type: 'message', data: '', id: '42', retry: '2000' });
});

test('does not dispatch an incomplete final event and ignores invalid fields', () => {
  const parsed = parseEventStream(
    'id: valid\nretry: 5\n\nid: bad\0id\nretry: -1\ndata: ok\n\ndata: unfinished\n',
  );
  expect(parsed.events).toHaveLength(1);
  expect(parsed.auxiliary).toEqual(['id: valid\nretry: 5\n\n']);
  expect(parsed.events[0]).toMatchObject({ data: 'ok', id: 'valid', retry: '5' });
  expect(parsed.trailing).toBe('data: unfinished\n');
});

test('extracts common text deltas only', () => {
  expect(textDelta('{"choices":[{"delta":{"content":"Hello"}}]}')).toBe('Hello');
  expect(
    textDelta('{"type":"content_block_delta","delta":{"type":"text_delta","text":"你好"}}'),
  ).toBe('你好');
  expect(textDelta('{"type":"response.output_text.delta","delta":"!"}')).toBe('!');
  expect(
    textDelta(
      '{"choices":[{"index":1,"delta":{"content":"wrong"}},{"index":0,"delta":{"content":"right"}}]}',
    ),
  ).toBe('right');
  expect(textDelta('{"choices":[{"index":1,"delta":{"content":"wrong"}}]}')).toBe('');
  expect(textDelta('[DONE]')).toBe('');
  expect(textDelta('{invalid')).toBe('');
});
