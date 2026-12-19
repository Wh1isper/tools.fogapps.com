import { useEffect, useMemo, useState } from 'react';
import { t } from '../../i18n/copy';
import type { Locale } from '../../i18n/locale';
import {
  JWE_ENC_ALGORITHMS,
  JWE_KEY_ALGORITHMS,
  decryptJweToken,
  encryptJweToken,
  generateJweKeyMaterial,
  inspectCompactToken,
  isAsymmetricJweAlg,
  isPassphraseJweAlg,
  type EcdhCurve,
  type JweContentEncryption,
  type JweDecryptResult,
  type JweKeyAlgorithm,
  type SecretEncoding,
} from '../../lib/jwt';
import { CopyButton } from '../CopyButton';
import { AlertIcon, ArrowRightIcon, KeyIcon } from '../Icons';
import { StableText } from '../StableText';
import { CompactTokenView } from './CompactTokenView';

export interface JweDecryptPrefill {
  id: number;
  token: string;
  key?: string;
  secretEncoding?: SecretEncoding;
}

interface JweTabProps {
  locale: Locale;
  decryptPrefill: JweDecryptPrefill | null;
  onInspectNestedJws: (jwsToken: string) => void;
}

const DEFAULT_JWE_PLAINTEXT = JSON.stringify(
  {
    sub: 'user_42',
    secret_scope: 'billing:read',
    note: 'Encrypted locally via Web Crypto (RFC 7516).',
  },
  null,
  2,
);

