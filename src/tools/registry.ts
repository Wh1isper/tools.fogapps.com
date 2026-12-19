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
export const CATEGORY_LABELS: Record<ToolCategory, { en: string; zh: string }> = {
  encoding: { en: 'Encoding & tokens', zh: '编码与令牌' },
  data: { en: 'Data & schemas', zh: '数据与模型' },
  time: { en: 'Time & IDs', zh: '时间与标识' },
  streaming: { en: 'Streams & traces', zh: '流与追踪' },
  ai: { en: 'AI tooling', zh: 'AI 工具' },
};
export type ToolAccent = 'mint' | 'sky' | 'tangerine' | 'lavender';

export interface ToolDefinition {
  id: ToolId;
  category: ToolCategory;
  index: string;
  path: string;
  accent: ToolAccent;
  rfcBadge: string;
  title: { en: string; zh: string };
  navLabel: { en: string; zh: string };
  shortDescription: { en: string; zh: string };
  highlights: { en: readonly string[]; zh: readonly string[] };
  keywords: readonly string[];
  metaTitle: { en: string; zh: string };
  metaDescription: { en: string; zh: string };
}

/**
 * Declarative tool registry. Adding a future tool only requires one entry here
 * and a matching lazy import in views.ts.
 */
function tool(
  entry: Omit<ToolDefinition, 'path' | 'metaTitle' | 'metaDescription'>,
): ToolDefinition {
  return {
    ...entry,
    path: `/${entry.id}`,
    metaTitle: {
      en: `${entry.title.en} — tools.fogapps.com`,
      zh: `${entry.title.zh} — tools.fogapps.com`,
    },
    metaDescription: entry.shortDescription,
  };
}

