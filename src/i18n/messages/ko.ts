import ai from '../workbenches/ai/ko';
import core from '../workbenches/core/ko';
import crypto from '../workbenches/crypto/ko';
import type { AppMessages } from './en';

const ko: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — 로컬 전용 개발자 도구',
    siteDescription:
      'Base64, JWT & JOSE, SSE 스트림, 프롬프트 비교, JSON/YAML/TOML, 타임스탬프/Cron, ID 생성, Pydantic/JSON Schema, 에이전트 트레이스, MCP 로그, BPE 토큰 카운터, LLM 요청 변환을 브라우저에서 로컬로 처리합니다.',
    ogTitle: 'tools.fogapps.com — 로컬 전용 개발자 도구',
    ogDescription:
      '네이티브 Web API와 Web Crypto로 빠르게 동작하는 브라우저 로컬 개발 워크벤치. 입력값은 기기 밖으로 나가지 않습니다.',
    twitterDescription:
      'Wh1isper의 로컬 개발 도구: Base64, JWT/JOSE, 데이터 변환, Cron, 토크나이저, LLM 프로토콜 변환.',
  },
  nav: {
    skipToContent: '본문으로 건너뛰기',
    allTools: '모든 도구',
    chooseTool: '도구 선택',
    toolNavigation: '도구 탐색',
    localOnly: '로컬 전용',
    localOnlyTitle:
      '모든 계산은 브라우저 로컬에서 Web API와 Web Crypto로 실행됩니다 (JWT에서 JWKS URL 가져오기를 직접 클릭할 때만 외부 요청이 발생합니다)',
    languageLabel: '언어 전환',
    followBrowser: '브라우저 설정 따르기 ({language})',
    loadError: '언어 팩을 불러오지 못했습니다. 다시 시도해 주세요.',
    retry: '다시 시도',
    loading: '불러오는 중…',
  },
  hub: {
    headline: '브라우저에서 바로 쓰는 개발자 도구',
    description:
      '설정 비교, 스트림 재생, 토큰 및 도구 호출 검사를 로컬에서 처리합니다. 입력값은 이 기기에만 남습니다.',
    filterPlaceholder: '도구 검색: JSON, Cron, Gemini…',
    filterClear: '지우기',
    noMatches: '일치하는 도구가 없습니다.',
    countLabel: '총 {total}개 중 {shown}개 표시',
    quickAccess: '빠른 실행',
    favorites: '즐겨찾기',
    recent: '최근 사용',
    availableTools: '사용 가능한 도구',
    addFavorite: '{tool} 즐겨찾기 추가',
    removeFavorite: '{tool} 즐겨찾기 해제',
    openTool: '{tool} 열기',
    staticRuntimeNote:
      '브라우저 네이티브 Web API와 Web Crypto로 로컬에서 실행됩니다. 대화형 워크벤치를 사용하려면 JavaScript를 활성화하세요.',
    staticJwtRuntimeNote:
      '브라우저 Web Crypto로 로컬에서 실행됩니다. “JWKS URL 가져오기”를 직접 누를 때만 원격 주소에 연결하며 응답은 오프라인 캐시되지 않습니다.',
  },
  categories: {
    encoding: '인코딩 및 토큰',
    data: '데이터 및 스키마',
    time: '시간 및 식별자',
    streaming: '스트림 및 트레이스',
    ai: 'AI 도구',
  },
  tools: {
    base64: {
      title: 'Base64 워크벤치',
      navLabel: 'Base64',
      shortDescription: '텍스트, 16진 바이트, 파일, Data URL을 인코딩·디코딩합니다. 표준 Base64와 Base64URL 전환 지원.',
      metaTitle: 'Base64 워크벤치 — tools.fogapps.com',
      metaDescription: 'UTF-8 텍스트, 16진수 바이트, 파일, Data URL을 지원하는 로컬 전용 RFC 4648 Base64 & Base64URL 워크벤치.',
      highlights: ['표준 / URL 안전', 'UTF-8 및 16진수', '파일 및 Data URL'],
      capabilities: [
        'RFC 4648 표준 (+ / =) 및 Base64URL (- _) 인코딩과 디코딩',
        'UTF-8 텍스트와 16진 바이트 양방향 변환 및 64자 PEM / 76자 MIME 줄바꿈 옵션',
        '자동 패딩 보정 디코딩과 엄격한 RFC 4648 잔여 비트 검증',
        '로컬 파일 Base64 / Data URL 인코딩, 이미지 미리보기 및 매직 바이트 MIME 감지',
      ],
      searchTerms: ['인코딩', '디코딩', '파일', '이미지'],
    },
    jwt: {
      title: 'JWT & JOSE 워크벤치',
      navLabel: 'JWT',
      shortDescription: 'JWS 검사·서명·검증, JWE 암호화·복호화, 키 생성 및 PEM·JWK 상호 변환을 수행합니다.',
      metaTitle: 'JWT & JOSE 워크벤치 — tools.fogapps.com',
      metaDescription: '브라우저 Web Crypto 기반 RFC 준수 로컬 JWT / JWS / JWE / JWK 워크벤치 (선택적 원격 JWKS 가져오기 지원).',
      highlights: ['JWS 검증·서명', 'JWE 암·복호화', '키 & JWK 스튜디오'],
      capabilities: [
        'PEM, X.509, JWK, JWKS 키로 컴팩트 JWS(HS*, RS*, PS*, ES*, EdDSA) 검사 및 서명 검증',
        'RFC 7519 및 OIDC 클레임 해설 표와 독립적인 서명·클레임 조건 검증',
        '브라우저 Web Crypto를 이용한 로컬 JWS 서명 및 JWE 암호화·복호화',
        '키 생성, PEM/JWK 변환 및 RFC 7638 SHA-256 JWK 썸프린트 계산',
        '명시적 원격 예외: “JWKS URL 가져오기” 클릭 시에만 브라우저에서 직접 요청하며 응답을 캐시하지 않습니다',
      ],
      searchTerms: ['토큰', '서명', '검증', '암호화', '키'],
    },
    sse: {
      title: 'SSE 스트림 뷰어',
      navLabel: 'SSE',
      shortDescription: '캡처한 SSE 스트림을 이벤트별로 재생하고 OpenAI·Anthropic 스트리밍 텍스트를 복원합니다.',
      metaTitle: 'SSE 스트림 뷰어 — tools.fogapps.com',
      metaDescription: '캡처된 Server-Sent Events 스트림을 브라우저 로컬에서 검사하고 타임라인으로 재생합니다.',
      highlights: ['이벤트 타임라인', '로컬 재생', '텍스트 델타'],
      capabilities: [
        'WHATWG SSE 프레이밍 규칙에 따라 붙여넣거나 불러온 UTF-8 SSE 기록을 로컬 파싱',
        '실시간 연결 없이 완료된 이벤트와 주석·제어 블록을 상세 확인',
        '이벤트 타임라인 단계별 재생 및 OpenAI·Anthropic 텍스트 델타 로컬 복원',
      ],
      searchTerms: ['이벤트 스트림', '재생', '타임라인'],
    },
    'prompt-diff': {
      title: '프롬프트 비교',
      navLabel: '프롬프트 비교',
      shortDescription: '프롬프트나 텍스트를 줄 또는 단어 단위로 로컬 비교하고 공백 옵션과 하이라이트를 제공합니다.',
      metaTitle: '프롬프트 비교 — tools.fogapps.com',
      metaDescription: '프롬프트와 텍스트 변경 사항을 줄·단어 단위로 브라우저에서 로컬 비교합니다.',
      highlights: ['줄·단어 비교', '공백 제어', '결과 복사'],
      capabilities: [
        '두 프롬프트나 문서를 줄 또는 단어 단위로 로컬 비교하고 색상 하이라이트 표시',
        '행 끝 공백 또는 공백 차이 무시 토글 및 비교 결과 복사 지원',
        '대용량 입력으로 탭이 멈추지 않도록 브라우저 내 비교 예산 제한 적용',
      ],
      searchTerms: ['비교', '차이', '공백'],
    },
    data: {
      title: 'JSON, YAML & TOML 변환기',
      navLabel: '데이터 변환',
      shortDescription: 'JSON, YAML, TOML을 상호 변환하거나 두 문서를 경로별로 비교해 변경된 값을 확인합니다.',
      metaTitle: 'JSON, YAML & TOML 변환기 — tools.fogapps.com',
      metaDescription: 'JSON, YAML, TOML 설정 변환과 구조화 값 비교를 브라우저 로컬에서 실행합니다.',
      highlights: ['포맷팅', 'JSON 압축', '값 비교'],
      capabilities: [
        'JSON, YAML, TOML 간 상호 변환과 JSON 정렬·압축을 로컬에서 실행',
        '객체 경로와 배열 인덱스별로 두 문서를 비교해 값 변경과 키 순서 차이를 구분',
        '설정 파일이나 비밀 값을 업로드하지 않고 브라우저 메모리에서만 처리',
      ],
      searchTerms: ['설정', '비교', '변환기'],
    },
    time: {
      title: '타임스탬프 & Cron',
      navLabel: '시간 & Cron',
      shortDescription: 'Unix 타임스탬프를 원하는 시간대로 변환하거나 IANA 시간대 기준 Cron 실행 일정을 미리 봅니다.',
      metaTitle: '타임스탬프 & Cron — tools.fogapps.com',
      metaDescription: 'Unix 초/밀리초와 ISO 8601 변환, 서머타임(DST) 경계 판별, Cron 다음 실행 시각 로컬 미리보기.',
      highlights: ['Unix 시간', 'ISO 8601', '시간대'],
      capabilities: [
        'Unix 초, 밀리초, 오프셋 포함 ISO 8601, 로컬 일시를 모든 IANA 시간대 간 변환',
        '서머타임(DST) 누락 구간과 중복 구간을 정확하게 탐지',
        '지정한 시간대에서 표준 5필드 Cron 표현식의 다음 5회 실행 시각 계산',
      ],
      searchTerms: ['날짜', '시간대', '서머타임', '일정'],
    },
    ids: {
      title: 'ID 생성 및 검사기',
      navLabel: '식별자',
      shortDescription: 'UUID v4/v7, ULID, NanoID를 일괄 생성하고 형식 검증 및 내장 타임스탬프를 확인합니다.',
      metaTitle: 'ID 생성 및 검사기 — tools.fogapps.com',
      metaDescription: 'UUID v4, UUID v7, ULID, NanoID 일괄 생성과 내장 생성 시각 검사를 브라우저에서 로컬 실행합니다.',
      highlights: ['UUID v4 & v7', 'ULID', 'NanoID'],
      capabilities: [
        '브라우저 암호학적 난수로 UUID v4, UUID v7, ULID, 21자 NanoID를 1~1,000개 일괄 생성',
        '형식·버전 비트를 판별하고 UUID v7 및 ULID에 포함된 생성 타임스탬프 추출',
        '서버 전송이나 식별자 로깅 전혀 없음',
      ],
      searchTerms: ['난수', '식별자', '일괄 생성'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: '스키마',
      shortDescription: 'JSON Schema로 Pydantic v2 모델을 만들거나 정적 Python 클래스 선언에서 스키마를 추출합니다.',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription: 'Python 실행 없이 브라우저 로컬에서 JSON Schema와 정적 Pydantic v2 선언을 상호 변환합니다.',
      highlights: ['중첩 모델', '별칭', '필드 제약'],
      capabilities: [
        'JSON Schema 객체 정의와 $defs 참조로부터 Pydantic v2 BaseModel 선언 생성',
        '브라우저 내 Lezer 파서로 Python 클래스 선언을 정적 분석해 JSON Schema 추출 (코드 미실행)',
        '타입 강제 변환, 기본값, 추가 필드 처리 관련 주의사항 안내',
      ],
      searchTerms: ['모델', '타입', '검증'],
    },
    trace: {
      title: '에이전트 트레이스 뷰어',
      navLabel: '에이전트 트레이스',
      shortDescription: '대화 기록 속 도구 호출, 결과, Span을 추적하고 오류 필터링과 사용량을 확인합니다.',
      metaTitle: '에이전트 트레이스 뷰어 — tools.fogapps.com',
      metaDescription: 'JSON/JSONL 에이전트 트레이스를 로컬로 불러와 도구 호출 매칭, Span 트리, 오류 필터, 사용량을 점검합니다.',
      highlights: ['도구 호출', 'Span', '사용량'],
      capabilities: [
        '기록된 JSON 또는 JSONL 대화 메시지, 도구 호출·결과, Span 로그를 로컬에서 불러오기',
        '항목 유형·오류 상태·검색어로 필터링하고 부모 Span 기준 들여쓰기 지원',
        '로그를 업로드하지 않고 전체 구조화 페이로드와 토큰 사용량 확인',
      ],
      searchTerms: ['로그', '디버그', '대화'],
    },
    mcp: {
      title: 'MCP 로그 검사기',
      navLabel: 'MCP 로그',
      shortDescription: '기록된 MCP 트래픽을 ID로 매칭하고 도구 실행 오류와 프로토콜 오류를 구분해 확인합니다.',
      metaTitle: 'MCP 로그 검사기 — tools.fogapps.com',
      metaDescription: '기록된 Model Context Protocol JSON-RPC 로그를 로컬 분석해 요청·응답 매칭과 입력 스키마 대조를 지원합니다.',
      highlights: ['tools/list', 'tools/call', '입력 스키마'],
      capabilities: [
        '실시간 MCP 서버에 연결하지 않고 기록된 JSON/JSONL 트래픽을 로컬에서 분석',
        'JSON-RPC ID로 요청과 응답을 매칭하고 프로토콜 오류와 도구 오류를 구분',
        'tools/list에서 발견한 입력 스키마와 tools/call 인자를 교차 확인',
      ],
      searchTerms: ['로그', '프로토콜', '도구 정의'],
    },
    tokenizer: {
      title: '토큰 카운터',
      navLabel: '토크나이저',
      shortDescription: '같은 텍스트에서 cl100k_base와 o200k_base의 토큰 수, 분할 조각, 토큰 ID를 비교합니다.',
      metaTitle: '토큰 카운터 — tools.fogapps.com',
      metaDescription: '로컬 Web Worker에서 cl100k_base와 o200k_base의 BPE 토큰 수, 분할 조각, 토큰 ID를 비교합니다.',
      highlights: ['토큰 ID', 'UTF-8 바이트', '비교'],
      capabilities: [
        '전용 로컬 Web Worker에서 cl100k_base와 o200k_base BPE 토크나이징 실행',
        '토큰 수, UTF-8 바이트 크기, 공백 기호가 표시된 분할 조각을 나란히 비교',
        '최대 128 KiB UTF-8 입력 지원 및 모델 API 호출 없이 전체 토큰 ID 복사 가능',
      ],
      searchTerms: ['토큰', '카운트', '분할'],
    },
    messages: {
      title: 'LLM 요청 변환기',
      navLabel: 'LLM 요청',
      shortDescription: 'OpenAI Chat Completions, Responses, Anthropic Messages, Gemini SDK 간 요청 형식을 변환합니다.',
      metaTitle: 'LLM 요청 변환기 — tools.fogapps.com',
      metaDescription: 'OpenAI Chat Completions, Responses, Anthropic Messages, Gemini generateContent SDK 요청 JSON을 로컬 변환합니다.',
      highlights: ['텍스트', '도구 호출', '필드 검사'],
      capabilities: [
        '텍스트 메시지와 완료된 클라이언트 함수 호출을 12개 변환 방향 전체에서 로컬 상호 변환',
        '도구 호출·결과 ID 일치 여부를 검증하고 지원되지 않는 필드를 사전 차단',
        '모델 ID, 시스템 지침 우선순위, 토큰 한도, 스트리밍 옵션 차이를 경고로 표시',
      ],
      searchTerms: ['프로토콜 변환', '요청', '모델'],
    },
  },
  pwa: {
    install: '앱 설치',
    installIos: '홈 화면에 추가',
    iosGuideRegion: 'iOS 설치 안내',
    iosGuideTitle: 'iPhone / iPad에서 독립 앱으로 설치',
    iosGuideBody:
      'Safari에서 공유 버튼 → “홈 화면에 추가”를 선택하세요. 설치 후 온라인 상태에서 앱을 한 번 열면 모든 도구를 오프라인에서도 사용할 수 있습니다.',
    close: '닫기',
    updateReady:
      '새 버전이 준비되었습니다. 입력 중인 내용은 방해받지 않습니다. 작업을 저장한 뒤 tools.fogapps.com 탭과 창을 모두 닫고 다시 열면 업데이트됩니다.',
  },
  errorBoundary: {
    badge: '도구 로드 실패',
    offlineTitle: '현재 오프라인 상태입니다',
    onlineTitle: '이 도구 모듈을 불러오지 못했습니다',
    offlineBody: '이 도구를 불러오려면 네트워크 연결이 필요합니다. 연결이 복구되면 다시 시도해 주세요.',
    onlineBody:
      '네트워크 문제이거나 새 버전 배포로 기존 페이지 참조가 만료되었을 수 있습니다. 다시 시도하거나 페이지를 새로고침하세요.',
    retry: '다시 시도',
    reload: '페이지 새로고침',
    backToAll: '모든 도구로 돌아가기',
  },
  notFound: {
    metaTitle: '404 — 도구를 찾을 수 없음 | tools.fogapps.com',
    title: '도구를 찾을 수 없습니다',
    description:
      '이 경로에 연결된 도구가 없습니다. 도구 허브로 돌아가 사용할 워크벤치를 선택하세요.',
    backButton: '모든 도구로 돌아가기',
  },
  footer: {
    note: '로컬 처리 · 로그인 없음',
    blogLink: '블로그',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default ko;
