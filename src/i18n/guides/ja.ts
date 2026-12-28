import type { GuideMessages } from './types';

export default {
  workflowTitle: 'LLM API のキャプチャをローカルでデバッグ',
  referenceTitle: 'ツールの使い方',
  sampleInput: '合成入力サンプル',
  visibleOutput: '出力の抜粋',
  scopeTitle: '対応範囲とプライバシー',
  nextTools: '関連ツールで続ける',
  local: '無料で、アカウントは不要です。処理はブラウザー内で完結します。',
  offline: 'オフラインで開き直すには、アプリをインストールしてオンラインで一度開き、必要なリソースを準備してください。通常の初回アクセスでは Service Worker は登録されません。',
  countTokens: 'BPE トークン数を比較（A/B Δ）',
  countSizeLimit: '片側につき UTF-8 テキストを最大 128 KiB まで入力できます。',
  inspectTokens: 'トークンの分割と ID を確認',
  tools: {
    messages: {
      title: 'LLM リクエスト変換：OpenAI・Anthropic・Gemini',
      task: 'OpenAI Chat Completions、OpenAI Responses、Anthropic Messages、Gemini generateContent SDK のリクエスト JSON を相互変換し、フィールドを検証してプロバイダー固有の警告を表示します。',
      scope: '対象はテキストメッセージと完了済みのクライアント関数呼び出しです。例では Chat Completions を Gemini に変換し、stream オプションが削除されたことを警告します。トークン計測は生テキストの OpenAI BPE 用で、プロバイダーのリクエスト課金は計算しません。',
    },
    sse: {
      title: 'SSE キャプチャ閲覧と OpenAI・Anthropic テキスト再生',
      task: '記録済みの WHATWG Server-Sent Events（SSE）の data フレームを再生し、対応する OpenAI または Anthropic のテキスト差分を連結します。',
      scope: '記録済みストリームを扱います。エンドポイントへの接続や構造化された tool_calls JSON 全体の再構成は行いません。各イベントの末尾には空行が必要です。',
    },
    trace: {
      title: 'JSON・JSONL ログ用 LLM トレースビューアー',
      task: '記録済みの JSON または JSONL から、対話ターン、ツール呼び出し、使用量、時間情報付きのスパンを絞り込み可能な一覧で確認します。',
      scope: 'ツリー表示で子レコードが字下げされるのは、対応するスパン ID と親 ID がある場合のみです。所要時間には明示的な期間または有効な開始・終了時刻が必要です。',
    },
    mcp: {
      title: 'オフライン MCP JSON-RPC ログインスペクター',
      task: '記録済みの MCP stdio JSON または JSONL を調べます。tools/list のスキーマと tools/call の引数を確認し、JSON-RPC ID で照合してプロトコルエラーとツール実行エラーを区別します。',
      scope: '手元のログが対象です。npx で起動する MCP Inspector と異なり、サーバーの起動、ツールの実行、ライブ接続は行いません。',
    },
    'prompt-diff': {
      title: 'プロンプトの並列比較と正確な BPE トークン差分',
      task: '改訂前後のプロンプトを行または語単位で並べて比較します。必要に応じて OpenAI cl100k_base と o200k_base の BPE トークンを正確に数え、トークン数と UTF-8 バイト数の増減を表示します。',
      scope: 'ブラウザーのワーカーで生テキストを OpenAI cl100k_base と o200k_base で数えます。Claude や Gemini の正確な課金トークン数ではありません。',
    },
    tokenizer: {
      title: 'OpenAI BPE 正確なトークン計測と ID 表示',
      task: '生テキストを貼り付けて、OpenAI cl100k_base と o200k_base の正確なトークン数、区切り、ID を比較します。',
      scope: '128 KiB までの全文を数え、各エンコードの先頭 300 トークン片を表示します。リクエストの付加情報やプロバイダーの課金ルールは含みません。',
    },
    jwt: {
      title: 'ローカル JWT デコーダーと JOSE ワークベンチ',
      task: 'JWT のデコード、JWS の署名検証と署名、コンパクト JWE の暗号化と復号、PEM/X.509 と JWK/JWKS の鍵変換、RFC 7638 SHA-256 JWK サムプリントの計算を行います。',
      scope: 'デコードだけでは署名は検証されません。JOSE 処理はブラウザーの Web Crypto を使います。リモート通信は JWKS URL の取得ボタンを押したときだけで、応答はキャッシュされません。例のトークンと秘密鍵は試験専用です。',
    },
  },
} satisfies GuideMessages;
