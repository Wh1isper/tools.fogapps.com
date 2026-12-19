export type ToolId = 'base64' | 'jwt';
export type ToolAccent = 'mint' | 'sky' | 'tangerine' | 'lavender';

export interface ToolDefinition {
  id: ToolId;
  index: string;
  path: string;
  accent: ToolAccent;
  rfcBadge: string;
  title: { en: string; zh: string };
  navLabel: { en: string; zh: string };
  shortDescription: { en: string; zh: string };
  highlights: { en: readonly string[]; zh: readonly string[] };
  keywords: readonly string[];
  metaTitle: { en: string; zh: string };
  metaDescription: { en: string; zh: string };
}

/**
 * Declarative tool registry. Adding a future tool only requires one entry here
 * and a matching route view in App.tsx.
 */
export const TOOL_REGISTRY: readonly ToolDefinition[] = [
  {
    id: 'base64',
    index: '01',
    path: '/base64',
    accent: 'mint',
    rfcBadge: 'RFC 4648',
    title: {
      en: 'Base64 Workbench',
      zh: 'Base64 编解码工作台',
    },
    navLabel: {
      en: 'Base64',
      zh: 'Base64',
    },
    shortDescription: {
      en: 'Bidirectional UTF-8, Hex, File, and Data URL encoder & decoder with Standard/URL-Safe variants, PEM/MIME wrapping, and magic-byte detection.',
      zh: '双向 UTF-8、十六进制、文件与 Data URL 编解码，支持标准与 URL 安全变体、PEM/MIME 换行及魔数类型识别。',
    },
    highlights: {
      en: ['Standard & URL-Safe', 'UTF-8 & Hex Bytes', 'File & Data URL'],
      zh: ['标准 / URL 安全', 'UTF-8 与十六进制', '文件与 Data URL'],
    },
    keywords: ['base64', 'base64url', 'rfc4648', 'utf8', 'hex', 'file', 'data url', 'mime', 'pem', '编码', '解码'],
    metaTitle: {
      en: 'Base64 Workbench — tools.fogapps.com',
      zh: 'Base64 编解码工作台 — tools.fogapps.com',
    },
    metaDescription: {
      en: 'Local-only RFC 4648 Base64 & Base64URL workbench for UTF-8 text, Hex bytes, files, and Data URLs.',
      zh: '纯本地运行的 RFC 4648 Base64 / Base64URL 工具，支持 UTF-8 文本、十六进制字节、文件与 Data URL。',
    },
  },
  {
    id: 'jwt',
    index: '02',
    path: '/jwt',
    accent: 'sky',
    rfcBadge: 'RFC 7515-7519',
    title: {
      en: 'JWT & JOSE Workbench',
      zh: 'JWT 与 JOSE 工作台',
    },
    navLabel: {
      en: 'JWT',
      zh: 'JWT',
    },
    shortDescription: {
      en: 'Inspect, verify, and sign JWS tokens, encrypt & decrypt JWE payloads, generate Web Crypto keys, and convert PEM / JWK with RFC 7638 thumbprints.',
      zh: '解析、验签与签发 JWS，加解密 JWE，基于浏览器 Web Crypto 生成密钥对并互转 PEM / JWK 与计算 RFC 7638 指纹。',
    },
    highlights: {
      en: ['JWS Verify & Sign', 'JWE Encrypt & Decrypt', 'Key & JWK Studio'],
      zh: ['JWS 验签与签发', 'JWE 加密与解密', '密钥与 JWK 工坊'],
    },
    keywords: [
      'jwt',
      'jws',
      'jwe',
      'jwk',
      'jwks',
      'jose',
      'pem',
      'hs256',
      'rs256',
      'es256',
      'eddsa',
      'ecdh',
      'thumbprint',
      '令牌',
      '验签',
      '加密',
    ],
    metaTitle: {
      en: 'JWT & JOSE Workbench — tools.fogapps.com',
      zh: 'JWT 与 JOSE 工作台 — tools.fogapps.com',
    },
    metaDescription: {
      en: 'Local-only RFC-compliant JWT, JWS, JWE, and JWK workbench powered by browser Web Crypto.',
      zh: '纯本地、遵循 RFC 标准的 JWT / JWS / JWE / JWK 工作台，基于浏览器 Web Crypto 实现。',
    },
  },
] as const;

export function findToolByPath(pathname: string): ToolDefinition | undefined {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return TOOL_REGISTRY.find((tool) => tool.path === normalized);
}
