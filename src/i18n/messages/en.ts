import type { ToolCategory, ToolId } from '../../tools/registry';
import enAi from '../workbenches/ai/en';
import type { AiWorkbenchMessages } from '../workbenches/ai/types';
import enCore from '../workbenches/core/en';
import type { CoreWorkbenchMessages } from '../workbenches/core/types';
import enCrypto from '../workbenches/crypto/en';
import type { CryptoWorkbenchMessages } from '../workbenches/crypto/types';

export interface ToolCatalogCopy {
  title: string;
  navLabel: string;
  shortDescription: string;
  metaTitle: string;
  metaDescription: string;
  highlights: readonly [string, string, string];
  /** Substantive localized capability bullets rendered in static pre-JS SEO pages. */
  capabilities: readonly string[];
  /** Localized search keywords (merged with shared protocol keywords from registry). */
  searchTerms: readonly string[];
}

/**
 * Domain-structured i18n dictionary schema for tools.fogapps.com.
 * `ShellMessages` covers the shared shell, hub, categories, tool catalog/SEO metadata, PWA, and errors.
 * `AppMessages` composes `ShellMessages` with all 12 tool workbench namespaces so each locale loads
 * as one self-contained lazy chunk without cross-locale bundling.
 */
export type WorkbenchMessages = CoreWorkbenchMessages & AiWorkbenchMessages & CryptoWorkbenchMessages;

export interface ShellMessages {
  seo: {
    siteTitle: string;
    siteDescription: string;
    ogTitle: string;
    ogDescription: string;
    twitterDescription: string;
  };
  nav: {
    skipToContent: string;
    allTools: string;
    chooseTool: string;
    toolNavigation: string;
    localOnly: string;
    localOnlyTitle: string;
    languageLabel: string;
    followBrowser: string;
    loadError: string;
    retry: string;
    loading: string;
  };
  hub: {
    headline: string;
    description: string;
    filterPlaceholder: string;
    filterClear: string;
    noMatches: string;
    countLabel: string;
    quickAccess: string;
    favorites: string;
    recent: string;
    availableTools: string;
    addFavorite: string;
    removeFavorite: string;
    openTool: string;
    staticRuntimeNote: string;
    staticJwtRuntimeNote: string;
  };
  categories: Record<ToolCategory, string>;
  tools: Record<ToolId, ToolCatalogCopy>;
  pwa: {
    install: string;
    installIos: string;
    iosGuideRegion: string;
    iosGuideTitle: string;
    iosGuideBody: string;
    close: string;
    updateReady: string;
  };
  errorBoundary: {
    badge: string;
    offlineTitle: string;
    onlineTitle: string;
    offlineBody: string;
    onlineBody: string;
    retry: string;
    reload: string;
    backToAll: string;
  };
  notFound: {
    metaTitle: string;
    title: string;
    description: string;
    backButton: string;
  };
  footer: {
    note: string;
    blogLink: string;
  };
}

export interface AppMessages extends ShellMessages {
  workbenches: WorkbenchMessages;
}

