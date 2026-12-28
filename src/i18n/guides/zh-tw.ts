import type { GuideMessages } from './types';

export default {
  workflowTitle: '在本機除錯 LLM API 擷取資料',
  referenceTitle: '工作台指南',
  sampleInput: '合成輸入範例',
  visibleOutput: '可見輸出（節錄）',
  scopeTitle: '適用範圍與隱私',
  nextTools: '下一步工具',
  local: '免費，無須登入。處理皆在瀏覽器內完成。',
  offline: '如需斷線後重新開啟，請先安裝應用程式並上線開啟一次，讓應用程式備妥離線資源。一般初次造訪不會註冊 Service Worker。',
  countTokens: '計算 BPE token 數（A/B Δ）',
  countSizeLimit: '每側最多輸入 128 KiB 的 UTF-8 文字。',
  inspectTokens: '查看 token 片段與 ID',
  tools: {
    messages: {
      title: 'LLM 請求轉換器：OpenAI、Anthropic 與 Gemini',
      task: '在 OpenAI Chat Completions、OpenAI Responses、Anthropic Messages 和 Gemini generateContent SDK 之間轉換請求 JSON，並提供欄位檢查和供應商警告。',
      scope: '支援純文字訊息與已完成的用戶端函式呼叫。範例將 Chat Completions 轉換為 Gemini，並提示已捨棄 stream 選項。分詞器只精確計算原文的 OpenAI BPE，不計算供應商的請求費用。',
    },
    sse: {
      title: 'SSE 擷取檢視器與 OpenAI／Anthropic 文字重播',
      task: '依照 WHATWG Server-Sent Events（SSE）規則重播擷取的 data 訊框，並接合可辨識的 OpenAI 或 Anthropic 文字增量。',
      scope: '處理已擷取的串流；不會連線到端點，也不會重建完整的結構化 tool_calls JSON。每個要發送的事件以空白行收尾。',
    },
    trace: {
      title: 'LLM 追蹤檢視器：JSON 與 JSONL 記錄',
      task: '從可篩選的清單檢視已記錄的 JSON 或 JSONL 對話輪次、工具呼叫、用量及附時間的 span。',
      scope: '樹狀模式只在 span 與上層 ID 互相對應時縮排子記錄。時長需要明確的時長欄位或有效的起訖時間戳記。',
    },
    mcp: {
      title: '離線 MCP JSON-RPC 記錄檢查器',
      task: '檢查已擷取的 MCP stdio JSON 或 JSONL：讀取 tools/list 結構描述及 tools/call 引數，以 JSON-RPC ID 配對，區分通訊協定錯誤與工具執行錯誤。',
      scope: '只讀取既有的擷取記錄。不會像透過 npx 啟動的 MCP Inspector 那樣啟動伺服器、呼叫工具或進行即時連線。',
    },
    'prompt-diff': {
      title: '並排提示詞比較與精確 BPE token 差值',
      task: '依行或詞並排比較提示詞版本，並依需求精確計算兩側的 OpenAI cl100k_base 和 o200k_base BPE token 數，顯示帶正負號的 token 數與 UTF-8 位元組差值。',
      scope: '以瀏覽器 worker 執行 OpenAI cl100k_base 和 o200k_base 原文計數。這些不是 Claude 或 Gemini 的精確計費數字。',
    },
    tokenizer: {
      title: 'OpenAI BPE 精確計數與 token ID 檢視器',
      task: '貼上原文，比較 OpenAI cl100k_base 和 o200k_base 的精確 token 數、片段邊界與 token ID。',
      scope: '最多計算 128 KiB 的全文，每種編碼顯示前 300 個 token 片段。不含請求封裝或供應商計費規則。',
    },
    jwt: {
      title: '本機 JWT 解碼器與 JOSE 工作台',
      task: '解碼 JWT、驗證和簽署 JWS、加密和解密緊湊格式 JWE，轉換 PEM/X.509 與 JWK/JWKS 金鑰資料，並計算 RFC 7638 SHA-256 JWK 指紋。',
      scope: '解碼不等於驗證簽章。JOSE 作業使用瀏覽器本機 Web Crypto；僅在點選「擷取 JWKS URL」時會連線到遠端伺服器，且一律不快取回應。範例權杖與密鑰僅供測試。',
    },
  },
} satisfies GuideMessages;
