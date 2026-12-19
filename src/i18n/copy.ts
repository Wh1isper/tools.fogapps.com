import type { Locale } from './locale';

export const HEADER_ANNOTATIONS: Record<string, { en: string; zh: string }> = {
  alg: { en: 'Cryptographic algorithm (RFC 7515/7518)', zh: '签名或密钥管理算法 (RFC 7515/7518)' },
  typ: { en: 'Token media type (RFC 7519 §5.1)', zh: '令牌媒体类型 (RFC 7519 §5.1)' },
  kid: { en: 'Key ID hint for JWKS lookup', zh: '密钥标识，用于匹配 JWKS' },
  cty: { en: 'Content type (e.g. "JWT" for nested JWT)', zh: '内容类型（嵌套 JWT 时通常为 "JWT"）' },
  crit: { en: 'Critical header extensions that must be understood', zh: '必须被验证方理解的关键扩展头字段' },
  jku: { en: 'JWK Set URL (verify trusted origin before fetching)', zh: 'JWK Set 地址（拉取前务必校验可信域名）' },
  x5u: { en: 'X.509 certificate chain URL', zh: 'X.509 证书链地址' },
  jwk: { en: 'Embedded JSON Web Key', zh: '内嵌 JSON Web Key' },
  b64: { en: 'Unencoded payload option (RFC 7797)', zh: '是否对 Payload 做 Base64URL 编码 (RFC 7797)' },
  enc: { en: 'JWE content encryption algorithm (RFC 7516)', zh: 'JWE 内容加密算法 (RFC 7516)' },
  zip: { en: 'Compression algorithm applied before encryption', zh: '加密前使用的压缩算法' },
  epk: { en: 'Ephemeral public key for ECDH-ES key agreement', zh: 'ECDH-ES 密钥协商使用的临时公钥' },
  apu: { en: 'Agreement PartyUInfo (base64url)', zh: '密钥协商发送方附加信息 (PartyUInfo)' },
  apv: { en: 'Agreement PartyVInfo (base64url)', zh: '密钥协商接收方附加信息 (PartyVInfo)' },
  iv: { en: 'Initialization vector for AES-GCMKW', zh: 'AES-GCMKW 密钥包装初始化向量' },
  tag: { en: 'Authentication tag for AES-GCMKW', zh: 'AES-GCMKW 认证标签' },
  p2s: { en: 'PBES2 salt input (base64url)', zh: 'PBES2 盐值输入 (base64url)' },
  p2c: { en: 'PBES2 iteration count', zh: 'PBES2 迭代次数' },
};

export const CLAIM_ANNOTATIONS: Record<
  string,
  { en: string; zh: string; rfc?: string; isTimestamp?: boolean }
> = {
  iss: { en: 'Issuer', zh: '签发方', rfc: 'RFC 7519 §4.1.1' },
  sub: { en: 'Subject', zh: '主体标识', rfc: 'RFC 7519 §4.1.2' },
  aud: { en: 'Audience', zh: '受众', rfc: 'RFC 7519 §4.1.3' },
  exp: { en: 'Expiration Time', zh: '过期时间', rfc: 'RFC 7519 §4.1.4', isTimestamp: true },
  nbf: { en: 'Not Before', zh: '生效时间', rfc: 'RFC 7519 §4.1.5', isTimestamp: true },
  iat: { en: 'Issued At', zh: '签发时间', rfc: 'RFC 7519 §4.1.6', isTimestamp: true },
  jti: { en: 'JWT ID', zh: '令牌唯一编号', rfc: 'RFC 7519 §4.1.7' },
  scope: { en: 'OAuth 2.0 Scope', zh: 'OAuth 2.0 权限范围', rfc: 'RFC 8693' },
  azp: { en: 'Authorized Party', zh: '授权客户端', rfc: 'OIDC Core' },
  nonce: { en: 'Replay-protection Nonce', zh: '防重放随机数', rfc: 'OIDC Core' },
  auth_time: { en: 'Authentication Time', zh: '认证完成时间', rfc: 'OIDC Core', isTimestamp: true },
  sid: { en: 'Session ID', zh: '会话标识', rfc: 'OIDC Session' },
};