const en: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — Local-Only Developer Tools',
    siteDescription:
      'Browser-local developer utilities for Base64, JWT & JOSE, SSE streams, prompt diffs, JSON/YAML/TOML, timestamps/cron, IDs, Pydantic/JSON Schema, agent traces, MCP logs, BPE tokens, and LLM request conversion.',
    ogTitle: 'tools.fogapps.com — Local-Only Developer Tools',
    ogDescription:
      'Fast, browser-local developer workbenches powered by native Web APIs and Web Crypto. Inputs stay on your device.',
    twitterDescription:
      'Browser-local developer tools by Wh1isper: Base64, JWT/JOSE, data formats, cron, tokens, and LLM protocols.',
  },
  nav: {
    skipToContent: 'Skip to main content',
    allTools: 'All tools',
    chooseTool: 'Choose a tool',
    toolNavigation: 'Tool navigation',
    localOnly: 'Local Only',
    localOnlyTitle:
      'Processes inputs locally via Web APIs and Web Crypto (explicit JWKS URL fetch in JWT is the only remote request)',
    languageLabel: 'Switch language',
    followBrowser: 'Follow browser ({language})',
    loadError: 'Could not load language pack. Please try again.',
    retry: 'Retry',
    loading: 'Loading…',
  },
  hub: {
    headline: 'Developer tools in your browser',
    description:
      'Compare configs, replay streams, and inspect tokens or tool calls locally. Your inputs stay on this device.',
    filterPlaceholder: 'Find a tool: JSON, Cron, Gemini…',
    filterClear: 'Clear',
    noMatches: 'No tools match that filter.',
    countLabel: '{shown} of {total} tools',
    quickAccess: 'Quick access',
    favorites: 'Favorites',
    recent: 'Recent',
    availableTools: 'Available tools',
    addFavorite: 'Add {tool} to favorites',
    removeFavorite: 'Remove {tool} from favorites',
    openTool: 'Open {tool}',
    staticRuntimeNote:
      'Runs locally in your browser via native Web APIs and Web Crypto. Enable JavaScript to use the interactive workbench.',
    staticJwtRuntimeNote:
      'Runs locally in your browser via Web Crypto. Only clicking “Fetch JWKS URL” makes an explicit direct network request from your browser; responses are never cached.',
  },
  categories: {
    encoding: 'Encoding & tokens',
    data: 'Data & schemas',
    time: 'Time & IDs',
    streaming: 'Streams & traces',
    ai: 'AI tooling',
  },
  tools: {
    base64: {
      title: 'Base64 Workbench',
      navLabel: 'Base64',
      shortDescription:
        'Encode or decode text, hex, files, and Data URLs. Switch between standard Base64 and Base64URL.',
      metaTitle: 'Base64 Workbench — tools.fogapps.com',
      metaDescription:
        'Local-only RFC 4648 Base64 & Base64URL workbench for UTF-8 text, hex bytes, files, and Data URLs.',
      highlights: ['Standard & URL-Safe', 'UTF-8 & Hex Bytes', 'File & Data URL'],
      capabilities: [
        'RFC 4648 Standard (+ / =) and Base64URL (- _) encoding and decoding',
        'Bidirectional UTF-8 text and hex byte conversion with optional 64-char PEM or 76-char MIME line wrap',
        'Forgiving auto-padding decode plus strict RFC 4648 canonical trailing-bit validation',
        'Local file to Base64 / Data URL encoding with image preview and magic-byte MIME detection',
      ],
      searchTerms: ['encode', 'decode', 'file', 'image'],
    },
    jwt: {
      title: 'JWT & JOSE Workbench',
      navLabel: 'JWT',
      shortDescription:
        'Inspect, sign, and verify JWS, encrypt or decrypt JWE, and convert keys between PEM and JWK.',
      metaTitle: 'JWT & JOSE Workbench — tools.fogapps.com',
      metaDescription:
        'Local-only RFC-compliant JWT, JWS, JWE, and JWK workbench powered by browser Web Crypto, with optional explicit JWKS URL fetch.',
      highlights: ['JWS Verify & Sign', 'JWE Encrypt & Decrypt', 'Key & JWK Studio'],
      capabilities: [
        'Inspect and verify compact JWS tokens (HS*, RS*, PS*, ES*, EdDSA) with PEM, X.509, JWK, or JWKS keys',
        'Annotated RFC 7519 and OIDC claim table with independent signature and claim assertions',
        'Sign JWS and encrypt/decrypt compact JWE tokens locally via browser Web Crypto',
        'Key & JWK Studio for key generation, PEM/JWK conversion, and RFC 7638 SHA-256 JWK thumbprints',
        'Explicit remote exception: only clicking “Fetch JWKS URL” contacts a remote server directly from your browser',
      ],
      searchTerms: ['token', 'signature', 'verify', 'encrypt', 'key'],
    },
    sse: {
      title: 'SSE Stream Viewer',
      navLabel: 'SSE',
      shortDescription:
        'Replay an SSE capture event by event and reconstruct streamed text from OpenAI or Anthropic.',
      metaTitle: 'SSE Stream Viewer — tools.fogapps.com',
      metaDescription:
        'Inspect and replay captured Server-Sent Events streams locally in your browser.',
      highlights: ['Event timeline', 'Local replay', 'Text deltas'],
      capabilities: [
        'Parse pasted or imported UTF-8 Server-Sent Events captures following WHATWG SSE framing',
        'Inspect dispatched events and comment/control blocks without opening a live network connection',
        'Step through or replay the event timeline and reconstruct OpenAI or Anthropic text deltas locally',
      ],
      searchTerms: ['server-sent events', 'replay', 'timeline'],
    },
    'prompt-diff': {
      title: 'Prompt Diff',
      navLabel: 'Prompt Diff',
      shortDescription:
        'Compare prompts or other text by line or word with local highlighting and whitespace controls.',
      metaTitle: 'Prompt Diff — tools.fogapps.com',
      metaDescription:
        'Compare prompt and text changes by line or word locally in your browser.',
      highlights: ['Line & word diff', 'Whitespace controls', 'Copy results'],
      capabilities: [
        'Compare two prompts or text drafts locally by line or by word with color-coded highlights',
        'Toggle line-edge or word whitespace ignoring and copy formatted diff output',
        'Bounded in-browser diff budget so large inputs never freeze the tab',
      ],
      searchTerms: ['text diff', 'compare', 'whitespace'],
    },
    data: {
      title: 'JSON, YAML & TOML Converter',
      navLabel: 'Data Converter',
      shortDescription:
        'Convert JSON, YAML, and TOML, or compare two documents to see exactly which values changed.',
      metaTitle: 'JSON, YAML & TOML Converter — tools.fogapps.com',
      metaDescription:
        'Convert JSON, YAML, and TOML configurations and compare structured values locally in your browser.',
      highlights: ['Format', 'Minify JSON', 'Compare values'],
      capabilities: [
        'Convert cleanly between JSON, YAML, and TOML plus format or minify JSON locally',
        'Compare two structured documents by object path and array index to pinpoint value or key-order changes',
        'Runs entirely in memory without uploading config files or secrets',
      ],
      searchTerms: ['format', 'minify', 'converter'],
    },
    time: {
      title: 'Timestamps & Cron',
      navLabel: 'Time & Cron',
      shortDescription:
        'Convert Unix timestamps to local time or preview when a cron job runs in any IANA time zone.',
      metaTitle: 'Timestamps & Cron — tools.fogapps.com',
      metaDescription:
        'Convert Unix seconds/milliseconds and ISO 8601 timestamps, check DST transitions, and preview cron schedules locally.',
      highlights: ['Unix time', 'ISO 8601', 'Time zones'],
      capabilities: [
        'Convert Unix seconds, Unix milliseconds, ISO 8601 with offset, and local date/time across IANA time zones',
        'Detect daylight-saving gaps and ambiguous overlaps accurately',
        'Preview the next five runs of any standard five-field cron expression in the chosen time zone',
      ],
      searchTerms: ['date', 'timezone', 'clock'],
    },
    ids: {
      title: 'ID Generator & Inspector',
      navLabel: 'IDs',
      shortDescription:
        'Generate UUID v4/v7, ULID, or NanoID batches. Inspect formats and read embedded timestamps.',
      metaTitle: 'ID Generator & Inspector — tools.fogapps.com',
      metaDescription:
        'Generate UUID v4, UUID v7, ULID, and NanoID batches and inspect embedded timestamps locally in your browser.',
      highlights: ['UUID v4 & v7', 'ULID', 'NanoID'],
      capabilities: [
        'Generate batches of 1 to 1,000 UUID v4, UUID v7, ULID, or 21-char NanoID identifiers using browser CSPRNG',
        'Inspect identifier shape, version/variant bits, and extract embedded creation timestamps from UUID v7 and ULID',
        'Zero server requests or identifier logging',
      ],
      searchTerms: ['random', 'identifier', 'batch'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'Schema',
      shortDescription:
        'Turn a JSON Schema into a Pydantic v2 model or extract a schema from static Python declarations.',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription:
        'Convert between JSON Schema object models and static Pydantic v2 Python declarations locally without executing Python.',
      highlights: ['Nested models', 'Aliases', 'Field constraints'],
      capabilities: [
        'Generate Pydantic v2 BaseModel declarations from JSON Schema object definitions and $defs references',
        'Extract JSON Schema from static Python class declarations using an in-browser Lezer parser without running Python',
        'Flag semantic caveats around coercion, optional defaults, and extra-field handling',
      ],
      searchTerms: ['model', 'validation', 'schema'],
    },
    trace: {
      title: 'Agent Trace Viewer',
      navLabel: 'Agent Trace',
      shortDescription:
        'Follow a conversation through tool calls, results, and spans. Filter errors and inspect usage.',
      metaTitle: 'Agent Trace Viewer — tools.fogapps.com',
      metaDescription:
        'Import JSON or JSONL agent traces locally to pair tool calls, inspect spans, filter errors, and check usage.',
      highlights: ['Tool calls', 'Spans', 'Usage'],
      capabilities: [
        'Import recorded JSON or JSONL chat messages, tool calls, tool results, and span logs locally',
        'Filter by entry type, error status, or search text and indent nested parent/child spans',
        'Inspect full structured payloads and reported token usage without uploading logs',
      ],
      searchTerms: ['agent', 'debug', 'conversation'],
    },
    mcp: {
      title: 'MCP Log Inspector',
      navLabel: 'MCP Logs',
      shortDescription:
        'Inspect recorded MCP traffic. Match requests to replies and distinguish tool errors from protocol errors.',
      metaTitle: 'MCP Log Inspector — tools.fogapps.com',
      metaDescription:
        'Inspect recorded Model Context Protocol JSON-RPC logs locally, pairing requests with responses and tool schemas.',
      highlights: ['tools/list', 'tools/call', 'Input schemas'],
      capabilities: [
        'Import recorded MCP JSON or JSONL traffic locally without connecting to a live MCP server',
        'Pair JSON-RPC requests and responses by ID and separate protocol errors from tool execution errors',
        'Cross-reference tools/call invocations against discovered tools/list input schemas',
      ],
      searchTerms: ['protocol', 'server', 'calls'],
    },
    tokenizer: {
      title: 'Token Counter',
      navLabel: 'Tokenizer',
      shortDescription:
        'Compare cl100k_base and o200k_base token counts and see how each encoding splits the same text.',
      metaTitle: 'Token Counter — tools.fogapps.com',
      metaDescription:
        'Compare cl100k_base and o200k_base BPE token counts, pieces, and token IDs locally in a Web Worker.',
      highlights: ['Token IDs', 'UTF-8 bytes', 'Compare'],
      capabilities: [
        'Run cl100k_base and o200k_base BPE tokenization locally inside a dedicated Web Worker',
        'Compare token counts, byte lengths, and token piece boundaries with visible whitespace markers',
        'Copy complete token ID lists up to the 128 KiB UTF-8 input cap without calling any model API',
      ],
      searchTerms: ['count', 'tokens', 'prompt'],
    },
    messages: {
      title: 'LLM Request Converter',
      navLabel: 'LLM Requests',
      shortDescription:
        'Convert requests between OpenAI Chat Completions, Responses, Anthropic Messages, and Gemini SDK formats.',
      metaTitle: 'LLM Request Converter — tools.fogapps.com',
      metaDescription:
        'Convert LLM request JSON locally between OpenAI Chat Completions, Responses, Anthropic Messages, and Gemini generateContent SDK.',
      highlights: ['Text', 'Tool calls', 'Field checks'],
      capabilities: [
        'Convert text messages and completed client function calls across all 12 format directions locally',
        'Validate tool call/result ID pairing and reject unsupported fields before conversion',
        'Surface provider-specific warnings on model IDs, system instructions, token caps, and streaming flags',
      ],
      searchTerms: ['chat completions', 'protocol', 'convert'],
    },
  },
  pwa: {
    install: 'Install',
    installIos: 'Install (iOS)',
    iosGuideRegion: 'iOS install guide',
    iosGuideTitle: 'Install as a standalone app on iOS',
    iosGuideBody:
      'In Safari, tap Share → Add to Home Screen. After installing, open the Home Screen app once while online so all tools work offline.',
    close: 'Close',
    updateReady:
      'A new version is ready without interrupting your work. Save your work, close all tools.fogapps.com tabs or windows, and reopen to update.',
  },
  errorBoundary: {
    badge: 'TOOL LOAD FAILED',
    offlineTitle: 'You are currently offline',
    onlineTitle: 'Could not load this tool module',
    offlineBody: 'This tool needs a network connection to load. Reconnect and try again.',
    onlineBody:
      'The request failed due to a network issue or a newly deployed version. Retry loading this tool, or reload the page to load the latest version.',
    retry: 'Retry',
    reload: 'Reload page',
    backToAll: 'Back to All Tools',
  },
  notFound: {
    metaTitle: '404 — Tool Not Found | tools.fogapps.com',
    title: 'Tool not found',
    description:
      'There is no utility mounted at this path. Head back to the tools hub to pick an available workbench.',
    backButton: 'Back to All Tools',
  },
  footer: {
    note: 'Local processing · No login',
    blogLink: 'Blog',
  },
  workbenches: {
    ...enCore,
    ...enAi,
    ...enCrypto,
  },
};

export default en;
