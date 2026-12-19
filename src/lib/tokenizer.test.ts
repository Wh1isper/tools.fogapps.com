import { describe, expect, it } from 'vitest';
import { describeBytes, MAX_INPUT_BYTES, MAX_PIECES, tokenize } from './tokenizer';

describe('tokenizer', () => {
  // OpenAI Cookbook: examples/How_to_count_tokens_with_tiktoken.ipynb
  it('matches published cl100k and o200k token IDs and pieces', async () => {
    const result = await tokenize('antidisestablishmentarianism');
    expect(result.cl100k_base.ids).toEqual([519, 85342, 34500, 479, 8997, 2191]);
    expect(result.o200k_base.ids).toEqual([493, 129901, 376, 160388, 21203, 2367]);
    expect(result.o200k_base.pieces.map((p) => p.text)).toEqual([
      'ant',
      'idis',
      'est',
      'ablishment',
      'arian',
      'ism',
    ]);
  });
  it('shows split Unicode as exact byte fragments without replacement characters', async () => {
    const result = await tokenize('お誕生日おめでとう');
    expect(result.cl100k_base.ids).toEqual([
      33334, 45918, 243, 21990, 9080, 33334, 62004, 16556, 78699,
    ]);
    expect(result.o200k_base.ids).toEqual([8930, 9697, 243, 128225, 8930, 17693, 4344, 48669]);
    expect(result.cl100k_base.pieces.slice(1, 3).map((p) => p.text)).toEqual([
      '\\xe8\\xaa',
      '\\x95',
    ]);
    expect(result.cl100k_base.pieces.every((p) => !p.text.includes('�'))).toBe(true);
    expect(describeBytes(new Uint8Array([0x20, 0x0a])).text).toBe('·↵\n');
  });
  it('treats special token spellings as ordinary text', async () => {
    const result = await tokenize('hello <|endoftext|>');
    expect(result.cl100k_base.ids).not.toContain(100257);
    expect(result.o200k_base.ids).not.toContain(199999);
  });
  it('handles empty input and limits displayed pieces', async () => {
    const empty = await tokenize('');
    expect(empty.cl100k_base.ids).toEqual([]);
    const result = await tokenize('a '.repeat(400));
    expect(result.cl100k_base.ids.length).toBeGreaterThan(MAX_PIECES);
    expect(result.cl100k_base.pieces).toHaveLength(MAX_PIECES);
  });
  it('accepts a multilingual agent prompt larger than the previous 12 KB cap', async () => {
    const text = '请检查这个方案，并给出具体建议。 Review the design.\n'.repeat(300);
    expect(new TextEncoder().encode(text).length).toBeGreaterThan(12_000);
    const result = await tokenize(text);
    expect(result.cl100k_base.ids.length).toBeGreaterThan(0);
    expect(result.o200k_base.ids.length).toBeGreaterThan(0);
  });
  it('guards by UTF-8 bytes before encoding', async () => {
    await expect(tokenize('你'.repeat(Math.floor(MAX_INPUT_BYTES / 3) + 1))).rejects.toThrow(
      'byte limit',
    );
  });
});
