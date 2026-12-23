export type ToolId =
  | 'base64'
  | 'jwt'
  | 'sse'
  | 'prompt-diff'
  | 'data'
  | 'time'
  | 'ids'
  | 'schema'
  | 'trace'
  | 'mcp'
  | 'tokenizer'
  | 'messages';

export type ToolCategory = 'encoding' | 'data' | 'time' | 'streaming' | 'ai';

export const TOOL_CATEGORIES: readonly ToolCategory[] = [
  'encoding',
  'data',
  'time',
  'streaming',
  'ai',
] as const;

export type ToolAccent = 'mint' | 'sky' | 'tangerine' | 'lavender';

export interface ToolDefinition {
  id: ToolId;
  category: ToolCategory;
  index: string;
  path: `/${ToolId}`;
  accent: ToolAccent;
  rfcBadge: string;
  /** Protocol/technical search keywords shared across all locales. */
  keywords: readonly string[];
}

/**
 * Declarative structural tool registry. Adding a future tool requires one entry here,
 * a lazy loader in src/tools/views.ts, and localized copy in src/i18n/messages/*.ts.
 */
export const TOOL_REGISTRY: readonly ToolDefinition[] = [
  {
    id: 'base64',
    category: 'encoding',
    index: '01',
    path: '/base64',
    accent: 'mint',
    rfcBadge: 'RFC 4648',
    keywords: ['base64', 'base64url', 'rfc4648', 'utf8', 'hex', 'data url', 'mime', 'pem'],
  },
  {
    id: 'jwt',
    category: 'encoding',
    index: '02',
    path: '/jwt',
    accent: 'sky',
    rfcBadge: 'RFC 7515-7519',
    keywords: [
      'jwt',
      'jws',
      'jwe',
      'jwk',
      'jwks',
      'jose',
      'pem',
      'hs256',
      'rs256',
      'es256',
      'eddsa',
      'ecdh',
      'thumbprint',
    ],
  },
  {
    id: 'sse',
    category: 'streaming',
    index: '03',
    path: '/sse',
    accent: 'lavender',
    rfcBadge: 'WHATWG SSE',
    keywords: ['sse', 'eventsource', 'stream', 'openai', 'anthropic'],
  },
  {
    id: 'prompt-diff',
    category: 'ai',
    index: '04',
    path: '/prompt-diff',
    accent: 'tangerine',
    rfcBadge: 'TEXT DIFF',
    keywords: ['diff', 'prompt', 'compare', 'text'],
  },
  {
    id: 'data',
    category: 'data',
    index: '05',
    path: '/data',
    accent: 'mint',
    rfcBadge: 'STRUCTURED DATA',
    keywords: ['json', 'yaml', 'toml', 'config', 'diff'],
  },
  {
    id: 'time',
    category: 'time',
    index: '06',
    path: '/time',
    accent: 'sky',
    rfcBadge: 'UNIX / CRON',
    keywords: ['timestamp', 'unix', 'iso', 'cron', 'schedule', 'dst', 'iana', 'utc'],
  },
  {
    id: 'ids',
    category: 'time',
    index: '07',
    path: '/ids',
    accent: 'lavender',
    rfcBadge: 'UUID / ULID',
    keywords: ['uuid', 'uuidv4', 'uuidv7', 'ulid', 'nanoid', 'guid'],
  },
  {
    id: 'schema',
    category: 'data',
    index: '08',
    path: '/schema',
    accent: 'tangerine',
    rfcBadge: 'PYDANTIC V2',
    keywords: ['json schema', 'pydantic', 'python', 'basemodel', 'typing', 'validator'],
  },
  {
    id: 'trace',
    category: 'streaming',
    index: '09',
    path: '/trace',
    accent: 'sky',
    rfcBadge: 'JSONL',
    keywords: ['trace', 'logs', 'json', 'jsonl', 'span', 'openai', 'anthropic'],
  },
  {
    id: 'mcp',
    category: 'streaming',
    index: '10',
    path: '/mcp',
    accent: 'mint',
    rfcBadge: 'JSON-RPC',
    keywords: ['mcp', 'model context protocol', 'jsonl', 'rpc', 'json-rpc'],
  },
  {
    id: 'tokenizer',
    category: 'ai',
    index: '11',
    path: '/tokenizer',
    accent: 'sky',
    rfcBadge: 'BPE',
    keywords: ['tokenizer', 'tiktoken', 'cl100k_base', 'o200k_base', 'bpe', 'llm'],
  },
  {
    id: 'messages',
    category: 'ai',
    index: '12',
    path: '/messages',
    accent: 'lavender',
    rfcBadge: 'LLM API',
    keywords: ['llm', 'openai', 'responses', 'anthropic', 'claude', 'gemini', 'generatecontent', 'rosetta'],
  },
] as const;

const TOOL_BY_ID = new Map<string, ToolDefinition>(TOOL_REGISTRY.map((tool) => [tool.id, tool]));

export function isToolId(value: string | null | undefined): value is ToolId {
  return Boolean(value && TOOL_BY_ID.has(value));
}

export function findToolById(id: string | null | undefined): ToolDefinition | undefined {
  return id ? TOOL_BY_ID.get(id) : undefined;
}

export function findToolByPath(pathname: string): ToolDefinition | undefined {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (!normalized.startsWith('/')) return undefined;
  return TOOL_BY_ID.get(normalized.slice(1));
}
