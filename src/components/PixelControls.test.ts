import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { filterComboboxOptions } from './PixelControls';

function collectTsxFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsxFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.tsx')) {
      results.push(full);
    }
  }
  return results.sort();
}

describe('PixelControls combobox filtering and native control unification', () => {
  test('filterComboboxOptions prioritizes prefix matches, supports substring matches, and respects limit', () => {
    const zones = [
      'UTC',
      'America/New_York',
      'Asia/Shanghai',
      'Asia/Tokyo',
      'Europe/London',
      'Pacific/Auckland',
    ];

    expect(filterComboboxOptions(zones, '', 3)).toEqual([
      'UTC',
      'America/New_York',
      'Asia/Shanghai',
    ]);
    expect(filterComboboxOptions(zones, 'asia')).toEqual(['Asia/Shanghai', 'Asia/Tokyo']);
    expect(filterComboboxOptions(zones, 'SHANG')).toEqual(['Asia/Shanghai']);
    expect(filterComboboxOptions(zones, 'NonExistent/Zone')).toEqual([]);
  });

  test('the unfiltered menu includes time zones beyond the first screen', () => {
    const zones = ['UTC', ...Intl.supportedValuesOf('timeZone')];
    expect(filterComboboxOptions(zones, '')).toEqual(zones);
    expect(filterComboboxOptions(zones, 'America/')).toEqual(
      zones.filter((zone) => zone.startsWith('America/')),
    );
  });

  test('all UI files use PixelSelect, PixelCombobox, and PixelCheckbox instead of raw native controls', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const controlsFile = path.resolve(srcDir, 'components/PixelControls.tsx');
    const files = collectTsxFiles(srcDir);

    for (const file of files) {
      if (file === controlsFile) continue;
      const content = fs.readFileSync(file, 'utf8');
      const rel = path.relative(process.cwd(), file);
      expect(content, `${rel} must use PixelSelect instead of native <select>`).not.toMatch(
        /<select\b/,
      );
      expect(content, `${rel} must use PixelCombobox instead of native <datalist>`).not.toMatch(
        /<datalist\b/,
      );
      expect(
        content,
        `${rel} must use PixelCheckbox instead of raw checkbox input`,
      ).not.toMatch(/type=["']checkbox["']/);
    }
  });
});
