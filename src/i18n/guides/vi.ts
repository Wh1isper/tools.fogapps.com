import type { GuideMessages } from './types';

export default {
  workflowTitle: 'Gỡ lỗi bản ghi API LLM ngay trên thiết bị',
  referenceTitle: 'Hướng dẫn bàn công cụ',
  sampleInput: 'Dữ liệu mẫu tổng hợp',
  visibleOutput: 'Kết quả hiển thị (trích đoạn)',
  scopeTitle: 'Phạm vi và quyền riêng tư',
  nextTools: 'Tiếp tục với',
  local: 'Miễn phí, không cần tài khoản. Dữ liệu được xử lý trong trình duyệt.',
  offline: 'Để mở lại khi mất kết nối, hãy cài ứng dụng và mở một lần khi có mạng để chuẩn bị tài nguyên ngoại tuyến. Lượt truy cập đầu tiên thông thường không đăng ký Service Worker.',
  countTokens: 'Đếm token BPE (A/B Δ)',
  countSizeLimit: 'Mỗi bên nhận tối đa 128 KiB văn bản UTF-8.',
  inspectTokens: 'Xem các mảnh và mã token',
  tools: {
    messages: {
      title: 'Công cụ chuyển đổi yêu cầu LLM: OpenAI, Anthropic và Gemini',
      task: 'Chuyển đổi JSON yêu cầu giữa OpenAI Chat Completions, OpenAI Responses, Anthropic Messages và SDK Gemini generateContent, có kiểm tra trường và cảnh báo theo nhà cung cấp.',
      scope: 'Chuyển đổi tin nhắn văn bản và lời gọi hàm phía máy khách đã hoàn tất. Ví dụ chuyển Chat Completions sang Gemini và báo rằng tùy chọn stream bị loại bỏ. Bộ tách token đếm BPE OpenAI chính xác cho văn bản thô, không tính phí yêu cầu của nhà cung cấp.',
    },
    sse: {
      title: 'Trình xem bản ghi SSE và phát lại văn bản OpenAI/Anthropic',
      task: 'Phát lại các khung data đã ghi theo chuẩn WHATWG Server-Sent Events (SSE) và ghép những phần văn bản tăng dần nhận diện được của OpenAI hoặc Anthropic.',
      scope: 'Xử lý luồng đã ghi, không kết nối với điểm cuối và không tái tạo toàn bộ JSON có cấu trúc của tool_calls. Kết thúc mỗi sự kiện bằng một dòng trống để sự kiện được phát.',
    },
    trace: {
      title: 'Trình xem dấu vết LLM cho nhật ký JSON và JSONL',
      task: 'Xem các lượt hội thoại, lời gọi công cụ, mức sử dụng và span có thời gian đã ghi ở dạng JSON hoặc JSONL trong danh sách có bộ lọc.',
      scope: 'Chế độ cây chỉ thụt lề bản ghi con khi mã span và mã cha khớp. Để hiện thời lượng, cần có giá trị rõ ràng hoặc thời điểm bắt đầu và kết thúc hợp lệ.',
    },
    mcp: {
      title: 'Trình kiểm tra ngoại tuyến nhật ký MCP JSON-RPC',
      task: 'Kiểm tra bản ghi MCP qua stdio ở dạng JSON hoặc JSONL: đọc lược đồ tools/list và đối số tools/call, ghép lời gọi theo mã JSON-RPC và phân biệt lỗi giao thức với lỗi công cụ.',
      scope: 'Đọc bản ghi có sẵn. Khác với MCP Inspector chạy bằng npx, công cụ này không khởi động máy chủ, gọi công cụ hay kết nối trực tiếp.',
    },
    'prompt-diff': {
      title: 'So sánh prompt song song và chênh lệch token BPE chính xác',
      task: 'Đặt hai phiên bản prompt cạnh nhau để so theo dòng hoặc từ. Khi được yêu cầu, đếm chính xác token BPE OpenAI cl100k_base và o200k_base cho cả hai bên rồi hiển thị chênh lệch có dấu của token và byte UTF-8.',
      scope: 'Đếm văn bản thô với OpenAI cl100k_base và o200k_base trong worker của trình duyệt. Con số này không phải số dùng để tính phí chính xác của Claude hay Gemini.',
    },
    tokenizer: {
      title: 'Bộ đếm token BPE OpenAI chính xác và mã token',
      task: 'Dán văn bản thô để so sánh số lượng token chính xác, ranh giới các mảnh và mã token của OpenAI cl100k_base và o200k_base.',
      scope: 'Đếm toàn bộ văn bản tối đa 128 KiB và hiển thị 300 mảnh token đầu tiên cho mỗi kiểu mã hóa. Không tính phần đóng gói yêu cầu hay quy tắc tính phí của nhà cung cấp.',
    },
    jwt: {
      title: 'Bộ giải mã JWT cục bộ và bàn công cụ JOSE',
      task: 'Giải mã JWT, xác minh và ký JWS, mã hóa và giải mã JWE dạng gọn, chuyển đổi khóa PEM/X.509 và JWK/JWKS, và tính dấu vân tay JWK SHA-256 theo RFC 7638.',
      scope: 'Giải mã không xác minh chữ ký. Các thao tác JOSE sử dụng Web Crypto cục bộ trong trình duyệt. Chỉ khi nhấp nút lấy JWKS từ URL thì mới liên hệ máy chủ từ xa, và phản hồi không bao giờ được lưu đệm. Token và khóa bí mật mẫu chỉ dành cho kiểm thử.',
    },
  },
} satisfies GuideMessages;
