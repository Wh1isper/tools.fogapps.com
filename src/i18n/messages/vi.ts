import ai from '../workbenches/ai/vi';
import core from '../workbenches/core/vi';
import crypto from '../workbenches/crypto/vi';
import type { AppMessages } from './en';

const vi: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — Công cụ lập trình chạy cục bộ',
    siteDescription:
      'Bộ tiện ích lập trình cục bộ trên trình duyệt cho Base64, JWT & JOSE, luồng SSE, so sánh prompt, JSON/YAML/TOML, dấu thời gian/cron, ID, Pydantic/JSON Schema, trace tác nhân, nhật ký MCP, token BPE và chuyển đổi yêu cầu LLM.',
    ogTitle: 'tools.fogapps.com — Công cụ lập trình chạy cục bộ',
    ogDescription:
      'Bộ công cụ lập trình nhanh, chạy hoàn toàn trên trình duyệt với Web API và Web Crypto gốc. Dữ liệu luôn ở lại thiết bị của bạn.',
    twitterDescription:
      'Công cụ lập trình cục bộ bởi Wh1isper: Base64, JWT/JOSE, định dạng dữ liệu, cron, token và giao thức LLM.',
  },
  nav: {
    skipToContent: 'Chuyển tới nội dung chính',
    allTools: 'Tất cả công cụ',
    chooseTool: 'Chọn một công cụ',
    toolNavigation: 'Điều hướng công cụ',
    localOnly: 'Chỉ cục bộ',
    localOnlyTitle:
      'Xử lý dữ liệu cục bộ bằng Web API và Web Crypto (chỉ nút tải URL JWKS trong JWT mới gửi yêu cầu từ xa)',
    languageLabel: 'Đổi ngôn ngữ',
    followBrowser: 'Theo trình duyệt ({language})',
    loadError: 'Không thể tải gói ngôn ngữ. Vui lòng thử lại.',
    retry: 'Thử lại',
    loading: 'Đang tải…',
  },
  hub: {
    headline: 'Công cụ lập trình ngay trên trình duyệt',
    description:
      'So sánh cấu hình, phát lại luồng sự kiện và kiểm tra token hoặc lời gọi công cụ tại chỗ. Dữ liệu của bạn không rời khỏi thiết bị.',
    filterPlaceholder: 'Tìm công cụ: JSON, Cron, Gemini…',
    filterClear: 'Xóa',
    noMatches: 'Không có công cụ nào khớp với bộ lọc này.',
    countLabel: '{shown} / {total} công cụ',
    quickAccess: 'Truy cập nhanh',
    favorites: 'Yêu thích',
    recent: 'Gần đây',
    availableTools: 'Công cụ hiện có',
    addFavorite: 'Thêm {tool} vào yêu thích',
    removeFavorite: 'Xóa {tool} khỏi yêu thích',
    openTool: 'Mở {tool}',
    staticRuntimeNote:
      'Chạy cục bộ trên trình duyệt bằng Web API gốc và Web Crypto. Hãy bật JavaScript để sử dụng bàn làm việc tương tác.',
    staticJwtRuntimeNote:
      'Chạy cục bộ trên trình duyệt bằng Web Crypto. Chỉ khi bạn nhấp “Tải URL JWKS” trình duyệt mới gửi yêu cầu mạng trực tiếp một cách tường minh; phản hồi không bao giờ được lưu bộ nhớ đệm.',
  },
  categories: {
    encoding: 'Mã hóa & token',
    data: 'Dữ liệu & lược đồ',
    time: 'Thời gian & ID',
    streaming: 'Luồng & dấu vết',
    ai: 'Công cụ AI',
  },
  tools: {
    base64: {
      title: 'Công cụ Base64',
      navLabel: 'Base64',
      shortDescription:
        'Mã hóa hoặc giải mã văn bản, hex, tệp và Data URL. Chuyển đổi giữa Base64 chuẩn và Base64URL.',
      metaTitle: 'Công cụ Base64 — tools.fogapps.com',
      metaDescription:
        'Công cụ Base64 & Base64URL chuẩn RFC 4648 chạy cục bộ cho văn bản UTF-8, byte hex, tệp và Data URL.',
      highlights: ['Chuẩn & URL-Safe', 'UTF-8 & byte hex', 'Tệp & Data URL'],
      capabilities: [
        'Mã hóa và giải mã RFC 4648 Chuẩn (+ / =) và Base64URL (- _)',
        'Chuyển đổi hai chiều giữa văn bản UTF-8 và byte hex với tùy chọn ngắt dòng 64 ký tự PEM hoặc 76 ký tự MIME',
        'Giải mã tự bổ sung padding linh hoạt kèm kiểm tra nghiêm ngặt bit dư chuẩn RFC 4648',
        'Mã hóa tệp cục bộ sang Base64 / Data URL với xem trước ảnh và nhận diện MIME theo magic-byte',
      ],
      searchTerms: ['mã hóa', 'giải mã', 'tệp', 'hình ảnh'],
    },
    jwt: {
      title: 'Công cụ JWT & JOSE',
      navLabel: 'JWT',
      shortDescription:
        'Kiểm tra, ký và xác minh JWS, mã hóa hoặc giải mã JWE và chuyển đổi khóa giữa PEM và JWK.',
      metaTitle: 'Công cụ JWT & JOSE — tools.fogapps.com',
      metaDescription:
        'Công cụ JWT, JWS, JWE và JWK chuẩn RFC chạy cục bộ bằng Web Crypto, hỗ trợ tải URL JWKS tường minh khi cần.',
      highlights: ['Xác minh & ký JWS', 'Mã hóa & giải mã JWE', 'Xưởng khóa & JWK'],
      capabilities: [
        'Kiểm tra và xác minh token JWS gọn (HS*, RS*, PS*, ES*, EdDSA) bằng khóa PEM, X.509, JWK hoặc JWKS',
        'Bảng chú thích claim RFC 7519 và OIDC với kiểm tra chữ ký và claim độc lập',
        'Ký JWS và mã hóa/giải mã JWE cục bộ ngay trên trình duyệt bằng Web Crypto',
        'Xưởng khóa & JWK để tạo khóa, chuyển đổi PEM/JWK và tính dấu vân tay SHA-256 RFC 7638',
        'Ngoại lệ mạng tường minh: chỉ khi nhấp “Tải URL JWKS” trình duyệt mới liên hệ trực tiếp tới máy chủ từ xa',
      ],
      searchTerms: ['chữ ký', 'xác minh', 'mã hóa', 'khóa'],
    },
    sse: {
      title: 'Trình xem luồng SSE',
      navLabel: 'SSE',
      shortDescription:
        'Phát lại bản ghi SSE theo từng sự kiện và ghép lại văn bản truyền phát từ OpenAI hoặc Anthropic.',
      metaTitle: 'Trình xem luồng SSE — tools.fogapps.com',
      metaDescription:
        'Kiểm tra và phát lại các bản ghi luồng Server-Sent Events cục bộ ngay trên trình duyệt.',
      highlights: ['Dòng thời gian', 'Phát lại cục bộ', 'Đoạn văn bản'],
      capabilities: [
        'Phân tích bản ghi UTF-8 Server-Sent Events được dán hoặc nhập theo khung WHATWG SSE',
        'Kiểm tra sự kiện phát đi và khối chú thích/điều khiển mà không mở kết nối mạng trực tiếp',
        'Đi từng bước hoặc phát lại dòng sự kiện và ghép lại phần tăng thêm văn bản của OpenAI hoặc Anthropic tại chỗ',
      ],
      searchTerms: ['sự kiện', 'phát lại', 'dòng thời gian'],
    },
    'prompt-diff': {
      title: 'So sánh Prompt',
      navLabel: 'So sánh Prompt',
      shortDescription:
        'So sánh prompt hoặc văn bản khác theo dòng hoặc từ với tô sáng cục bộ và tùy chọn khoảng trắng.',
      metaTitle: 'So sánh Prompt — tools.fogapps.com',
      metaDescription:
        'So sánh thay đổi trong prompt và văn bản theo dòng hoặc từ cục bộ ngay trên trình duyệt.',
      highlights: ['So sánh dòng & từ', 'Tùy chọn khoảng trắng', 'Sao chép kết quả'],
      capabilities: [
        'So sánh cục bộ hai prompt hoặc bản nháp văn bản theo dòng hoặc từ với tô sáng màu rõ ràng',
        'Bật/tắt bỏ qua khoảng trắng đầu cuối dòng hoặc giữa các từ và sao chép kết quả đã định dạng',
        'Giới hạn ngân sách tính toán ngay trên trình duyệt để dữ liệu lớn không làm treo tab',
      ],
      searchTerms: ['so sánh', 'văn bản', 'khoảng trắng'],
    },
    data: {
      title: 'Chuyển đổi JSON, YAML & TOML',
      navLabel: 'Chuyển dữ liệu',
      shortDescription:
        'Chuyển đổi qua lại JSON, YAML và TOML, hoặc so sánh hai tài liệu để thấy chính xác giá trị nào đổi.',
      metaTitle: 'Chuyển đổi JSON, YAML & TOML — tools.fogapps.com',
      metaDescription:
        'Chuyển đổi cấu hình JSON, YAML, TOML và so sánh giá trị có cấu trúc cục bộ trên trình duyệt.',
      highlights: ['Định dạng', 'Nén gọn JSON', 'So sánh giá trị'],
      capabilities: [
        'Chuyển đổi sạch sẽ giữa JSON, YAML và TOML cùng định dạng hoặc nén gọn JSON tại chỗ',
        'So sánh hai tài liệu theo đường dẫn đối tượng và chỉ số mảng để chỉ rõ thay đổi giá trị hoặc thứ tự khóa',
        'Chạy hoàn toàn trong bộ nhớ, không tải lên tệp cấu hình hay thông tin nhạy cảm',
      ],
      searchTerms: ['định dạng', 'nén gọn', 'chuyển đổi'],
    },
    time: {
      title: 'Dấu thời gian & Cron',
      navLabel: 'Thời gian & Cron',
      shortDescription:
        'Chuyển dấu thời gian Unix sang giờ địa phương hoặc xem trước lịch chạy cron ở bất kỳ múi giờ IANA nào.',
      metaTitle: 'Dấu thời gian & Cron — tools.fogapps.com',
      metaDescription:
        'Chuyển đổi giây/mili-giây Unix và ISO 8601, kiểm tra chuyển giờ mùa hè và xem trước lịch cron cục bộ.',
      highlights: ['Giờ Unix', 'ISO 8601', 'Múi giờ'],
      capabilities: [
        'Chuyển đổi giây Unix, mili-giây Unix, ISO 8601 kèm độ lệch và ngày giờ địa phương trên mọi múi giờ IANA',
        'Phát hiện chính xác khoảng trống và khung giờ trùng lặp khi đổi giờ mùa hè (DST)',
        'Xem trước năm lần chạy tiếp theo của biểu thức cron 5 trường chuẩn theo múi giờ đã chọn',
      ],
      searchTerms: ['ngày giờ', 'múi giờ', 'đồng hồ'],
    },
    ids: {
      title: 'Tạo & kiểm tra ID',
      navLabel: 'ID',
      shortDescription:
        'Tạo hàng loạt UUID v4/v7, ULID hoặc NanoID. Kiểm tra định dạng và đọc dấu thời gian nhúng bên trong.',
      metaTitle: 'Tạo & kiểm tra ID — tools.fogapps.com',
      metaDescription:
        'Tạo hàng loạt UUID v4, UUID v7, ULID, NanoID và kiểm tra dấu thời gian nhúng cục bộ trên trình duyệt.',
      highlights: ['UUID v4 & v7', 'ULID', 'NanoID'],
      capabilities: [
        'Tạo theo lô từ 1 đến 1.000 mã UUID v4, UUID v7, ULID hoặc NanoID 21 ký tự bằng CSPRNG của trình duyệt',
        'Kiểm tra cấu trúc, bit phiên bản/biến thể và trích xuất thời điểm tạo nhúng trong UUID v7 và ULID',
        'Không gửi yêu cầu máy chủ và không ghi nhật ký mã định danh',
      ],
      searchTerms: ['ngẫu nhiên', 'định danh', 'hàng loạt'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'Lược đồ',
      shortDescription:
        'Biến JSON Schema thành mô hình Pydantic v2 hoặc trích xuất lược đồ từ khai báo Python tĩnh.',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription:
        'Chuyển đổi giữa mô hình JSON Schema và khai báo Python Pydantic v2 tĩnh cục bộ mà không cần chạy Python.',
      highlights: ['Mô hình lồng nhau', 'Bí danh', 'Ràng buộc trường'],
      capabilities: [
        'Sinh khai báo Pydantic v2 BaseModel từ định nghĩa đối tượng JSON Schema và tham chiếu $defs',
        'Trích xuất JSON Schema từ khai báo lớp Python tĩnh bằng bộ phân tích Lezer cục bộ mà không chạy Python',
        'Cảnh báo các lưu ý ngữ nghĩa về ép kiểu, giá trị mặc định tùy chọn và xử lý trường thừa',
      ],
      searchTerms: ['mô hình', 'kiểm lệ', 'lược đồ'],
    },
    trace: {
      title: 'Trình xem trace tác nhân',
      navLabel: 'Trace tác nhân',
      shortDescription:
        'Theo dõi hội thoại qua các lời gọi công cụ, kết quả và span. Lọc lỗi và kiểm tra mức tiêu thụ.',
      metaTitle: 'Trình xem trace tác nhân — tools.fogapps.com',
      metaDescription:
        'Nhập trace tác nhân JSON hoặc JSONL cục bộ để ghép lời gọi công cụ, xem span, lọc lỗi và kiểm tra mức sử dụng.',
      highlights: ['Lời gọi công cụ', 'Span', 'Tiêu thụ'],
      capabilities: [
        'Nhập cục bộ nhật ký JSON hoặc JSONL gồm tin nhắn, lời gọi công cụ, kết quả và span',
        'Lọc theo loại mục, trạng thái lỗi hoặc từ khóa và thụt lề các span cha/con lồng nhau',
        'Xem toàn bộ dữ liệu cấu trúc và lượng token tiêu thụ mà không cần tải nhật ký lên máy chủ',
      ],
      searchTerms: ['tác nhân', 'gỡ lỗi', 'hội thoại'],
    },
    mcp: {
      title: 'Trình kiểm tra nhật ký MCP',
      navLabel: 'Nhật ký MCP',
      shortDescription:
        'Kiểm tra lưu lượng MCP đã ghi. Ghép yêu cầu với phản hồi và phân biệt lỗi công cụ với lỗi giao thức.',
      metaTitle: 'Trình kiểm tra nhật ký MCP — tools.fogapps.com',
      metaDescription:
        'Kiểm tra nhật ký JSON-RPC Model Context Protocol đã ghi cục bộ, ghép yêu cầu với phản hồi và lược đồ công cụ.',
      highlights: ['tools/list', 'tools/call', 'Lược đồ đầu vào'],
      capabilities: [
        'Nhập cục bộ lưu lượng MCP JSON hoặc JSONL đã ghi mà không cần kết nối tới máy chủ MCP trực tiếp',
        'Ghép cặp yêu cầu và phản hồi JSON-RPC theo ID và tách bạch lỗi giao thức với lỗi thực thi công cụ',
        'Đối chiếu lời gọi tools/call với lược đồ đầu vào thu được từ tools/list',
      ],
      searchTerms: ['giao thức', 'máy chủ', 'lời gọi'],
    },
    tokenizer: {
      title: 'Bộ đếm Token',
      navLabel: 'Tokenizer',
      shortDescription:
        'So sánh số token của cl100k_base và o200k_base và xem từng bộ mã hóa tách cùng một văn bản ra sao.',
      metaTitle: 'Bộ đếm Token — tools.fogapps.com',
      metaDescription:
        'So sánh số lượng token BPE, mảnh token và ID token của cl100k_base và o200k_base cục bộ trong Web Worker.',
      highlights: ['ID Token', 'Byte UTF-8', 'So sánh'],
      capabilities: [
        'Chạy tách token BPE cl100k_base và o200k_base cục bộ bên trong Web Worker riêng biệt',
        'So sánh số token, độ dài byte và ranh giới mảnh token với ký hiệu khoảng trắng dễ nhìn',
        'Sao chép toàn bộ danh sách ID token tới giới hạn 128 KiB UTF-8 mà không gọi API mô hình nào',
      ],
      searchTerms: ['đếm', 'token', 'prompt'],
    },
    messages: {
      title: 'Chuyển đổi yêu cầu LLM',
      navLabel: 'Yêu cầu LLM',
      shortDescription:
        'Chuyển đổi yêu cầu giữa OpenAI Chat Completions, Responses, Anthropic Messages và định dạng Gemini SDK.',
      metaTitle: 'Chuyển đổi yêu cầu LLM — tools.fogapps.com',
      metaDescription:
        'Chuyển đổi JSON yêu cầu LLM cục bộ giữa OpenAI Chat Completions, Responses, Anthropic Messages và Gemini generateContent.',
      highlights: ['Văn bản', 'Lời gọi công cụ', 'Kiểm tra trường'],
      capabilities: [
        'Chuyển đổi cục bộ tin nhắn văn bản và lời gọi hàm phía client đã hoàn tất theo đủ 12 chiều định dạng',
        'Xác thực cặp ID gọi/kết quả công cụ và từ chối các trường không được hỗ trợ trước khi chuyển đổi',
        'Hiển thị cảnh báo riêng theo nhà cung cấp về ID mô hình, chỉ dẫn hệ thống, giới hạn token và cờ stream',
      ],
      searchTerms: ['chat completions', 'giao thức', 'chuyển đổi'],
    },
  },
  pwa: {
    install: 'Cài đặt',
    installIos: 'Cài đặt (iOS)',
    iosGuideRegion: 'Hướng dẫn cài đặt trên iOS',
    iosGuideTitle: 'Cài đặt như ứng dụng độc lập trên iOS',
    iosGuideBody:
      'Trong Safari, chạm Chia sẻ → Thêm vào Màn hình chính. Sau khi cài xong, mở ứng dụng từ Màn hình chính một lần khi có mạng để toàn bộ công cụ chạy ngoại tuyến.',
    close: 'Đóng',
    updateReady:
      'Phiên bản mới đã sẵn sàng mà không làm gián đoạn công việc của bạn. Hãy lưu dữ liệu, đóng tất cả tab hoặc cửa sổ tools.fogapps.com rồi mở lại để cập nhật.',
  },
  errorBoundary: {
    badge: 'TẢI CÔNG CỤ THẤT BẠI',
    offlineTitle: 'Bạn hiện đang ngoại tuyến',
    onlineTitle: 'Không thể tải mô-đun công cụ này',
    offlineBody: 'Công cụ này cần kết nối mạng để tải. Hãy kết nối lại rồi thử lại.',
    onlineBody:
      'Yêu cầu thất bại do sự cố mạng hoặc phiên bản mới vừa được triển khai. Hãy thử tải lại công cụ hoặc tải lại trang để lấy bản mới nhất.',
    retry: 'Thử lại',
    reload: 'Tải lại trang',
    backToAll: 'Về tất cả công cụ',
  },
  notFound: {
    metaTitle: '404 — Không tìm thấy công cụ | tools.fogapps.com',
    title: 'Không tìm thấy công cụ',
    description:
      'Không có tiện ích nào ở đường dẫn này. Quay lại trung tâm công cụ để chọn một công cụ khả dụng.',
    backButton: 'Về tất cả công cụ',
  },
  footer: {
    note: 'Xử lý cục bộ · Không cần đăng nhập',
    blogLink: 'Blog',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default vi;
