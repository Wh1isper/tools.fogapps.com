import type { GuideMessages } from './types';

export default {
  workflowTitle: 'LLM API 캡처를 로컬에서 디버깅',
  referenceTitle: '워크벤치 안내',
  sampleInput: '합성 입력 예시',
  visibleOutput: '표시되는 결과 (발췌)',
  scopeTitle: '범위 및 개인정보 보호',
  nextTools: '이어서 사용할 도구',
  local: '무료이며 계정이 필요 없습니다. 처리는 브라우저 안에서 이뤄집니다.',
  offline: '연결 없이 다시 열려면 앱을 설치한 뒤 온라인에서 한 번 열어 오프라인 리소스를 준비하세요. 일반적인 첫 방문에서는 Service Worker를 등록하지 않습니다.',
  countTokens: 'BPE 토큰 수 계산 (A/B Δ)',
  countSizeLimit: '각 텍스트는 UTF-8 기준 최대 128 KiB입니다.',
  inspectTokens: '토큰 조각과 ID 자세히 보기',
  tools: {
    messages: {
      title: 'LLM 요청 변환기: OpenAI, Anthropic 및 Gemini',
      task: 'OpenAI Chat Completions, OpenAI Responses, Anthropic Messages, Gemini generateContent SDK의 요청 JSON을 서로 변환하고, 필드 검사와 제공업체별 경고를 표시합니다.',
      scope: '텍스트 메시지와 완료된 클라이언트 함수 호출을 변환합니다. 예시는 Chat Completions를 Gemini로 변환하고 제거된 stream 옵션을 알려 줍니다. 토크나이저는 원문의 정확한 OpenAI BPE 계산용이며 제공업체의 요청 과금과는 다릅니다.',
    },
    sse: {
      title: 'SSE 캡처 뷰어 및 OpenAI·Anthropic 텍스트 재생',
      task: '캡처한 WHATWG Server-Sent Events(SSE) data 프레임을 재생하고, 지원되는 OpenAI 또는 Anthropic 텍스트 델타를 이어 붙입니다.',
      scope: '기록된 스트림만 처리합니다. 엔드포인트에 접속하거나 구조화된 tool_calls JSON 전체를 재구성하지 않습니다. 이벤트를 전달하려면 끝에 빈 줄이 있어야 합니다.',
    },
    trace: {
      title: 'JSON·JSONL 로그용 LLM 추적 뷰어',
      task: '기록된 JSON 또는 JSONL 대화 턴, 도구 호출, 사용량과 시간 정보가 있는 스팬을 필터링 가능한 목록으로 확인합니다.',
      scope: '트리 모드에서는 짝이 맞는 스팬 ID와 부모 ID가 있을 때만 하위 기록이 들여쓰기됩니다. 소요 시간에는 명시된 지속 시간이나 유효한 시작 및 종료 시각이 필요합니다.',
    },
    mcp: {
      title: '오프라인 MCP JSON-RPC 로그 검사기',
      task: '기록된 MCP stdio JSON 또는 JSONL에서 tools/list 스키마와 tools/call 인수를 확인하고 JSON-RPC ID로 호출을 연결하며, 프로토콜 오류와 도구 실행 오류를 구분합니다.',
      scope: '기존 캡처를 읽는 도구입니다. npx로 실행하는 MCP Inspector와 달리 서버를 시작하거나, 도구를 호출하거나, 실시간으로 연결하지 않습니다.',
    },
    'prompt-diff': {
      title: '나란히 보는 프롬프트 비교와 정확한 BPE 토큰 차이',
      task: '프롬프트 버전을 줄 또는 단어 단위로 나란히 비교합니다. 요청 시 양쪽의 OpenAI cl100k_base 및 o200k_base BPE 토큰을 정확히 세어 토큰과 UTF-8 바이트 증감을 표시합니다.',
      scope: '브라우저 워커에서 원문에 OpenAI cl100k_base 및 o200k_base를 적용합니다. Claude나 Gemini의 정확한 과금 수치는 아닙니다.',
    },
    tokenizer: {
      title: '정확한 OpenAI BPE 토큰 수 및 ID 조회',
      task: '원문을 붙여 넣어 OpenAI cl100k_base 및 o200k_base의 정확한 토큰 수, 조각 경계와 토큰 ID를 비교합니다.',
      scope: '최대 128 KiB의 원문 전체를 세고 인코딩별 처음 300개 토큰 조각을 표시합니다. 요청 포장이나 제공업체의 과금 규칙은 반영하지 않습니다.',
    },
    jwt: {
      title: '로컬 JWT 디코더 및 JOSE 워크벤치',
      task: 'JWT 디코딩, JWS 검증과 서명, 압축 표현 JWE 암호화 및 복호화, PEM/X.509와 JWK/JWKS 키 변환, RFC 7638 SHA-256 JWK 지문 계산을 지원합니다.',
      scope: '디코딩만으로 서명을 검증할 수 없습니다. JOSE 처리는 브라우저의 Web Crypto에서 실행됩니다. JWKS URL 가져오기를 클릭한 경우에만 원격 서버에 요청하며 응답은 캐시하지 않습니다. 예시 토큰과 비밀 키는 테스트 전용입니다.',
    },
  },
} satisfies GuideMessages;
