import { Tiktoken, type TiktokenBPE } from 'js-tiktoken/lite';
import cl100k from 'js-tiktoken/ranks/cl100k_base';
import o200k from 'js-tiktoken/ranks/o200k_base';
export { MAX_INPUT_BYTES, MAX_PIECES } from './tokenizer-shared';
import { MAX_INPUT_BYTES, MAX_PIECES } from './tokenizer-shared';
export type { EncodingResult, TokenizerResult } from './tokenizer-shared';
import type { TokenizerResult } from './tokenizer-shared';

export type EncodingName = 'cl100k_base' | 'o200k_base';

interface EncoderEntry {
  encoder: Tiktoken;
  rankBlocks: { start: number; tokens: string[] }[];
  bytes: Map<number, Uint8Array>;
}

const encoders = new Map<EncodingName, EncoderEntry>();
function getEncoder(name: EncodingName): EncoderEntry {
  const cached = encoders.get(name);
  if (cached) return cached;
  const ranks: TiktokenBPE = name === 'cl100k_base' ? cl100k : o200k;
  const rankBlocks = ranks.bpe_ranks
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [, offset, ...tokens] = line.split(' ');
      return { start: Number(offset), tokens };
    });
  const entry = {
    encoder: new Tiktoken(ranks),
    rankBlocks,
    bytes: new Map<number, Uint8Array>(),
  };
  encoders.set(name, entry);
  return entry;
}

// Retain rank blocks and decode only displayed token bytes, once per ID.
function bytesForId(entry: EncoderEntry, id: number): Uint8Array {
  const cached = entry.bytes.get(id);
  if (cached) return cached;
  const block = entry.rankBlocks.find(
    ({ start, tokens }) => id >= start && id < start + tokens.length,
  );
  if (!block) throw new Error(`Missing token bytes: ${id}`);
  const raw = atob(block.tokens[id - block.start]);
  const bytes = Uint8Array.from(raw, (character) => character.charCodeAt(0));
  entry.bytes.set(id, bytes);
  return bytes;
}

export function describeBytes(bytes: Uint8Array): {
  text: string;
  fragment: boolean;
} {
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    // Make whitespace and control characters visible without changing the source bytes.
    return {
      text: text
        .replace(/\n/g, '↵\n')
        .replace(/\r/g, '␍')
        .replace(/\t/g, '⇥')
        .replace(/ /g, '·')
        .replace(
          /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g,
          (c) => `\\x${c.charCodeAt(0).toString(16).padStart(2, '0')}`,
        ),
      fragment: false,
    };
  } catch {
    return {
      text: Array.from(bytes, (byte) => `\\x${byte.toString(16).padStart(2, '0')}`).join(''),
      fragment: true,
    };
  }
}

export async function tokenize(text: string): Promise<TokenizerResult> {
  if (new TextEncoder().encode(text).length > MAX_INPUT_BYTES)
    throw new Error('Input exceeds the byte limit');
  const names: EncodingName[] = ['cl100k_base', 'o200k_base'];
  const entries = await Promise.all(
    names.map(async (name) => {
      const entry = getEncoder(name);
      // Empty allowed and disallowed lists make special-looking strings ordinary text.
      const ids = entry.encoder.encode(text, [], []);
      const shownIds = ids.slice(0, MAX_PIECES);
      const pieces = shownIds.map((id) => {
        const value = bytesForId(entry, id);
        return { id, ...describeBytes(value) };
      });
      return [name, { ids, pieces }] as const;
    }),
  );
  return Object.fromEntries(entries) as unknown as TokenizerResult;
}
