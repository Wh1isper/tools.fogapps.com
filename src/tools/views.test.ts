import { expect, test } from 'vitest';
import { TOOL_REGISTRY } from './registry';
import { TOOL_LOADERS } from './views';

test('TOOL_LOADERS matches TOOL_REGISTRY 1:1 with callable lazy loaders', () => {
  const registryIds = TOOL_REGISTRY.map((tool) => tool.id).sort();
  const loaderIds = Object.keys(TOOL_LOADERS).sort();
  expect(loaderIds).toEqual(registryIds);
  for (const id of registryIds) {
    expect(typeof TOOL_LOADERS[id]).toBe('function');
  }
});
