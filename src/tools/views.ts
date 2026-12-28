import type { ComponentType } from 'react';
import type { LocaleId } from '../i18n/locale';
import type { AppMessages } from '../i18n/messages/en';
import type { ToolId } from './registry';

export interface ToolViewProps {
  locale: LocaleId;
  messages: AppMessages;
  onNavigate: (tool: ToolId) => void;
}

export type ToolViewComponent = ComponentType<ToolViewProps>;
export type ToolLoader = () => Promise<{ default: ToolViewComponent }>;

// Keep metadata independent of React so the static renderer can consume the registry.
// Every registered route must have an entry here; each import forms a route-level chunk.
export const TOOL_LOADERS: Record<ToolId, ToolLoader> = {
  base64: () =>
    import('../components/Base64Tool').then((module) => ({ default: module.Base64Tool })),
  jwt: () => import('../components/jwt/JwtTool').then((module) => ({ default: module.JwtTool })),
  sse: () => import('../components/SseTool'),
  'prompt-diff': () => import('../components/PromptDiffTool'),
  data: () => import('../components/DataTool'),
  time: () => import('../components/TimeTool'),
  ids: () => import('../components/IdsTool'),
  schema: () => import('../components/SchemaTool'),
  trace: () => import('../components/TraceTool'),
  mcp: () => import('../components/McpTool'),
  tokenizer: () => import('../components/TokenizerTool'),
  messages: () => import('../components/MessagesTool'),
};
