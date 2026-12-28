import type { GuideMessages } from './types';

export default {
  workflowTitle: 'Debug LLM API captures locally',
  referenceTitle: 'Workbench guide',
  sampleInput: 'Synthetic sample input',
  visibleOutput: 'Visible output (excerpt)',
  scopeTitle: 'Scope and privacy',
  nextTools: 'Continue with',
  local: 'Free, no account required. Processing stays in your browser.',
  offline: 'To reopen without a connection, install the app and open it once online so it can prepare offline assets. Ordinary first visits do not register a Service Worker.',
  countTokens: 'Count BPE tokens (A/B Δ)',
  countSizeLimit: 'Each side must be at most 128 KiB of UTF-8 text.',
  inspectTokens: 'Inspect token pieces and IDs',
  tools: {
    messages: {
      title: 'LLM Request Converter: OpenAI, Anthropic & Gemini',
      task: 'Convert request JSON across OpenAI Chat Completions, OpenAI Responses, Anthropic Messages and Gemini generateContent SDK, with field checks and provider warnings.',
      scope: 'Converts text messages and completed client function calls. The example converts Chat Completions to Gemini and flags the dropped stream option. Use the tokenizer for exact OpenAI BPE on raw text, not provider request billing.',
    },
    sse: {
      title: 'SSE Capture Viewer & OpenAI/Anthropic Text Replay',
      task: 'Replay captured WHATWG Server-Sent Events (SSE) data frames and join recognized OpenAI or Anthropic text deltas into readable text.',
      scope: 'Works on a recorded stream; it does not connect to an endpoint or reconstruct complete structured tool_calls JSON. End each dispatched event with a blank line.',
    },
    trace: {
      title: 'LLM Trace Viewer for JSON & JSONL Logs',
      task: 'Inspect recorded JSON or JSONL chat turns, tool calls, usage and timed spans in a filterable list.',
      scope: 'Tree mode indents child records only when matching span and parent IDs are present. Durations require an explicit duration or valid start and end timestamps.',
    },
    mcp: {
      title: 'Offline MCP JSON-RPC Log Inspector',
      task: 'Inspect recorded MCP stdio JSON or JSONL: read tools/list schemas and tools/call arguments, pair calls by JSON-RPC ID, and distinguish protocol errors from tool errors.',
      scope: 'Reads captures you already have. It does not launch servers, invoke tools or make live connections like the npx MCP Inspector.',
    },
    'prompt-diff': {
      title: 'Side-by-Side Prompt Diff & Exact BPE Token Delta',
      task: 'Compare prompt revisions side by side by line or word. On demand, count exact OpenAI cl100k_base and o200k_base BPE tokens for both sides and show signed token and UTF-8 byte deltas.',
      scope: 'Counts raw text with OpenAI cl100k_base and o200k_base in a browser worker. These are not exact Claude or Gemini billing counts.',
    },
    tokenizer: {
      title: 'Exact OpenAI BPE Token Counter & Token IDs',
      task: 'Paste raw text to compare exact OpenAI cl100k_base and o200k_base counts, token piece boundaries and token IDs.',
      scope: 'Counts the full text up to 128 KiB and displays the first 300 token pieces per encoding. It excludes prompt packaging and provider billing rules.',
    },
    jwt: {
      title: 'Local JWT Decoder & JOSE Workbench',
      task: 'Decode JWTs, verify and sign JWS, encrypt and decrypt compact JWE, convert PEM/X.509 and JWK/JWKS key material, and compute RFC 7638 SHA-256 JWK thumbprints.',
      scope: 'Decoding does not verify a signature. JOSE operations use local browser Web Crypto; only clicking Fetch JWKS URL contacts a remote server, and responses are never cached. The sample token and secret are for testing only.',
    },
  },
} satisfies GuideMessages;