export function JweTab({ locale, decryptPrefill, onInspectNestedJws }: JweTabProps) {
  const [subMode, setSubMode] = useState<'encrypt' | 'decrypt'>('encrypt');

  // Encrypt state
  const [alg, setAlg] = useState<JweKeyAlgorithm>('dir');
  const [enc, setEnc] = useState<JweContentEncryption>('A256GCM');
  const [ecdhCurve, setEcdhCurve] = useState<EcdhCurve>('P-256');
  const [plaintext, setPlaintext] = useState<string>(DEFAULT_JWE_PLAINTEXT);
  const [kidHeader, setKidHeader] = useState<string>('');
  const [ctyHeader, setCtyHeader] = useState<string>('');
  const [encryptKey, setEncryptKey] = useState<string>('');
  const [matchingDecryptKey, setMatchingDecryptKey] = useState<string>('');
  const [encryptEncoding, setEncryptEncoding] = useState<SecretEncoding>('base64');
  const [generatingKey, setGeneratingKey] = useState(false);
  const [encrypting, setEncrypting] = useState(false);
  const [encryptedToken, setEncryptedToken] = useState<string>('');
  const [encryptError, setEncryptError] = useState<string | null>(null);

  // Decrypt state
  const [decryptToken, setDecryptToken] = useState<string>('');
  const [decryptKey, setDecryptKey] = useState<string>('');
  const [decryptEncoding, setDecryptEncoding] = useState<SecretEncoding>('base64');
  const [decrypting, setDecrypting] = useState(false);
  const [decryptResult, setDecryptResult] = useState<JweDecryptResult | null>(null);
  const [decryptError, setDecryptError] = useState<string | null>(null);

  useEffect(() => {
    if (!decryptPrefill) return;
    setSubMode('decrypt');
    setDecryptToken(decryptPrefill.token);
    if (decryptPrefill.key !== undefined) {
      setDecryptKey(decryptPrefill.key);
    }
    if (decryptPrefill.secretEncoding) {
      setDecryptEncoding(decryptPrefill.secretEncoding);
    }
    setDecryptResult(null);
    setDecryptError(null);
  }, [decryptPrefill]);

  const inspectedJwe = useMemo(() => inspectCompactToken(decryptToken), [decryptToken]);
  const decryptAlg = inspectedJwe.kind === 'jwe' ? inspectedJwe.alg : undefined;
  const decryptNeedsEncodingToggle = Boolean(
    decryptAlg &&
      !isAsymmetricJweAlg(decryptAlg as JweKeyAlgorithm) &&
      !decryptAlg.startsWith('PBES2-'),
  );

  async function handleGenerateJweKey() {
    setGeneratingKey(true);
    setEncryptError(null);
    try {
      const material = await generateJweKeyMaterial(alg, enc, ecdhCurve);
      setEncryptKey(material.encryptKey);
      setMatchingDecryptKey(material.decryptKey);
      setEncryptEncoding(material.secretEncoding);
      if (material.kid) {
        setKidHeader(material.kid);
      }
    } catch (err) {
      setEncryptError(err instanceof Error ? err.message : 'Key generation failed.');
    } finally {
      setGeneratingKey(false);
    }
  }

  async function handleEncrypt() {
    setEncrypting(true);
    setEncryptError(null);
    try {
      const extraHeader: Record<string, unknown> = {};
      if (kidHeader.trim()) extraHeader.kid = kidHeader.trim();
      if (ctyHeader.trim()) extraHeader.cty = ctyHeader.trim();

      const result = await encryptJweToken({
        plaintext,
        alg,
        enc,
        keyInput: encryptKey,
        secretEncoding: encryptEncoding,
        extraHeader,
      });
      setEncryptedToken(result.token);
      if (!isAsymmetricJweAlg(alg)) {
        setMatchingDecryptKey(encryptKey);
      }
    } catch (err) {
      setEncryptedToken('');
      setEncryptError(err instanceof Error ? err.message : 'JWE encryption failed.');
    } finally {
      setEncrypting(false);
    }
  }

  function handleOpenInDecrypt() {
    setDecryptToken(encryptedToken);
    setDecryptKey(matchingDecryptKey || encryptKey);
    setDecryptEncoding(encryptEncoding);
    setDecryptResult(null);
    setDecryptError(null);
    setSubMode('decrypt');
  }

  async function handleDecrypt() {
    setDecrypting(true);
    setDecryptError(null);
    try {
      const res = await decryptJweToken({
        token: decryptToken,
        keyInput: decryptKey,
        secretEncoding: decryptEncoding,
      });
      setDecryptResult(res);
    } catch (err) {
      setDecryptResult(null);
      setDecryptError(err instanceof Error ? err.message : 'JWE decryption failed.');
    } finally {
      setDecrypting(false);
    }
  }

  const isAsymmetric = isAsymmetricJweAlg(alg);
  const isPassphrase = isPassphraseJweAlg(alg);
  const isEcdh = alg.startsWith('ECDH-ES');

  return (
    <div className="flex flex-col gap-5">
      {/* Sub-mode Segmented Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={t(locale, 'JWE mode', 'JWE 模式')}
          className="inline-flex border-2 border-ink bg-white shadow-[3px_3px_0_#111111]"
        >
          <button
            type="button"
            role="tab"
            data-testid="jwe-mode-encrypt"
            aria-selected={subMode === 'encrypt'}
            onClick={() => setSubMode('encrypt')}
            className={`cursor-pointer px-4 py-2 text-xs font-extrabold sm:text-[13px] ${
              subMode === 'encrypt' ? 'bg-lavender text-ink' : 'bg-white text-ink hover:bg-mist-panel'
            }`}
          >
            <StableText
              locale={locale}
              className="inline-grid place-items-center whitespace-nowrap"
              en="Encrypt JWE"
              zh="JWE 加密"
            />
          </button>
          <button
            type="button"
            role="tab"
            data-testid="jwe-mode-decrypt"
            aria-selected={subMode === 'decrypt'}
            onClick={() => setSubMode('decrypt')}
            className={`cursor-pointer border-l-2 border-ink px-4 py-2 text-xs font-extrabold sm:text-[13px] ${
              subMode === 'decrypt' ? 'bg-lavender text-ink' : 'bg-white text-ink hover:bg-mist-panel'
            }`}
          >
            <StableText
              locale={locale}
              className="inline-grid place-items-center whitespace-nowrap"
              en="Decrypt JWE"
              zh="JWE 解密"
            />
          </button>
        </div>

        <span lang="en" className="font-mono text-xs font-bold text-ink-subtle">
          RFC 7516 · RFC 7518 · RFC 8037
        </span>
      </div>

      {subMode === 'encrypt' ? (
        <>
          {/* Encrypt Config & Key */}
          <section className="neo-panel bg-white p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block font-mono text-[11px] font-black text-ink uppercase">
                  {t(locale, 'Key Management (alg)', '密钥管理算法 (alg)')}
                </label>
                <select
                  data-testid="jwe-alg-select"
                  value={alg}
                  onChange={(e) => {
                    const next = e.target.value as JweKeyAlgorithm;
                    setAlg(next);
                    setEncryptKey('');
                    setMatchingDecryptKey('');
                    setEncryptedToken('');
                    setEncryptError(null);
                    setEncryptEncoding(next.startsWith('PBES2-') ? 'utf8' : 'base64');
                  }}
                  className="neo-input h-9 w-full cursor-pointer px-2.5 font-mono text-xs font-extrabold text-ink"
                >
                  {JWE_KEY_ALGORITHMS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] font-black text-ink uppercase">
                  {t(locale, 'Content Encryption (enc)', '内容加密算法 (enc)')}
                </label>
                <select
                  data-testid="jwe-enc-select"
                  value={enc}
                  onChange={(e) => {
                    setEnc(e.target.value as JweContentEncryption);
                    setEncryptedToken('');
                    if (alg === 'dir') {
                      setEncryptKey('');
                      setMatchingDecryptKey('');
                    }
                  }}
                  className="neo-input h-9 w-full cursor-pointer px-2.5 font-mono text-xs font-extrabold text-ink"
                >
                  {JWE_ENC_ALGORITHMS.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>

              {isEcdh && (
                <div>
                  <label className="mb-1 block font-mono text-[11px] font-black text-ink uppercase">
                    {t(locale, 'ECDH Curve', 'ECDH 曲线')}
                  </label>
                  <select
                    value={ecdhCurve}
                    onChange={(e) => setEcdhCurve(e.target.value as EcdhCurve)}
                    className="neo-input h-9 w-full cursor-pointer px-2.5 font-mono text-xs font-extrabold text-ink"
                  >
                    <option value="P-256">P-256</option>
                    <option value="X25519">X25519</option>
                  </select>
                </div>
              )}

              <div className="flex items-end">
                <button
                  type="button"
                  data-testid="jwe-genkey"
                  disabled={generatingKey}
                  onClick={() => void handleGenerateJweKey()}
                  className="neo-btn inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 bg-sky px-3 text-xs font-extrabold text-ink"
                >
                  <KeyIcon className="h-3.5 w-3.5 shrink-0" />
                  <StableText
                    locale={locale}
                    en={
                      isPassphrase
                        ? 'Generate Passphrase'
                        : isAsymmetric
                          ? 'Generate Key Pair'
                          : 'Generate Matching Key'
                    }
                    zh={
                      isPassphrase
                        ? '生成随机口令'
                        : isAsymmetric
                          ? '生成密钥对'
                          : '生成匹配密钥'
                    }
                  />
                </button>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="font-mono text-[11px] font-bold text-ink-subtle">
                  {isPassphrase
                    ? t(locale, 'Passphrase (UTF-8)', '加密口令 (UTF-8)')
                    : isAsymmetric
                      ? t(locale, 'Recipient Public Key (SPKI PEM / X.509 / JWK)', '接收方公钥（SPKI PEM / X.509 / JWK）')
                      : t(
                          locale,
                          `Symmetric Key for ${alg === 'dir' ? enc : alg} (Base64/Base64URL, UTF-8, or oct JWK)`,
                          `用于 ${alg === 'dir' ? enc : alg} 的对称密钥（Base64/Base64URL、UTF-8 或 oct JWK）`,
                        )}
                </label>

                {!isAsymmetric && !isPassphrase && (
                  <div className="inline-flex border-2 border-ink bg-white text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setEncryptEncoding('base64')}
                      className={`cursor-pointer px-2 py-1 ${
                        encryptEncoding === 'base64' ? 'bg-ink text-white' : 'text-ink'
                      }`}
                    >
                      Base64 / URL
                    </button>
                    <button
                      type="button"
                      onClick={() => setEncryptEncoding('utf8')}
                      className={`cursor-pointer border-l-2 border-ink px-2 py-1 ${
                        encryptEncoding === 'utf8' ? 'bg-ink text-white' : 'text-ink'
                      }`}
                    >
                      UTF-8
                    </button>
                  </div>
                )}
              </div>

              <textarea
                data-testid="jwe-encrypt-key"
                value={encryptKey}
                onChange={(e) => {
                  setEncryptKey(e.target.value);
                  if (!isAsymmetric) {
                    setMatchingDecryptKey(e.target.value);
                  }
                }}
                rows={isAsymmetric ? 4 : 2}
                spellCheck={false}
                placeholder={t(
                  locale,
                  'Click "Generate Matching Key" above or paste your own key...',
                  '点击上方“生成匹配密钥”或粘贴自定义密钥...',
                )}
                className="neo-input w-full p-3 font-mono text-xs leading-5 text-ink placeholder:text-ink-subtle"
              />
            </div>

            {isAsymmetric && matchingDecryptKey && (
              <div className="mt-3 border-2 border-ink bg-mist-panel p-3.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-black text-ink uppercase">
                    {t(locale, 'Matching Private Key (save to decrypt)', '对应私钥（用于解密）')}
                  </span>
                  <CopyButton text={matchingDecryptKey} locale={locale} />
                </div>
                <textarea
                  readOnly
                  rows={3}
                  value={matchingDecryptKey}
                  className="neo-input w-full p-2.5 font-mono text-[11px] leading-5 text-ink"
                />
              </div>
            )}
          </section>

          {/* Plaintext & Optional Header */}
          <section className="neo-panel bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-black tracking-wide text-ink uppercase">
                <StableText
                  locale={locale}
                  en="Plaintext Payload (JSON claims, text, or compact JWS)"
                  zh="明文载荷（JSON 声明、纯文本或内层 JWS）"
                />
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={kidHeader}
                  onChange={(e) => setKidHeader(e.target.value)}
                  placeholder="kid (optional)"
                  aria-label="kid"
                  className="neo-input h-8 w-36 px-2.5 font-mono text-xs"
                />
                <input
                  type="text"
                  value={ctyHeader}
                  onChange={(e) => setCtyHeader(e.target.value)}
                  placeholder="cty (e.g. JWT)"
                  aria-label="cty"
                  className="neo-input h-8 w-32 px-2.5 font-mono text-xs"
                />
              </div>
            </div>

            <textarea
              data-testid="jwe-plaintext-input"
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              rows={6}
              spellCheck={false}
              className="neo-input mt-3 w-full p-3.5 font-mono text-xs leading-6 text-ink"
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                data-testid="jwe-encrypt-submit"
                disabled={encrypting}
                onClick={() => void handleEncrypt()}
                className="neo-btn inline-flex h-11 cursor-pointer items-center gap-2 bg-lavender px-6 text-sm font-black text-ink"
              >
                <StableText
                  locale={locale}
                  en={encrypting ? 'Encrypting...' : 'Encrypt Compact JWE'}
                  zh={encrypting ? '正在加密...' : '生成加密 JWE'}
                />
              </button>

              {encryptedToken && (
                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton text={encryptedToken} locale={locale} size="md" />
                  <button
                    type="button"
                    data-testid="jwe-handoff-decrypt"
                    onClick={handleOpenInDecrypt}
                    className="neo-btn inline-flex h-10 cursor-pointer items-center gap-2 bg-mint px-4 text-xs font-extrabold text-ink sm:text-sm"
                  >
                    <StableText locale={locale} en="Open in Decrypt" zh="发送到解密页" />
                    <ArrowRightIcon className="h-4 w-4 shrink-0" />
                  </button>
                </div>
              )}
            </div>

            {encryptError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 font-mono text-xs font-bold text-ink"
              >
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{encryptError}</span>
              </div>
            )}

            {encryptedToken && (
              <div className="mt-4">
                <CompactTokenView token={encryptedToken} locale={locale} />
              </div>
            )}
          </section>
        </>
      ) : (
        /* Decrypt Mode */
        <>
          <section className="neo-panel bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black tracking-wide text-ink uppercase">
                <StableText locale={locale} en="Compact JWE Token (5 parts)" zh="5 段式加密 JWE 令牌" />
              </span>
              <div className="flex items-center gap-1.5">
                <CopyButton text={decryptToken} locale={locale} />
                <button
                  type="button"
                  onClick={() => {
                    setDecryptToken('');
                    setDecryptResult(null);
                    setDecryptError(null);
                  }}
                  className="neo-btn-sm h-8 cursor-pointer bg-white px-2.5 text-xs font-bold text-ink hover:bg-rose-soft"
                >
                  <StableText locale={locale} en="Clear" zh="清空" />
                </button>
              </div>
            </div>

            <textarea
              data-testid="jwe-decrypt-token-input"
              value={decryptToken}
              onChange={(e) => {
                setDecryptToken(e.target.value);
                setDecryptResult(null);
                setDecryptError(null);
              }}
              rows={4}
              spellCheck={false}
              placeholder={t(
                locale,
                'Paste 5-part compact JWE (header.encrypted_key.iv.ciphertext.tag)...',
                '粘贴 5 段式 JWE（header.encrypted_key.iv.ciphertext.tag）...',
              )}
              className="neo-input mt-3 w-full p-3.5 font-mono text-xs leading-6 break-all text-ink placeholder:text-ink-subtle"
            />

            {decryptToken.trim() && (
              <div className="mt-3">
                <CompactTokenView token={decryptToken} locale={locale} />
              </div>
            )}

            {inspectedJwe.kind === 'jwe' && (
              <div className="mt-4 border-2 border-ink bg-tangerine-soft p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-ink uppercase">
                    {t(locale, 'JWE Protected Header', 'JWE 受保护头部')}
                  </span>
                  <CopyButton text={JSON.stringify(inspectedJwe.header, null, 2)} locale={locale} />
                </div>
                <pre className="overflow-x-auto border border-ink/20 bg-white p-3 font-mono text-xs leading-5 text-ink">
                  {JSON.stringify(inspectedJwe.header, null, 2)}
                </pre>
              </div>
            )}
          </section>

          <section className="neo-panel bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-black tracking-wide text-ink uppercase">
                <StableText
                  locale={locale}
                  en="Decryption Key (Secret / Passphrase / PKCS#8 Private PEM / JWK / JWKS)"
                  zh="解密密钥（对称密钥 / 口令 / PKCS#8 私钥 PEM / JWK / JWKS）"
                />
              </label>

              {decryptNeedsEncodingToggle && (
                <div className="inline-flex border-2 border-ink bg-white text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setDecryptEncoding('base64')}
                    className={`cursor-pointer px-2 py-1 ${
                      decryptEncoding === 'base64' ? 'bg-ink text-white' : 'text-ink'
                    }`}
                  >
                    Base64 / URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setDecryptEncoding('utf8')}
                    className={`cursor-pointer border-l-2 border-ink px-2 py-1 ${
                      decryptEncoding === 'utf8' ? 'bg-ink text-white' : 'text-ink'
                    }`}
                  >
                    UTF-8
                  </button>
                </div>
              )}
            </div>

            <textarea
              data-testid="jwe-decrypt-key-input"
              value={decryptKey}
              onChange={(e) => setDecryptKey(e.target.value)}
              rows={4}
              spellCheck={false}
              placeholder={t(
                locale,
                'Paste matching decryption key...',
                '粘贴对应的解密密钥...',
              )}
              className="neo-input mt-2.5 w-full p-3 font-mono text-xs leading-5 text-ink placeholder:text-ink-subtle"
            />

            <div className="mt-4">
              <button
                type="button"
                data-testid="jwe-decrypt-submit"
                disabled={decrypting || !decryptToken.trim() || !decryptKey.trim()}
                onClick={() => void handleDecrypt()}
                className="neo-btn inline-flex h-11 cursor-pointer items-center gap-2 bg-mint px-6 text-sm font-black text-ink hover:bg-mint-hover"
              >
                <StableText
                  locale={locale}
                  en={decrypting ? 'Decrypting...' : 'Decrypt JWE Locally'}
                  zh={decrypting ? '正在解密...' : '本地解密 JWE'}
                />
              </button>
            </div>

            {decryptError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 font-mono text-xs font-bold text-ink"
              >
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{decryptError}</span>
              </div>
            )}

            {decryptResult && (
              <div data-testid="jwe-decrypt-output" className="mt-4 flex flex-col gap-3">
                {decryptResult.isNestedJws && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-sky-soft p-4 shadow-[3px_3px_0_#111111]">
                    <div>
                      <p className="text-sm font-black text-ink">
                        {t(
                          locale,
                          'Nested JWT Detected (RFC 7519 §5.2)',
                          '检测到嵌套 JWT (RFC 7519 §5.2)',
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {t(
                          locale,
                          'The decrypted plaintext is a 3-part compact JWS token.',
                          '解密后的明文是一个 3 段式签名 JWS 令牌。',
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectNestedJws(decryptResult.plaintext.trim())}
                      className="neo-btn inline-flex h-10 cursor-pointer items-center gap-2 bg-sky px-4 text-xs font-extrabold text-ink"
                    >
                      <StableText locale={locale} en="Inspect Nested JWS" zh="解析内层 JWS" />
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="border-2 border-ink bg-mint-soft p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-xs font-black text-ink uppercase">
                      {t(locale, 'Decrypted Plaintext', '解密明文结果')}
                    </span>
                    <CopyButton
                      text={decryptResult.formattedJson ?? decryptResult.plaintext}
                      locale={locale}
                    />
                  </div>
                  <pre className="overflow-x-auto border-2 border-ink/20 bg-white p-3.5 font-mono text-xs leading-6 whitespace-pre-wrap break-all text-ink">
                    {decryptResult.formattedJson ?? decryptResult.plaintext}
                  </pre>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