export const TOOL_REGISTRY: readonly ToolDefinition[] = [
  {
    id: 'base64',
    category: 'encoding',
    index: '01',
    path: '/base64',
    accent: 'mint',
    rfcBadge: 'RFC 4648',
    title: {
      en: 'Base64 Workbench',
      zh: 'Base64 编解码工作台',
    },
    navLabel: {
      en: 'Base64',
      zh: 'Base64',
    },
    shortDescription: {
      en: 'Encode or decode text, hex, files and Data URLs. Switch between standard Base64 and Base64URL.',
      zh: '在文本、十六进制、文件和 Data URL 之间编解码，支持标准 Base64 和 Base64URL。',
    },
    highlights: {
      en: ['Standard & URL-Safe', 'UTF-8 & Hex Bytes', 'File & Data URL'],
      zh: ['标准 / URL 安全', 'UTF-8 与十六进制', '文件与 Data URL'],
    },
    keywords: [
      'base64',
      'base64url',
      'rfc4648',
      'utf8',
      'hex',
      'file',
      'data url',
      'mime',
      'pem',
      '编码',
      '解码',
    ],
    metaTitle: {
      en: 'Base64 Workbench — tools.fogapps.com',
      zh: 'Base64 编解码工作台 — tools.fogapps.com',
    },
    metaDescription: {
      en: 'Local-only RFC 4648 Base64 & Base64URL workbench for UTF-8 text, Hex bytes, files, and Data URLs.',
      zh: '纯本地运行的 RFC 4648 Base64 / Base64URL 工具，支持 UTF-8 文本、十六进制字节、文件与 Data URL。',
    },
  },
  {
    id: 'jwt',
    category: 'encoding',
    index: '02',
    path: '/jwt',
    accent: 'sky',
    rfcBadge: 'RFC 7515-7519',
    title: {
      en: 'JWT & JOSE Workbench',
      zh: 'JWT 与 JOSE 工作台',
    },
    navLabel: {
      en: 'JWT',
      zh: 'JWT',
    },
    shortDescription: {
      en: 'Inspect, sign and verify JWS, encrypt or decrypt JWE, and convert keys between PEM and JWK.',
      zh: '解析、签发和验证 JWS，加解密 JWE，生成密钥或在 PEM 与 JWK 之间转换。',
    },
    highlights: {
      en: ['JWS Verify & Sign', 'JWE Encrypt & Decrypt', 'Key & JWK Studio'],
      zh: ['JWS 验签与签发', 'JWE 加密与解密', '密钥与 JWK 工坊'],
    },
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
      '令牌',
      '验签',
      '加密',
    ],
    metaTitle: {
      en: 'JWT & JOSE Workbench — tools.fogapps.com',
      zh: 'JWT 与 JOSE 工作台 — tools.fogapps.com',
    },
    metaDescription: {
      en: 'Local-only RFC-compliant JWT, JWS, JWE, and JWK workbench powered by browser Web Crypto.',
      zh: '纯本地、遵循 RFC 标准的 JWT / JWS / JWE / JWK 工作台，基于浏览器 Web Crypto 实现。',
    },
  },
  {
    id: 'sse',
    category: 'streaming',
    index: '03',
    path: '/sse',
    accent: 'lavender',
    rfcBadge: 'WHATWG SSE',
    title: { en: 'SSE Stream Viewer', zh: 'SSE 流查看器' },
    navLabel: { en: 'SSE', zh: 'SSE' },
    shortDescription: {
      en: 'Replay an SSE capture event by event and reconstruct streamed text from OpenAI or Anthropic.',
      zh: '逐条回放 SSE 记录，从 OpenAI 或 Anthropic 的流式响应中还原文本。',
    },
    highlights: {
      en: ['Event timeline', 'Local replay', 'Text deltas'],
      zh: ['事件时间线', '本地回放', '文本增量'],
    },
    keywords: ['sse', 'eventsource', 'stream', '事件流'],
    metaTitle: {
      en: 'SSE Stream Viewer — tools.fogapps.com',
      zh: 'SSE 流查看器 — tools.fogapps.com',
    },
    metaDescription: {
      en: 'Inspect and replay captured server-sent event streams locally in your browser.',
      zh: '在浏览器本地查看并回放捕获的服务端事件流。',
    },
  },
  {
    id: 'prompt-diff',
    category: 'ai',
    index: '04',
    path: '/prompt-diff',
    accent: 'tangerine',
    rfcBadge: 'TEXT DIFF',
    title: { en: 'Prompt Diff', zh: '提示词对比' },
    navLabel: { en: 'Prompt Diff', zh: '提示词对比' },
    shortDescription: {
      en: 'Compare prompts or other text by line or word with local highlighting.',
      zh: '在本地按行或按词比较提示词及其他文本，突出显示差异。',
    },
    highlights: {
      en: ['Line & word diff', 'Whitespace controls', 'Copy results'],
      zh: ['行与词对比', '空白控制', '复制结果'],
    },
    keywords: ['diff', 'prompt', 'compare', 'text', '提示词', '对比'],
    metaTitle: { en: 'Prompt Diff — tools.fogapps.com', zh: '提示词对比 — tools.fogapps.com' },
    metaDescription: {
      en: 'Compare prompt and text changes by line or word locally in your browser.',
      zh: '在浏览器本地按行或按词对比提示词和文本变化。',
    },
  },
  tool({
    id: 'data',
    category: 'data',
    index: '05',
    accent: 'mint',
    rfcBadge: 'STRUCTURED DATA',
    title: { en: 'JSON, YAML & TOML Converter', zh: 'JSON、YAML、TOML 互转' },
    navLabel: { en: 'Data Converter', zh: '格式转换' },
    shortDescription: {
      en: 'Convert JSON, YAML and TOML, or compare two documents to see exactly which values changed.',
      zh: '在 JSON、YAML 和 TOML 之间转换。也可以贴入两份配置，逐项对比改动。',
    },
    highlights: {
      en: ['Format', 'Minify JSON', 'Compare values'],
      zh: ['格式化', '压缩 JSON', '逐项对比'],
    },
    keywords: ['config', 'diff', '配置', '比较', '美化'],
  }),
  tool({
    id: 'time',
    category: 'time',
    index: '06',
    accent: 'sky',
    rfcBadge: 'UNIX / CRON',
    title: { en: 'Timestamps & Cron', zh: '时间戳与 Cron' },
    navLabel: { en: 'Time & Cron', zh: '时间与 Cron' },
    shortDescription: {
      en: 'Convert Unix timestamps to local time or see when a cron job will run in another time zone.',
      zh: '把时间戳换算成当地时间，或查看定时任务在指定时区接下来的执行时间。',
    },
    highlights: {
      en: ['Unix time', 'ISO 8601', 'Time zones'],
      zh: ['Unix 时间戳', 'ISO 8601', '时区换算'],
    },
    keywords: ['timestamp', 'schedule', 'dst', '日期', '毫秒', '夏令时', '定时'],
  }),
  tool({
    id: 'ids',
    category: 'time',
    index: '07',
    accent: 'lavender',
    rfcBadge: 'UUID / ULID',
    title: { en: 'ID Generator & Inspector', zh: 'ID 生成与解析' },
    navLabel: { en: 'IDs', zh: '标识符' },
    shortDescription: {
      en: 'Generate UUIDs, ULIDs or NanoIDs in batches. Check formats and read timestamps from UUID v7 and ULID.',
      zh: '批量生成 UUID、ULID 和 NanoID，检查格式并读取 UUID v7 或 ULID 中的时间戳。',
    },
    highlights: { en: ['UUID v4 & v7', 'ULID', 'NanoID'], zh: ['UUID v4 / v7', 'ULID', 'NanoID'] },
    keywords: ['guid', 'random', '随机', '唯一标识符'],
  }),
  tool({
    id: 'schema',
    category: 'data',
    index: '08',
    accent: 'tangerine',
    rfcBadge: 'PYDANTIC V2',
    title: { en: 'JSON Schema ↔ Pydantic', zh: 'JSON Schema 与 Pydantic 互转' },
    navLabel: { en: 'Schema', zh: '模型转换' },
    shortDescription: {
      en: 'Turn a JSON Schema into a Pydantic v2 model or extract a schema from static Python declarations.',
      zh: '用 JSON Schema 生成 Pydantic 模型，或从 Python 类声明中提取字段和约束。',
    },
    highlights: {
      en: ['Nested models', 'Aliases', 'Field constraints'],
      zh: ['嵌套模型', '字段别名', '字段约束'],
    },
    keywords: ['python', 'basemodel', 'typing', 'validator', '类型'],
  }),
  tool({
    id: 'trace',
    category: 'streaming',
    index: '09',
    accent: 'sky',
    rfcBadge: 'JSONL',
    title: { en: 'Agent Trace Viewer', zh: 'Agent 轨迹查看器' },
    navLabel: { en: 'Agent Trace', zh: 'Agent 轨迹' },
    shortDescription: {
      en: 'Follow a conversation through tool calls, results and spans. Filter errors and inspect reported usage.',
      zh: '沿着对话记录查看每次工具调用的参数和结果，筛选报错，核对耗时与用量。',
    },
    highlights: { en: ['Tool calls', 'Spans', 'Usage'], zh: ['工具调用', 'Span', '用量'] },
    keywords: ['logs', 'json', 'openai', 'anthropic', '日志', '调试', '追踪'],
  }),
  tool({
    id: 'mcp',
    category: 'streaming',
    index: '10',
    accent: 'mint',
    rfcBadge: 'JSON-RPC',
    title: { en: 'MCP Log Inspector', zh: 'MCP 日志检查器' },
    navLabel: { en: 'MCP Logs', zh: 'MCP 日志' },
    shortDescription: {
      en: 'Inspect recorded MCP traffic. Match requests to replies and tell tool errors from protocol errors.',
      zh: '导入 MCP 记录，按 ID 配对请求和响应，分辨是工具执行失败还是协议报错。',
    },
    highlights: {
      en: ['tools/list', 'tools/call', 'Input schemas'],
      zh: ['tools/list', 'tools/call', '参数定义'],
    },
    keywords: ['model context protocol', 'jsonl', 'rpc', '日志', '工具定义'],
  }),
  tool({
    id: 'tokenizer',
    category: 'ai',
    index: '11',
    accent: 'sky',
    rfcBadge: 'BPE',
    title: { en: 'Token Counter', zh: 'Token 计数与分词' },
    navLabel: { en: 'Tokenizer', zh: '分词器' },
    shortDescription: {
      en: 'Compare cl100k_base and o200k_base token counts and see how each encoding splits the same text.',
      zh: '输入同一段提示词，对比 cl100k_base 和 o200k_base 的切分方式、Token 数量和 ID。',
    },
    highlights: {
      en: ['Token IDs', 'UTF-8 bytes', 'Compare'],
      zh: ['Token ID', 'UTF-8 字节', '编码对比'],
    },
    keywords: ['tokenizer', 'tiktoken', 'llm', '分词', '计数'],
  }),
  tool({
    id: 'messages',
    category: 'ai',
    index: '12',
    accent: 'lavender',
    rfcBadge: 'LLM API',
    title: { en: 'LLM Request Converter', zh: '大模型请求格式转换' },
    navLabel: { en: 'LLM Requests', zh: '请求格式转换' },
    shortDescription: {
      en: 'Convert requests between OpenAI Chat Completions, Responses, Anthropic Messages and Gemini SDK formats.',
      zh: '在 OpenAI Chat Completions、Responses、Anthropic Messages 和 Gemini SDK 之间转换请求格式。',
    },
    highlights: {
      en: ['Text', 'Tool calls', 'Field checks'],
      zh: ['文本', '工具调用', '字段检查'],
    },
    keywords: ['llm', 'claude', 'generatecontent', 'rosetta', '协议互转'],
  }),
] as const;

export function findToolByPath(pathname: string): ToolDefinition | undefined {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return TOOL_REGISTRY.find((tool) => tool.path === normalized);
}
