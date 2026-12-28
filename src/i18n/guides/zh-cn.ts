import type { GuideMessages } from './types';

export default {
  workflowTitle: '在本地调试 LLM API 捕获数据',
  referenceTitle: '工作台指南',
  sampleInput: '合成输入示例',
  visibleOutput: '可见输出（节选）',
  scopeTitle: '适用范围与隐私',
  nextTools: '下一步工具',
  local: '免费，无需登录。处理在浏览器内完成。',
  offline: '若要断网后重新打开，请先安装应用并在线打开一次，让应用准备离线资源。普通首次访问不会注册 Service Worker。',
  countTokens: '计算 BPE token 数（A/B Δ）',
  countSizeLimit: '每侧最多输入 128 KiB 的 UTF-8 文本。',
  inspectTokens: '查看 token 片段和 ID',
  tools: {
    messages: {
      title: 'LLM 请求转换器：OpenAI、Anthropic 与 Gemini',
      task: '在 OpenAI Chat Completions、OpenAI Responses、Anthropic Messages 和 Gemini generateContent SDK 之间转换请求 JSON，并提供字段校验和供应商警告。',
      scope: '支持文本消息和已完成的客户端函数调用。示例将 Chat Completions 转换为 Gemini，并提示已丢弃 stream 选项。分词器只精确统计原文的 OpenAI BPE，不计算供应商请求账单。',
    },
    sse: {
      title: 'SSE 捕获查看器与 OpenAI / Anthropic 文本重放',
      task: '按 WHATWG Server-Sent Events（SSE）规则重放捕获的 data 帧，并拼接可识别的 OpenAI 或 Anthropic 文本增量。',
      scope: '处理已录制的流，不连接端点，也不重建完整的结构化 tool_calls JSON。每个要派发的事件以空行结尾。',
    },
    trace: {
      title: 'JSON / JSONL 日志的 LLM 追踪查看器',
      task: '在可筛选的列表中查看已捕获的 JSON 或 JSONL 对话轮次、工具调用、用量和有计时信息的 span。',
      scope: '树视图只在 span ID 和父 ID 能匹配时缩进子记录。时长需要显式时长字段或有效的起止时间戳。',
    },
    mcp: {
      title: '离线 MCP JSON-RPC 日志检查器',
      task: '检查已捕获的 MCP stdio JSON 或 JSONL：查看 tools/list schema 和 tools/call 参数，通过 JSON-RPC ID 配对，并区分协议错误与工具执行错误。',
      scope: '只读取现有捕获记录。不会像通过 npx 启动的 MCP Inspector 那样启动服务、调用工具或进行实时连接。',
    },
    'prompt-diff': {
      title: '并排提示词对比与精确 BPE token 差值',
      task: '按行或按词并排比较提示词版本，并按需精确统计两侧的 OpenAI cl100k_base 和 o200k_base BPE token 数，显示带符号的 token 数和 UTF-8 字节数差值。',
      scope: '在浏览器 worker 中按 OpenAI cl100k_base 和 o200k_base 对原文计数。结果不是 Claude 或 Gemini 的精确计费数据。',
    },
    tokenizer: {
      title: 'OpenAI BPE 精确计数与 token ID 查看器',
      task: '粘贴原文，比较 OpenAI cl100k_base 和 o200k_base 的精确 token 数、片段边界和 token ID。',
      scope: '对最多 128 KiB 的全文计数，每种编码展示前 300 个片段。不包含请求封装开销或供应商计费规则。',
    },
    jwt: {
      title: '本地 JWT 解码器与 JOSE 工作台',
      task: '解码 JWT、验证和签署 JWS、加密和解密紧凑格式 JWE，转换 PEM/X.509 与 JWK/JWKS 密钥材料，计算 RFC 7638 SHA-256 JWK 指纹。',
      scope: '解码不等于验签。JOSE 操作使用浏览器本地 Web Crypto；仅点击“获取 JWKS URL”才会访问远端，响应从不缓存。示例令牌和密钥仅供测试。',
    },
  },
} satisfies GuideMessages;
