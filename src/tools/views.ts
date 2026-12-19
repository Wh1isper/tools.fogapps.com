import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { Locale } from '../i18n/locale';
import type { ToolId } from './registry';

// Keep metadata independent of React so the static renderer can consume the registry.
// Every registered route must have an entry here; each import forms a route-level chunk.
export const TOOL_VIEWS: Record<ToolId, LazyExoticComponent<ComponentType<{ locale: Locale }>>> = {
  base64: lazy(() =>
    import('../components/Base64Tool').then((module) => ({ default: module.Base64Tool })),
  ),
  jwt: lazy(() =>
    import('../components/jwt/JwtTool').then((module) => ({ default: module.JwtTool })),
  ),
  sse: lazy(() => import('../components/SseTool')),
  'prompt-diff': lazy(() => import('../components/PromptDiffTool')),
  data: lazy(() => import('../components/DataTool')),
  time: lazy(() => import('../components/TimeTool')),
  ids: lazy(() => import('../components/IdsTool')),
  schema: lazy(() => import('../components/SchemaTool')),
  trace: lazy(() => import('../components/TraceTool')),
  mcp: lazy(() => import('../components/McpTool')),
  tokenizer: lazy(() => import('../components/TokenizerTool')),
  messages: lazy(() => import('../components/MessagesTool')),
};
