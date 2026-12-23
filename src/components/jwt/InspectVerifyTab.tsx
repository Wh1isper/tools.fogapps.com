import { useEffect, useMemo, useState } from 'react';
import { CLAIM_ANNOTATIONS, HEADER_ANNOTATIONS, t } from '../../i18n/copy';
import type { Locale } from '../../i18n/locale';
import {
  createSampleJws,
  formatDurationHuman,
  formatNumericDate,
  inspectCompactToken,
  isSymmetricJwsAlg,
  verifyJwsToken,
  type ClaimAssertions,
  type JwsVerifyResult,
  type SecretEncoding,
} from '../../lib/jwt';
import { CopyButton } from '../CopyButton';
import { AlertIcon, ArrowRightIcon, CheckIcon } from '../Icons';
import { StableText } from '../StableText';
import { CompactTokenView } from './CompactTokenView';

interface InspectVerifyTabProps {
  locale: Locale;
  token: string;
  onTokenChange: (value: string) => void;
  verifyKey: string;
  onVerifyKeyChange: (value: string) => void;
  secretEncoding: SecretEncoding;
  onSecretEncodingChange: (value: SecretEncoding) => void;
  onOpenJweDecrypt: (jweToken: string) => void;
}

export function InspectVerifyTab({
  locale,
  token,
  onTokenChange,
  verifyKey,
  onVerifyKeyChange,
  secretEncoding,
  onSecretEncodingChange,
  onOpenJweDecrypt,
}: InspectVerifyTabProps) {
  const [payloadView, setPayloadView] = useState<'table' | 'json'>('table');
  const [showAssertions, setShowAssertions] = useState(false);
  const [assertions, setAssertions] = useState<ClaimAssertions>({
    iss: '',
    sub: '',
    aud: '',
    typ: '',
    clockTolerance: 0,
    ignoreTimeClaims: false,
  });

  const [jwksUrl, setJwksUrl] = useState('');
  const [jwksFetching, setJwksFetching] = useState(false);
  const [jwksFetchError, setJwksFetchError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [loadingSample, setLoadingSample] = useState<string | null>(null);
  const [verifyResult, setVerifyResult] = useState<JwsVerifyResult | null>(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const inspected = useMemo(() => inspectCompactToken(token), [token]);
  const isSymmetric = inspected.kind === 'jws' && isSymmetricJwsAlg(inspected.alg);

  // Auto-run verification whenever token, key, encoding, or assertions change
  useEffect(() => {
    let cancelled = false;
    if (inspected.kind !== 'jws') {
      setVerifyResult(null);
      return;
    }

    void verifyJwsToken(token, verifyKey, {
      secretEncoding,
      assertions,
    }).then((result) => {
      if (!cancelled) {
        setVerifyResult(result);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [token, verifyKey, secretEncoding, assertions, inspected.kind]);

  async function handleLoadSample(alg: 'HS256' | 'RS256' | 'ES256' | 'EdDSA') {
    setLoadingSample(alg);
    try {
      const sample = await createSampleJws(alg);
      onTokenChange(sample.token);
      onVerifyKeyChange(sample.verificationKey);
      onSecretEncodingChange(sample.secretEncoding);
    } finally {
      setLoadingSample(null);
    }
  }

  async function handleFetchJwks() {
    const url = jwksUrl.trim();
    if (!url) return;
    if (!isOnline) {
      setJwksFetchError(
        t(
          locale,
          'You are currently offline. Fetching a remote JWKS URL requires network access and is never cached. Paste a local JWKS JSON or PEM key below to verify offline.',
          '当前处于离线状态。拉取远程 JWKS URL 需要网络连接且不会被离线缓存。请在下方直接粘贴本地 JWKS JSON 或 PEM 公钥完成离线验签。',
        ),
      );
      return;
    }
    setJwksFetching(true);
    setJwksFetchError(null);
    try {
      const res = await fetch(url, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
      }
      const data = (await res.json()) as unknown;
      if (!data || typeof data !== 'object' || !Array.isArray((data as { keys?: unknown }).keys)) {
        throw new Error(
          t(
            locale,
            'Response is not a valid JWKS JSON object with a "keys" array.',
            '返回内容不是包含 "keys" 数组的有效 JWKS JSON。',
          ),
        );
      }
      onVerifyKeyChange(JSON.stringify(data, null, 2));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setJwksFetchError(
        t(
          locale,
          `Could not fetch JWKS (${msg}). If the remote server blocks browser CORS, fetch it via curl and paste the JWKS JSON directly below.`,
          `拉取 JWKS 失败（${msg}）。若远端服务器未开启浏览器 CORS，请用 curl 下载后直接粘贴到下方密钥框。`,
        ),
      );
    } finally {
      setJwksFetching(false);
    }
  }

  const nowEpoch = Math.floor(Date.now() / 1000);

  return (
    <div className="flex flex-col gap-5">
      {/* Compact Token Input Card */}
      <section className="neo-panel bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black tracking-wide text-ink uppercase">
              <StableText locale={locale} en="Encoded Token (JWS / JWE)" zh="编码令牌 (JWS / JWE)" />
            </span>
            <span className="font-mono text-[11px] font-bold text-ink-subtle">
              {t(locale, 'Quick samples:', '快捷示例:')}
            </span>
            {(['HS256', 'RS256', 'ES256', 'EdDSA'] as const).map((alg) => (
              <button
                key={alg}
                type="button"
                data-testid={`sample-${alg.toLowerCase()}`}
                disabled={loadingSample !== null}
                onClick={() => void handleLoadSample(alg)}
                className="neo-btn-sm h-7 cursor-pointer bg-mist-panel px-2 font-mono text-[11px] font-extrabold text-ink hover:bg-mint"
              >
                {loadingSample === alg ? '...' : alg}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <CopyButton text={token} locale={locale} />
            <button
              type="button"
              onClick={() => {
                onTokenChange('');
                onVerifyKeyChange('');
              }}
              className="neo-btn-sm h-8 cursor-pointer bg-white px-2.5 text-xs font-bold text-ink hover:bg-rose-soft"
            >
              <StableText locale={locale} en="Clear" zh="清空" />
            </button>
          </div>
        </div>

        <textarea
          data-testid="jwt-inspect-input"
          value={token}
          onChange={(e) => onTokenChange(e.target.value)}
          rows={4}
          spellCheck={false}
          placeholder={t(
            locale,
            'Paste a 3-part JWS (eyJ...) or 5-part JWE compact token, or click a sample button above...',
            '粘贴 3 段式 JWS (eyJ...) 或 5 段式 JWE 令牌，或点击上方快捷示例按钮...',
          )}
          className="neo-input mt-3 w-full p-3.5 font-mono text-xs leading-6 break-all text-ink placeholder:text-ink-subtle"
        />

        {token.trim() && (
          <div className="mt-3">
            <CompactTokenView token={token} locale={locale} />
          </div>
        )}

        {/* Auto-detected 5-part JWE handoff banner */}
        {inspected.kind === 'jwe' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-lavender-soft p-4 shadow-[3px_3px_0_#111111]">
            <div>
              <p className="text-sm font-black text-ink">
                {t(
                  locale,
                  `5-part Compact JWE Detected (alg=${inspected.alg ?? '?'}, enc=${inspected.enc ?? '?'})`,
                  `检测到 5 段式加密令牌 JWE（alg=${inspected.alg ?? '?'}，enc=${inspected.enc ?? '?'}）`,
                )}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {t(
                  locale,
                  'JWE payloads are encrypted (RFC 7516). Switch to the JWE Decrypt tab to inspect and decrypt it locally.',
                  'JWE 载荷处于加密状态 (RFC 7516)，请前往 JWE 解密标签页进行本地解密。',
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenJweDecrypt(inspected.raw)}
              className="neo-btn inline-flex h-10 cursor-pointer items-center gap-2 bg-lavender px-4 text-xs font-extrabold text-ink"
            >
              <StableText locale={locale} en="Open in JWE Decrypt" zh="前往 JWE 解密" />
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Invalid token banner */}
        {inspected.kind === 'invalid' && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 text-xs font-bold text-ink"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="font-mono">{inspected.error}</span>
          </div>
        )}

        {/* alg: none explicit security warning */}
        {inspected.kind === 'jws' && inspected.isUnsecuredNone && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-tangerine p-4 text-xs font-extrabold text-ink shadow-[3px_3px_0_#111111] sm:text-sm"
          >
            <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p>
                {t(
                  locale,
                  'SECURITY WARNING: Unsecured JWT ("alg": "none", RFC 7519 §6)',
                  '安全警告：无签名 JWT（"alg": "none"，RFC 7519 §6）',
                )}
              </p>
              <p className="mt-1 text-xs font-medium text-ink">
                {t(
                  locale,
                  'This token carries no cryptographic signature. Anyone can modify its claims freely. Never accept "alg": "none" tokens for authentication or authorization.',
                  '该令牌没有任何密码学签名，任何人都可以随意篡改其中的声明内容。切勿在鉴权场景中接受 "alg": "none" 令牌。',
                )}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Decoded Header + Payload Grid */}
      {inspected.kind === 'jws' && (
        <>
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Decoded Header (5 cols) */}
            <div className="neo-panel flex flex-col bg-white lg:col-span-5">
              <div className="flex items-center justify-between border-b-2 border-ink bg-tangerine px-4 py-2.5">
                <span className="text-xs font-black tracking-wide text-ink uppercase">
                  <StableText locale={locale} en="Decoded Header" zh="头部 Header" />
                </span>
                <CopyButton
                  text={JSON.stringify(inspected.header, null, 2)}
                  locale={locale}
                />
              </div>

              <div className="flex flex-1 flex-col gap-3 p-4">
                <pre className="overflow-x-auto border-2 border-ink/20 bg-mist-panel p-3 font-mono text-xs leading-6 text-ink">
                  {JSON.stringify(inspected.header, null, 2)}
                </pre>

                <div className="flex flex-col gap-2">
                  {Object.entries(inspected.header).map(([k, v]) => {
                    const desc = HEADER_ANNOTATIONS[k];
                    return (
                      <div
                        key={k}
                        className="flex flex-col gap-0.5 border-l-3 border-ink bg-mist-panel px-3 py-1.5"
                      >
                        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                          <span className="font-black text-ink">{k}</span>
                          <span className="break-all text-ink-muted">
                            {typeof v === 'string' ? v : JSON.stringify(v)}
                          </span>
                        </div>
                        {desc && (
                          <span className="text-[11px] text-ink-subtle">
                            {locale === 'zh' ? desc.zh : desc.en}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Decoded Payload (7 cols) */}
            <div className="neo-panel flex flex-col bg-white lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-mint px-4 py-2.5">
                <span className="text-xs font-black tracking-wide text-ink uppercase">
                  <StableText locale={locale} en="Decoded Payload" zh="载荷 Payload" />
                </span>

                <div className="flex items-center gap-2">
                  {inspected.payloadIsJson && (
                    <div className="inline-flex border-2 border-ink bg-white text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setPayloadView('table')}
                        className={`cursor-pointer px-2.5 py-1 ${
                          payloadView === 'table' ? 'bg-ink text-white' : 'text-ink hover:bg-mist-panel'
                        }`}
                      >
                        <StableText locale={locale} en="Claims Table" zh="声明表" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayloadView('json')}
                        className={`cursor-pointer border-l-2 border-ink px-2.5 py-1 ${
                          payloadView === 'json' ? 'bg-ink text-white' : 'text-ink hover:bg-mist-panel'
                        }`}
                      >
                        JSON
                      </button>
                    </div>
                  )}
                  <CopyButton
                    text={
                      inspected.payload
                        ? JSON.stringify(inspected.payload, null, 2)
                        : inspected.payloadText
                    }
                    locale={locale}
                  />
                </div>
              </div>

              <div className="flex-1 p-4">
                {!inspected.payloadIsJson || payloadView === 'json' ? (
                  <pre className="overflow-x-auto border-2 border-ink/20 bg-mist-panel p-3.5 font-mono text-xs leading-6 text-ink">
                    {inspected.payload
                      ? JSON.stringify(inspected.payload, null, 2)
                      : inspected.payloadText || t(locale, '<empty payload>', '<空载荷>')}
                  </pre>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b-2 border-ink bg-mist-panel font-mono text-[11px] text-ink-subtle uppercase">
                          <th className="px-3 py-2 font-extrabold">{t(locale, 'Claim', '字段')}</th>
                          <th className="px-3 py-2 font-extrabold">{t(locale, 'Value', '值')}</th>
                          <th className="px-3 py-2 font-extrabold">{t(locale, 'Meaning / Time', '含义 / 时间解析')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ink/15">
                        {Object.entries(inspected.payload ?? {}).map(([claim, value]) => {
                          const meta = CLAIM_ANNOTATIONS[claim];
                          const isNumericDate = Boolean(meta?.isTimestamp && typeof value === 'number');
                          const timeInfo = isNumericDate
                            ? formatNumericDate(value as number, nowEpoch)
                            : null;

                          let timeBadge: { text: string; bg: string } | null = null;
                          if (timeInfo) {
                            const dur = formatDurationHuman(timeInfo.diffSeconds, locale);
                            if (claim === 'exp') {
                              timeBadge =
                                timeInfo.state === 'future'
                                  ? {
                                      text: t(locale, `Valid for ${dur}`, `剩余有效 ${dur}`),
                                      bg: 'bg-mint',
                                    }
                                  : {
                                      text: t(locale, `Expired ${dur} ago`, `已过期 ${dur}`),
                                      bg: 'bg-rose-soft',
                                    };
                            } else if (claim === 'nbf') {
                              timeBadge =
                                timeInfo.state === 'future'
                                  ? {
                                      text: t(locale, `Not active for ${dur}`, `${dur} 后生效`),
                                      bg: 'bg-tangerine',
                                    }
                                  : {
                                      text: t(locale, `Active (${dur} ago)`, `已生效（${dur}前）`),
                                      bg: 'bg-mint-soft',
                                    };
                            } else {
                              timeBadge = {
                                text:
                                  timeInfo.state === 'future'
                                    ? t(locale, `In ${dur}`, `${dur} 后`)
                                    : t(locale, `${dur} ago`, `${dur} 前`),
                                bg: 'bg-mist-panel',
                              };
                            }
                          }

                          return (
                            <tr key={claim} className="align-top">
                              <td className="px-3 py-2.5 font-mono font-extrabold whitespace-nowrap text-ink">
                                <div>{claim}</div>
                                {meta?.rfc && (
                                  <div className="mt-0.5 text-[10px] font-bold text-ink-subtle">
                                    {meta.rfc}
                                  </div>
                                )}
                              </td>
                              <td className="max-w-[240px] px-3 py-2.5 font-mono break-all text-ink">
                                {typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
                                  ? String(value)
                                  : JSON.stringify(value)}
                              </td>
                              <td className="px-3 py-2.5 text-ink-muted">
                                {meta && (
                                  <div className="font-bold text-ink">
                                    {locale === 'zh' ? meta.zh : meta.en}
                                  </div>
                                )}
                                {timeInfo && (
                                  <div className="mt-1 flex flex-col gap-1 font-mono text-[11px]">
                                    <span>
                                      {t(locale, 'Local', '本地')}: {timeInfo.localFormatted}
                                    </span>
                                    <span className="text-ink-subtle">UTC: {timeInfo.isoUtc}</span>
                                    {timeBadge && (
                                      <span
                                        className={`mt-0.5 inline-block w-fit border border-ink px-1.5 py-0.5 text-[10.5px] font-extrabold text-ink ${timeBadge.bg}`}
                                      >
                                        {timeBadge.text}
                                      </span>
                                    )}
                                  </div>
                                )}
                                {!meta && (
                                  <span className="text-[11px] text-ink-subtle">
                                    {t(locale, 'Custom claim', '自定义声明')}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Signature & Claims Verification Card */}
          <section className="neo-panel bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-black tracking-wide text-ink uppercase">
                  <StableText
                    locale={locale}
                    en="Signature & Claim Verification"
                    zh="签名校验与声明断言"
                  />
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {isSymmetric
                    ? t(
                        locale,
                        `Algorithm ${inspected.alg} uses a shared HMAC secret (UTF-8, Base64/Base64URL, or oct JWK).`,
                        `算法 ${inspected.alg} 使用对称 HMAC 密钥（支持 UTF-8、Base64/Base64URL 或 oct JWK）。`,
                      )
                    : t(
                        locale,
                        `Algorithm ${inspected.alg ?? '?'} uses an asymmetric key: paste SPKI Public PEM, X.509 Certificate PEM, PKCS#8 Private PEM (auto-derives public key), JWK, or JWKS JSON.`,
                        `算法 ${inspected.alg ?? '?'} 使用非对称密钥：可粘贴 SPKI 公钥 PEM、X.509 证书 PEM、PKCS#8 私钥 PEM（自动推导公钥）、JWK 或 JWKS JSON。`,
                      )}
                </p>
              </div>

              {isSymmetric && (
                <div className="inline-flex border-2 border-ink bg-white text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => onSecretEncodingChange('utf8')}
                    className={`cursor-pointer px-2.5 py-1.5 ${
                      secretEncoding === 'utf8' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    UTF-8
                  </button>
                  <button
                    type="button"
                    onClick={() => onSecretEncodingChange('base64')}
                    className={`cursor-pointer border-l-2 border-ink px-2.5 py-1.5 ${
                      secretEncoding === 'base64' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    Base64 / URL
                  </button>
                </div>
              )}
            </div>

            {/* Optional JWKS URL Fetch helper for asymmetric tokens */}
            {!isSymmetric && (
              <div className="mt-3.5 flex flex-col gap-1.5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="url"
                    value={jwksUrl}
                    onChange={(e) => setJwksUrl(e.target.value)}
                    placeholder="https://issuer.example.com/.well-known/jwks.json"
                    aria-label={t(locale, 'JWKS URL', 'JWKS 地址')}
                    className="neo-input h-9 flex-1 px-3 font-mono text-xs text-ink placeholder:text-ink-subtle"
                  />
                  <button
                    type="button"
                    disabled={jwksFetching || !jwksUrl.trim() || !isOnline}
                    onClick={() => void handleFetchJwks()}
                    className="neo-btn-sm h-9 cursor-pointer bg-mist-panel px-3.5 text-xs font-extrabold text-ink hover:bg-sky/50 disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {jwksFetching
                      ? t(locale, 'Fetching...', '拉取中...')
                      : !isOnline
                        ? t(locale, 'Fetch JWKS (Offline)', '拉取 JWKS（离线不可用）')
                        : t(locale, 'Fetch JWKS URL', '拉取 JWKS')}
                  </button>
                </div>
                <p className="m-0 font-mono text-[11px] text-ink-subtle">
                  {t(
                    locale,
                    'Remote exception: only clicking “Fetch JWKS URL” makes a direct network request, and remote JWKS responses are never cached offline. Local PEM/JWK/JWKS verification works offline.',
                    '唯一联网例外：仅点击“拉取 JWKS”时会由浏览器直连该远端 URL，响应不会被离线缓存。粘贴本地 PEM / JWK / JWKS 可完全离线验签。',
                  )}
                </p>
              </div>
            )}

            {jwksFetchError && (
              <div className="mt-2.5 border-2 border-ink bg-tangerine-soft px-3 py-2 text-xs font-bold text-ink">
                {jwksFetchError}
              </div>
            )}

            {/* Key Textarea */}
            <textarea
              data-testid="jwt-verify-key-input"
              value={verifyKey}
              onChange={(e) => onVerifyKeyChange(e.target.value)}
              rows={isSymmetric ? 2 : 5}
              spellCheck={false}
              placeholder={
                isSymmetric
                  ? t(locale, 'Enter HMAC shared secret or oct JWK...', '输入 HMAC 共享密钥或 oct JWK...')
                  : t(
                      locale,
                      '-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----\n(or X.509 cert / Private PEM / JWK / JWKS JSON)',
                      '-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----\n（或粘贴 X.509 证书 / 私钥 PEM / JWK / JWKS JSON）',
                    )
              }
              className="neo-input mt-3 w-full p-3 font-mono text-xs leading-5 text-ink placeholder:text-ink-subtle"
            />

            {/* Collapsible Claim Assertions */}
            <div className="mt-3.5 border-t-2 border-ink/15 pt-3.5">
              <button
                type="button"
                onClick={() => setShowAssertions((v) => !v)}
                className="cursor-pointer font-mono text-xs font-extrabold text-ink underline decoration-2 underline-offset-4 hover:text-ink-muted"
              >
                {showAssertions
                  ? t(locale, '- Hide Claim Assertions', '- 收起声明断言选项')
                  : t(locale, '+ Claim Assertions (iss, sub, aud, typ, clockTolerance)', '+ 展开声明断言（iss / sub / aud / typ / 时钟容差）')}
              </button>

              {showAssertions && (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <div>
                    <label className="mb-1 block font-mono text-[11px] font-bold text-ink-subtle">
                      iss
                    </label>
                    <input
                      type="text"
                      value={assertions.iss ?? ''}
                      onChange={(e) => setAssertions((a) => ({ ...a, iss: e.target.value }))}
                      placeholder="https://issuer..."
                      className="neo-input h-9 w-full px-2.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] font-bold text-ink-subtle">
                      sub
                    </label>
                    <input
                      type="text"
                      value={assertions.sub ?? ''}
                      onChange={(e) => setAssertions((a) => ({ ...a, sub: e.target.value }))}
                      placeholder="user_42"
                      className="neo-input h-9 w-full px-2.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] font-bold text-ink-subtle">
                      aud
                    </label>
                    <input
                      type="text"
                      value={assertions.aud ?? ''}
                      onChange={(e) => setAssertions((a) => ({ ...a, aud: e.target.value }))}
                      placeholder="api-audience"
                      className="neo-input h-9 w-full px-2.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] font-bold text-ink-subtle">
                      typ
                    </label>
                    <input
                      type="text"
                      value={assertions.typ ?? ''}
                      onChange={(e) => setAssertions((a) => ({ ...a, typ: e.target.value }))}
                      placeholder="JWT"
                      className="neo-input h-9 w-full px-2.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] font-bold text-ink-subtle">
                      {t(locale, 'clockTolerance (s)', '时钟容差 (秒)')}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={assertions.clockTolerance ?? 0}
                      onChange={(e) =>
                        setAssertions((a) => ({
                          ...a,
                          clockTolerance: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="neo-input h-9 w-full px-2.5 font-mono text-xs"
                    />
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-ink sm:col-span-2 lg:col-span-5">
                    <input
                      type="checkbox"
                      checked={Boolean(assertions.ignoreTimeClaims)}
                      onChange={(e) =>
                        setAssertions((a) => ({ ...a, ignoreTimeClaims: e.target.checked }))
                      }
                      className="h-4 w-4 accent-ink"
                    />
                    <span>
                      {t(
                        locale,
                        'Ignore exp / nbf time claims (useful when debugging expired tokens)',
                        '忽略 exp / nbf 时间声明（便于调试已过期令牌）',
                      )}
                    </span>
                  </label>
                </div>
              )}
            </div>

            {/* Verification Status Banner + Separate Claims Validation Breakdown */}
            {verifyResult && (
              <div className="mt-4 flex flex-col gap-3">
                <div
                  data-testid="jwt-verify-status"
                  className={`flex flex-wrap items-center justify-between gap-2 border-2 border-ink px-4 py-3 shadow-[3px_3px_0_#111111] ${
                    verifyResult.signatureStatus === 'valid'
                      ? 'bg-mint'
                      : verifyResult.signatureStatus === 'unverified'
                        ? 'bg-mist-panel'
                        : verifyResult.signatureStatus === 'unsecured-none'
                          ? 'bg-tangerine'
                          : 'bg-rose-soft'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {verifyResult.signatureStatus === 'valid' ? (
                      <CheckIcon className="h-5 w-5 shrink-0 text-ink" />
                    ) : (
                      <AlertIcon className="h-5 w-5 shrink-0 text-ink" />
                    )}
                    <div>
                      <p className="text-sm font-black text-ink">
                        {verifyResult.signatureStatus === 'valid'
                          ? t(locale, 'Signature Valid', '签名验证通过')
                          : verifyResult.signatureStatus === 'unverified'
                            ? t(
                                locale,
                                'Signature Unverified — Enter key above to verify',
                                '尚未验签 — 请在上方输入密钥以校验签名',
                              )
                            : verifyResult.signatureStatus === 'unsecured-none'
                              ? t(locale, 'Unsecured Token (alg: none)', '无签名令牌 (alg: none)')
                              : t(locale, 'Signature Invalid', '签名验证失败')}
                      </p>
                      {verifyResult.signatureError && (
                        <p className="mt-0.5 font-mono text-xs font-bold text-ink">
                          {verifyResult.signatureError}
                        </p>
                      )}
                      {verifyResult.signatureStatus === 'valid' && (
                        <p className="mt-0.5 font-mono text-[11px] font-bold text-ink/80">
                          {verifyResult.derivedFromPrivate
                            ? t(
                                locale,
                                'Public key was automatically derived from your pasted private key.',
                                '已自动从粘贴的私钥中推导公钥完成验签。',
                              )
                            : verifyResult.matchedKid
                              ? t(
                                  locale,
                                  `Verified with JWKS key kid="${verifyResult.matchedKid}".`,
                                  `已匹配 JWKS 密钥 kid="${verifyResult.matchedKid}" 完成验签。`,
                                )
                              : t(
                                  locale,
                                  `Verified locally via Web Crypto (${inspected.alg}).`,
                                  `已通过浏览器 Web Crypto 完成本地验签 (${inspected.alg})。`,
                                )}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Claims Validation Breakdown */}
                {verifyResult.claimChecks.length > 0 && (
                  <div className="border-2 border-ink bg-mist-panel p-3.5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[11px] font-black tracking-wide text-ink uppercase">
                        {t(locale, 'Claims Validation', '声明校验明细')}
                      </span>
                      <span
                        className={`border border-ink px-2 py-0.5 font-mono text-[10.5px] font-extrabold ${
                          verifyResult.claimsValid ? 'bg-mint text-ink' : 'bg-rose-soft text-ink'
                        }`}
                      >
                        {verifyResult.claimsValid
                          ? t(locale, 'ALL CHECKS PASSED', '全部通过')
                          : t(locale, 'ASSERTION FAILED', '存在未通过项')}
                      </span>
                    </div>
                    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                      {verifyResult.claimChecks.map((check) => (
                        <li
                          key={check.claim}
                          className="flex flex-wrap items-center gap-2 border border-ink/20 bg-white px-2.5 py-1.5 font-mono text-xs"
                        >
                          <span
                            className={`border border-ink px-1.5 py-0.5 text-[10px] font-black uppercase ${
                              check.status === 'pass'
                                ? 'bg-mint'
                                : check.status === 'skipped'
                                  ? 'bg-mist-panel'
                                  : 'bg-rose-soft'
                            }`}
                          >
                            {check.status}
                          </span>
                          <span className="font-black text-ink">{check.claim}</span>
                          <span className="text-ink-muted">{check.message}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