export const SITE_COPY = {
  en: {
    htmlLang: 'en',
    siteTitle: 'tools.fogapps.com — Local-Only Developer Tools',
    siteDescription:
      'Browser-local developer utilities by Wh1isper: RFC 4648 Base64 workbench and RFC-compliant JWT & JOSE studio. Zero backend, zero tracking.',
    nav: {
      skipToContent: 'Skip to main content',
      allTools: 'All Tools',
      localOnly: 'Local Only',
      localOnlyTitle: 'Runs 100% locally in your browser via Web APIs and Web Crypto',
      languageGroupLabel: 'Language selector',
      backToMainSite: 'fogapps.com',
    },
    hub: {
      eyebrow: 'BROWSER-LOCAL WORKBENCH',
      headlineLine1: 'Developer tools that stay',
      headlineLine2: 'strictly inside your browser.',
      description:
        'Fast, RFC-compliant utilities built on native Web APIs and Web Crypto. Paste tokens, private keys, or binary files without a single byte leaving your device.',
      filterPlaceholder: 'Filter tools (base64, jwt, jwe, pem)...',
      filterClear: 'Clear',
      openTool: 'Open tool',
      noMatches: 'No tools match that filter.',
      countLabel: (shown: number, total: number) => `${shown} of ${total} tools`,
      backToFogapps: 'Visit fogapps.com',
    },
    notFound: {
      code: '404',
      title: 'Tool not found',
      description:
        'There is no utility mounted at this path. Head back to the tools hub to pick an available workbench.',
      backButton: 'Back to All Tools',
    },
    footer: {
      note: 'Zero backend · Web Crypto local execution',
      mainSite: 'fogapps.com',
      github: 'GitHub',
    },
  },
  zh: {
    htmlLang: 'zh-CN',
    siteTitle: 'tools.fogapps.com — 纯本地开发者工具箱',
    siteDescription:
      'Wh1isper 打造的纯本地浏览器开发者工具箱：RFC 4648 Base64 编解码工作台与遵循 RFC 标准的 JWT / JOSE 调试工坊。零后端请求，数据不离机。',
    nav: {
      skipToContent: '跳到正文内容',
      allTools: '全部工具',
      localOnly: '纯本地',
      localOnlyTitle: '全部计算均在浏览器本地通过 Web API 与 Web Crypto 完成',
      languageGroupLabel: '语言切换',
      backToMainSite: 'fogapps.com',
    },
    hub: {
      eyebrow: '浏览器纯本地工作台',
      headlineLine1: '趁手的开发者工具，',
      headlineLine2: '数据只在浏览器本地流转。',
      description:
        '基于原生 Web API 与 Web Crypto 构建、严格遵循 RFC 规范。无论是生产令牌、私钥还是二进制文件，都不会发出任何网络请求。',
      filterPlaceholder: '筛选工具（base64、jwt、jwe、pem）...',
      filterClear: '清空',
      openTool: '打开工具',
      noMatches: '没有匹配的工具。',
      countLabel: (shown: number, total: number) => `当前显示 ${shown} / ${total} 个工具`,
      backToFogapps: '返回 fogapps.com',
    },
    notFound: {
      code: '404',
      title: '未找到该工具',
      description: '当前路径下没有对应的工具页面，请返回工具导航页选择可用工作台。',
      backButton: '返回全部工具',
    },
    footer: {
      note: '无后端服务 · Web Crypto 本地运算',
      mainSite: 'fogapps.com',
      github: 'GitHub',
    },
  },
} as const;

export function t(locale: Locale, en: string, zh: string): string {
  return locale === 'zh' ? zh : en;
}
