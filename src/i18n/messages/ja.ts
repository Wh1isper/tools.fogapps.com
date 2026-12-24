import ai from '../workbenches/ai/ja';
import core from '../workbenches/core/ja';
import crypto from '../workbenches/crypto/ja';
import type { AppMessages } from './en';

const ja: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — ローカル完結の開発者ツール集',
    siteDescription:
      'Base64、JWT & JOSE、SSE ストリーム、プロンプト差分、JSON/YAML/TOML、タイムスタンプ/Cron、ID 生成、Pydantic/JSON Schema、Agent トレース、MCP ログ、BPE トークン計測、LLM リクエスト変換をブラウザ内でローカル処理。',
    ogTitle: 'tools.fogapps.com — ローカル完結の開発者ツール集',
    ogDescription:
      'Web API と Web Crypto だけで高速動作する開発者向けワークベンチ。入力データは端末の外に出ません。',
    twitterDescription:
      'Wh1isper によるローカル完結の開発ツール：Base64、JWT/JOSE、データ変換、Cron、トークン計測、LLM プロトコル変換。',
  },
  nav: {
    skipToContent: 'メインコンテンツへスキップ',
    allTools: 'すべてのツール',
    chooseTool: 'ツールを選択',
    toolNavigation: 'ツールナビゲーション',
    localOnly: 'ローカル完結',
    localOnlyTitle:
      '処理はブラウザ内の Web API と Web Crypto で完結します（JWT で明示的に JWKS URL を取得する場合のみ外部通信を行います）',
    languageLabel: '言語を切り替え',
    followBrowser: 'ブラウザ設定に従う（{language}）',
    loadError: '言語データの読み込みに失敗しました。もう一度お試しください。',
    retry: '再試行',
    loading: '読み込み中…',
  },
  hub: {
    headline: 'ブラウザで完結する開発者ツール',
    description:
      '設定の比較、ストリーム再生、トークンやツール呼び出しの検証をローカルで実行。入力データは端末内にとどまります。',
    filterPlaceholder: 'ツールを検索：JSON、Cron、Gemini…',
    filterClear: 'クリア',
    noMatches: '条件に一致するツールがありません。',
    countLabel: '{total} 件中 {shown} 件を表示',
    quickAccess: 'クイックアクセス',
    favorites: 'お気に入り',
    recent: '最近使ったツール',
    availableTools: '利用可能なツール',
    addFavorite: '{tool} をお気に入りに追加',
    removeFavorite: '{tool} をお気に入りから削除',
    openTool: '{tool} を開く',
    staticRuntimeNote:
      'ブラウザ標準の Web API と Web Crypto でローカル動作します。対話型ワークベンチを使うには JavaScript を有効にしてください。',
    staticJwtRuntimeNote:
      'ブラウザの Web Crypto でローカル動作します。「JWKS を取得」を明示的に押した場合のみブラウザから直接通信し、応答はオフラインキャッシュされません。',
  },
  categories: {
    encoding: 'エンコードとトークン',
    data: 'データとスキーマ',
    time: '時間と識別子',
    streaming: 'ストリームとトレース',
    ai: 'AI 開発ツール',
  },
  tools: {
    base64: {
      title: 'Base64 ワークベンチ',
      navLabel: 'Base64',
      shortDescription: 'テキスト、16進バイト列、ファイル、Data URL を相互変換。標準 Base64 と Base64URL に対応。',
      metaTitle: 'Base64 ワークベンチ — tools.fogapps.com',
      metaDescription: 'UTF-8 テキスト、16進バイト、ファイル、Data URL に対応したローカル完結の RFC 4648 Base64 / Base64URL ツール。',
      highlights: ['標準 / URL セーフ', 'UTF-8 と 16 進数', 'ファイルと Data URL'],
      capabilities: [
        'RFC 4648 標準 (+ / =) および Base64URL (- _) のエンコード・デコード',
        'UTF-8 テキストと 16 進バイト列の双方向変換（64 文字 PEM / 76 文字 MIME 折り返し対応）',
        '自動パディング補完デコードと厳格な RFC 4648 末尾ビット検証',
        'ローカルファイルの Base64 / Data URL 変換、画像プレビュー、マジックバイト MIME 判定',
      ],
      searchTerms: ['エンコード', 'デコード', 'ファイル', '画像'],
    },
    jwt: {
      title: 'JWT & JOSE ワークベンチ',
      navLabel: 'JWT',
      shortDescription: 'JWS の解析・署名・検証、JWE の暗号化・復号、PEM と JWK 間の鍵変換をローカルで実行。',
      metaTitle: 'JWT & JOSE ワークベンチ — tools.fogapps.com',
      metaDescription: 'ブラウザ Web Crypto で動作する RFC 準拠の JWT / JWS / JWE / JWK ワークベンチ（明示的な JWKS URL 取得に対応）。',
      highlights: ['JWS 検証・署名', 'JWE 暗号化・復号', '鍵 & JWK スタジオ'],
      capabilities: [
        'PEM・X.509・JWK・JWKS を使ったコンパクト JWS（HS*、RS*、PS*、ES*、EdDSA）の解析と検証',
        'RFC 7519 および OIDC クレーム注釈テーブルと署名・クレーム独立アサーション',
        'ブラウザ Web Crypto による JWS 署名とコンパクト JWE の暗号化・復号',
        '鍵生成、PEM/JWK 変換、RFC 7638 SHA-256 JWK サムプリント計算',
        '明示的な外部通信例外：「JWKS を取得」を押した場合のみブラウザから直接取得しキャッシュしません',
      ],
      searchTerms: ['トークン', '署名', '検証', '暗号化', '鍵'],
    },
    sse: {
      title: 'SSE ストリームビューアー',
      navLabel: 'SSE',
      shortDescription: '保存した SSE ログを 1 イベントずつ再生し、OpenAI や Anthropic のストリーミング文字列を復元。',
      metaTitle: 'SSE ストリームビューアー — tools.fogapps.com',
      metaDescription: 'キャプチャした Server-Sent Events ストリームをブラウザ内でローカル解析・再生。',
      highlights: ['イベント年表', 'ローカル再生', 'テキスト差分復元'],
      capabilities: [
        'WHATWG SSE 仕様に沿って貼り付け・読み込み済みの UTF-8 ストリーム記録をローカル解析',
        'ライブ接続を行わずに配信イベントやコメント／制御ブロックを確認',
        'タイムライン再生と OpenAI / Anthropic のテキストデルタ復元に対応',
      ],
      searchTerms: ['イベントストリーム', '再生', 'タイムライン'],
    },
    'prompt-diff': {
      title: 'プロンプト差分比較',
      navLabel: 'プロンプト差分',
      shortDescription: 'プロンプトやテキストを行単位・単語単位でローカル比較し、空白設定とハイライト表示に対応。',
      metaTitle: 'プロンプト差分比較 — tools.fogapps.com',
      metaDescription: 'プロンプトや文章の変更点を行・単語単位でブラウザ内ローカル比較。',
      highlights: ['行・単語差分', '空白オプション', '結果コピー'],
      capabilities: [
        '2 つのプロンプトや文章を行単位・単語単位でローカル比較し色分け表示',
        '行端空白や空白差分の無視を切り替え、整形済みの差分テキストをコピー可能',
        'タブが固まらないようブラウザ内の差分計算上限を制御',
      ],
      searchTerms: ['差分', '比較', '空白'],
    },
    data: {
      title: 'JSON・YAML・TOML 変換',
      navLabel: 'データ変換',
      shortDescription: 'JSON・YAML・TOML を相互変換し、2 つの設定ファイルをパス単位で詳細比較。',
      metaTitle: 'JSON・YAML・TOML 変換 — tools.fogapps.com',
      metaDescription: 'JSON・YAML・TOML の相互変換、JSON 整形／圧縮、構造化データの差分比較をブラウザ内で完結。',
      highlights: ['整形', 'JSON 圧縮', '値比較'],
      capabilities: [
        'JSON・YAML・TOML 間の相互変換と JSON の整形・圧縮をローカル実行',
        'オブジェクトパスと配列インデックスごとに値の変更やキー順の違いを検出',
        '設定ファイルや秘密情報を送信せずブラウザメモリ内で完結',
      ],
      searchTerms: ['設定', '変換', '整形'],
    },
    time: {
      title: 'タイムスタンプと Cron',
      navLabel: '時間と Cron',
      shortDescription: 'Unix タイムスタンプのタイムゾーン変換や、任意の IANA タイムゾーンでの Cron 実行予定を確認。',
      metaTitle: 'タイムスタンプと Cron — tools.fogapps.com',
      metaDescription: 'Unix 秒／ミリ秒・ISO 8601 の相互変換、夏時間（DST）境界の確認、Cron 次回実行時刻のローカル計算。',
      highlights: ['Unix 時刻', 'ISO 8601', 'タイムゾーン'],
      capabilities: [
        'Unix 秒・ミリ秒・オフセット付き ISO 8601・ローカル日時を任意の IANA タイムゾーンで相互変換',
        '夏時間（DST）の欠落時刻や重複時刻を正確に検出',
        '標準 5 フィールド Cron 式の次回 5 回分の実行予定を指定タイムゾーンで表示',
      ],
      searchTerms: ['日時', 'タイムゾーン', '夏時間', 'スケジュール'],
    },
    ids: {
      title: 'ID 生成・解析',
      navLabel: '識別子',
      shortDescription: 'UUID v4/v7・ULID・NanoID を一括生成し、形式チェックと埋め込み時刻の読み取りを実行。',
      metaTitle: 'ID 生成・解析 — tools.fogapps.com',
      metaDescription: 'UUID v4、UUID v7、ULID、NanoID の一括生成と埋め込みタイムスタンプ解析をローカルで実行。',
      highlights: ['UUID v4 / v7', 'ULID', 'NanoID'],
      capabilities: [
        'ブラウザの暗号学的乱数で UUID v4・UUID v7・ULID・21 文字 NanoID を 1〜1,000 件一括生成',
        '形式・バージョンビットを検査し、UUID v7 や ULID から作成時刻を抽出',
        'サーバー通信や生成 ID の記録は一切なし',
      ],
      searchTerms: ['乱数', '識別子', '一括生成'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'スキーマ変換',
      shortDescription: 'JSON Schema から Pydantic v2 モデルを生成、または静的な Python クラス宣言からスキーマを抽出。',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription: 'Python を実行せずに JSON Schema と Pydantic v2 モデル宣言をブラウザ内でローカル相互変換。',
      highlights: ['ネストモデル', 'エイリアス', 'フィールド制約'],
      capabilities: [
        'JSON Schema のオブジェクト定義と $defs 参照から Pydantic v2 BaseModel 宣言を生成',
        'ブラウザ内 Lezer パーサーで Python クラス宣言を静的解析し JSON Schema を抽出（コード実行なし）',
        '型変換・デフォルト値・余剰フィールド扱いの注意点を明示',
      ],
      searchTerms: ['モデル', '型', 'バリデーション'],
    },
    trace: {
      title: 'Agent トレースビューアー',
      navLabel: 'Agent トレース',
      shortDescription: '会話ログからツール呼び出し・結果・Span を追跡し、エラー絞り込みやトークン使用量を確認。',
      metaTitle: 'Agent トレースビューアー — tools.fogapps.com',
      metaDescription: 'JSON / JSONL 形式の Agent トレースをローカル読込し、ツール呼び出し対応付け・Span・エラー・使用量を分析。',
      highlights: ['ツール呼び出し', 'Span', '使用量'],
      capabilities: [
        '記録済みの JSON / JSONL 会話メッセージ・ツール呼び出し・結果・Span ログをローカル読込',
        '種別・ステータス・検索語で絞り込み、親子 Span の階層インデント表示に対応',
        'ログを外部送信せず詳細な構造化ペイロードと使用量を確認',
      ],
      searchTerms: ['ログ', 'デバッグ', 'トレース'],
    },
    mcp: {
      title: 'MCP ログインスペクター',
      navLabel: 'MCP ログ',
      shortDescription: '記録した MCP 通信を ID で対応付け、ツール実行エラーとプロトコルエラーを切り分け。',
      metaTitle: 'MCP ログインスペクター — tools.fogapps.com',
      metaDescription: '記録済みの Model Context Protocol JSON-RPC ログをローカル解析し、リクエスト応答の紐付けと入力スキーマ照合を実行。',
      highlights: ['tools/list', 'tools/call', '入力スキーマ'],
      capabilities: [
        'ライブ MCP サーバーへ接続せず、記録済みの JSON / JSONL 通信ログをローカル解析',
        'JSON-RPC の ID ごとにリクエストとレスポンスを対応付け、プロトコルエラーとツールエラーを分離',
        'tools/list で取得した入力スキーマと tools/call の引数を照合',
      ],
      searchTerms: ['ログ', 'プロトコル', 'ツール定義'],
    },
    tokenizer: {
      title: 'トークンカウンター',
      navLabel: 'トークナイザー',
      shortDescription: 'cl100k_base と o200k_base のトークン数や分割単位・ID を同じテキストで比較。',
      metaTitle: 'トークンカウンター — tools.fogapps.com',
      metaDescription: '専用 Web Worker を使って cl100k_base と o200k_base の BPE トークン数・分割片・ID をローカル比較。',
      highlights: ['トークン ID', 'UTF-8 バイト', '比較'],
      capabilities: [
        'ローカル Web Worker 内で cl100k_base と o200k_base の BPE トークン化を実行',
        'トークン数、UTF-8 バイト数、空白記号付きの分割片を並べて比較',
        '最大 128 KiB の UTF-8 テキストに対応し、モデル API を呼ばずに全トークン ID をコピー可能',
      ],
      searchTerms: ['トークン', 'カウント', '分割'],
    },
    messages: {
      title: 'LLM リクエスト変換',
      navLabel: 'LLM リクエスト',
      shortDescription: 'OpenAI Chat Completions、Responses、Anthropic Messages、Gemini SDK 間でリクエスト形式を変換。',
      metaTitle: 'LLM リクエスト変換 — tools.fogapps.com',
      metaDescription: 'OpenAI Chat Completions・Responses・Anthropic Messages・Gemini generateContent SDK のリクエスト JSON をローカル変換。',
      highlights: ['テキスト', 'ツール呼び出し', 'フィールド検証'],
      capabilities: [
        'テキストと完了済みクライアント関数呼び出しを全 12 方向でローカル相互変換',
        'ツール呼び出しと結果の ID 対応を検証し、未対応フィールドを事前にブロック',
        'モデル ID、システム指示の優先度、トークン上限、ストリーム設定の差異を警告表示',
      ],
      searchTerms: ['プロトコル変換', 'リクエスト', 'モデル'],
    },
  },
  pwa: {
    install: 'インストール',
    installIos: 'ホーム画面に追加',
    iosGuideRegion: 'iOS インストール案内',
    iosGuideTitle: 'iPhone / iPad でスタンドアロンアプリとして追加',
    iosGuideBody:
      'Safari で「共有」→「ホーム画面に追加」をタップします。追加後、オンライン状態で一度アプリを開くと全ツールをオフラインで利用できます。',
    close: '閉じる',
    updateReady:
      '新しいバージョンの準備ができています（入力内容は中断されません）。作業を保存し、tools.fogapps.com の全タブ／ウィンドウを閉じて開き直すと更新されます。',
  },
  errorBoundary: {
    badge: '読み込みエラー',
    offlineTitle: '現在オフラインです',
    onlineTitle: 'ツールモジュールを読み込めませんでした',
    offlineBody: 'このツールの読み込みにはネットワーク接続が必要です。再接続してからお試しください。',
    onlineBody:
      '通信エラー、またはサイト更新により古い参照が無効になった可能性があります。再試行するかページを再読み込みしてください。',
    retry: '再試行',
    reload: 'ページを再読み込み',
    backToAll: 'すべてのツールへ戻る',
  },
  notFound: {
    metaTitle: '404 — ツールが見つかりません | tools.fogapps.com',
    title: 'ツールが見つかりません',
    description:
      'このパスにはツールが存在しません。ツール一覧へ戻って利用可能なワークベンチをお選びください。',
    backButton: 'すべてのツールへ戻る',
  },
  footer: {
    note: 'ローカル処理 · ログイン不要',
    blogLink: 'ブログ',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default ja;
