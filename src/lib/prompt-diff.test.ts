import { expect, test } from 'vitest';
import { PromptDiffError, comparePrompts, formatChange } from './prompt-diff';

test('line diff identifies additions and removals', () => {
  const result = comparePrompts('first\nold\n', 'first\nnew\n', 'line', false);
  expect(result.added).toBe(1);
  expect(result.removed).toBe(1);
  expect(result.changes.some((c) => c.added && c.value === 'new\n')).toBe(true);
});

test('word diff handles Chinese and whitespace modes', () => {
  const changed = comparePrompts('你好世界', '你好朋友', 'word', false);
  expect(changed.added).toBeGreaterThan(0);
  expect(changed.removed).toBeGreaterThan(0);
  expect(comparePrompts('a  b', 'a b', 'word', true).added).toBe(0);
  expect(comparePrompts('a  b', 'a b', 'word', false).added).toBeGreaterThan(0);
  expect(comparePrompts('  hello\n', 'hello\n', 'line', true).added).toBe(0);
});

test('empty and oversized inputs are handled', () => {
  expect(comparePrompts('', '', 'line', false).added).toBe(0);
  try {
    comparePrompts('x'.repeat(400001), '', 'word', false);
    throw new Error('Expected PromptDiffError');
  } catch (err) {
    expect(err).toBeInstanceOf(PromptDiffError);
    if (err instanceof PromptDiffError) {
      expect(err.code).toBe('inputTooLarge');
      expect(err.message).toContain('400,000');
    }
  }
});

test('renders and copies changed lines separately even without a trailing newline', () => {
  const diff = comparePrompts('same\nold\na', 'same\nnew\nb', 'line', false);
  expect(diff.changes.map((c) => formatChange(c, 'line')).join('')).toBe(
    '  same\n- old\n- a\n+ new\n+ b\n',
  );
});
