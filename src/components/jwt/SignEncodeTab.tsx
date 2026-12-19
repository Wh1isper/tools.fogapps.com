import { useEffect, useState } from 'react';
import { t } from '../../i18n/copy';
import type { Locale } from '../../i18n/locale';
import {
  JWS_ALGORITHMS,
  generateJwsKeyMaterial,
  isSymmetricJwsAlg,
  signJwsToken,
  type GeneratedJwsKeyMaterial,
  type JwsAlgorithm,
  type SecretEncoding,
} from '../../lib/jwt';
import { CopyButton } from '../CopyButton';
import { AlertIcon, ArrowRightIcon, KeyIcon } from '../Icons';
import { StableText } from '../StableText';
import { CompactTokenView } from './CompactTokenView';

export interface SignPrefill {
  id: number;
  alg: JwsAlgorithm;
  signingKey: string;
  verificationKey: string;
  secretEncoding: SecretEncoding;
  publicPem?: string;
  publicJwkJson?: string;
  kid?: string;
}

interface SignEncodeTabProps {
  locale: Locale;
  prefill: SignPrefill | null;
  onSendToVerify: (token: string, verifyKey: string, secretEncoding: SecretEncoding) => void;
}

function makeDefaultPayload(): string {
  const now = Math.floor(Date.now() / 1000);
  return JSON.stringify(
    {
      iss: 'https://tools.fogapps.com',
      sub: 'user_42',
      aud: 'fogapps-api',
      iat: now,
      exp: now + 3600,
    },
    null,
    2,
  );
}

export function SignEncodeTab({ locale, prefill, onSendToVerify }: SignEncodeTabProps) {
  const [alg, setAlg] = useState<JwsAlgorithm>('HS256');
  const [headerText, setHeaderText] = useState<string>(() =>
    JSON.stringify({ alg: 'HS256', typ: 'JWT' }, null, 2),
  );
  const [payloadText, setPayloadText] = useState<string>(makeDefaultPayload);
  const [keyInput, setKeyInput] = useState<string>('fogapps-local-demo-secret-key-256bit');
  const [secretEncoding, setSecretEncoding] = useState<SecretEncoding>('utf8');
  const [verificationKey, setVerificationKey] = useState<string>('fogapps-local-demo-secret-key-256bit');
  const [generatedPair, setGeneratedPair] = useState<GeneratedJwsKeyMaterial | null>(null);
  const [generating, setGenerating] = useState(false);
  const [signing, setSigning] = useState(false);
  const [signedToken, setSignedToken] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!prefill) return;
    setAlg(prefill.alg);
    setKeyInput(prefill.signingKey);
    setVerificationKey(prefill.verificationKey);
    setSecretEncoding(prefill.secretEncoding);
    setHeaderText((prev) => {
      try {
        const parsed = JSON.parse(prev) as Record<string, unknown>;
        const next: Record<string, unknown> = { ...parsed, alg: prefill.alg };
        if (prefill.kid) next.kid = prefill.kid;
        return JSON.stringify(next, null, 2);
      } catch {
        return JSON.stringify(
          { alg: prefill.alg, typ: 'JWT', ...(prefill.kid ? { kid: prefill.kid } : {}) },
          null,
          2,
        );
      }
    });
    if (prefill.publicPem || prefill.publicJwkJson) {
      setGeneratedPair({
        alg: prefill.alg,
        isSymmetric: false,
        signingKey: prefill.signingKey,
        verificationKey: prefill.verificationKey,
        publicPem: prefill.publicPem,
        publicJwk: prefill.publicJwkJson ? JSON.parse(prefill.publicJwkJson) : undefined,
        kid: prefill.kid,
      });
    } else {
      setGeneratedPair(null);
    }
    setSignedToken('');
    setError(null);
  }, [prefill]);

  const isSymmetric = isSymmetricJwsAlg(alg);

  function handleAlgChange(nextAlg: JwsAlgorithm) {
    setAlg(nextAlg);
    setSignedToken('');
    setError(null);
    setHeaderText((prev) => {
      try {
        const parsed = JSON.parse(prev) as Record<string, unknown>;
        return JSON.stringify({ ...parsed, alg: nextAlg }, null, 2);
      } catch {
        return JSON.stringify({ alg: nextAlg, typ: 'JWT' }, null, 2);
      }
    });
    if (isSymmetricJwsAlg(nextAlg) !== isSymmetricJwsAlg(alg)) {
      setKeyInput('');
      setVerificationKey('');
      setGeneratedPair(null);
    }
  }

  function patchPayload(patch: Record<string, unknown>) {
    try {
      const parsed = payloadText.trim() ? (JSON.parse(payloadText) as Record<string, unknown>) : {};
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Payload must be a JSON object to apply claim helpers.');
      }
      setPayloadText(JSON.stringify({ ...parsed, ...patch }, null, 2));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid payload JSON.');
    }
  }

  async function handleGenerateKey() {
    setGenerating(true);
    setError(null);
    try {
      const material = await generateJwsKeyMaterial(alg);
      setKeyInput(material.signingKey);
      setVerificationKey(material.verificationKey);
      setSecretEncoding(material.isSymmetric ? 'base64' : 'utf8');
      setGeneratedPair(material.isSymmetric ? null : material);

      if (material.kid) {
        setHeaderText((prev) => {
          try {
            const parsed = JSON.parse(prev) as Record<string, unknown>;
            return JSON.stringify({ ...parsed, alg, kid: material.kid }, null, 2);
          } catch {
            return JSON.stringify({ alg, typ: 'JWT', kid: material.kid }, null, 2);
          }
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Key generation failed.');
    } finally {
      setGenerating(false);
    }
  }

  async function handleSign() {
    setSigning(true);
    setError(null);
    try {
      let headerObj: Record<string, unknown>;
      try {
        const parsed = JSON.parse(headerText);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('Header must be a JSON object.');
        }
        headerObj = parsed as Record<string, unknown>;
      } catch (err) {
        throw new Error(
          `Header JSON error: ${err instanceof Error ? err.message : 'invalid JSON'}`,
        );
      }

      const result = await signJwsToken({
        alg,
        header: headerObj,
        payload: payloadText,
        keyInput,
        secretEncoding,
      });
      setSignedToken(result.token);
      if (isSymmetric) {
        setVerificationKey(keyInput);
      } else if (!verificationKey) {
        // Tab 1 can derive public key from PKCS#8 private key if user pasted their own private key
        setVerificationKey(keyInput);
      }
    } catch (err) {
      setSignedToken('');
      setError(err instanceof Error ? err.message : 'Signing failed.');
    } finally {
      setSigning(false);
    }
  }

  const now = () => Math.floor(Date.now() / 1000);

  return (
    <div className="flex flex-col gap-5">
      {/* Algorithm & Key Card */}
      <section className="neo-panel bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <label
              htmlFor="jws-sign-alg"
              className="font-mono text-xs font-black tracking-wide text-ink uppercase"
            >
              {t(locale, 'Algorithm', '签名算法')}
            </label>
            <select
              id="jws-sign-alg"
              data-testid="jwt-sign-alg"
              value={alg}
              onChange={(e) => handleAlgChange(e.target.value as JwsAlgorithm)}
              className="neo-input h-9 cursor-pointer px-3 font-mono text-xs font-extrabold text-ink"
            >
              {JWS_ALGORITHMS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isSymmetric && (
              <div className="inline-flex border-2 border-ink bg-white text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setSecretEncoding('utf8')}
                  className={`cursor-pointer px-2.5 py-1.5 ${
                    secretEncoding === 'utf8' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                  }`}
                >
                  UTF-8
                </button>
                <button
                  type="button"
                  onClick={() => setSecretEncoding('base64')}
                  className={`cursor-pointer border-l-2 border-ink px-2.5 py-1.5 ${
                    secretEncoding === 'base64' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                  }`}
                >
                  Base64 / URL
                </button>
              </div>
            )}

            <button
              type="button"
              data-testid="jwt-sign-genkey"
              disabled={generating}
              onClick={() => void handleGenerateKey()}
              className="neo-btn inline-flex h-9 cursor-pointer items-center gap-1.5 bg-sky px-3.5 text-xs font-extrabold text-ink"
            >
              <KeyIcon className="h-3.5 w-3.5 shrink-0" />
              <StableText
                locale={locale}
                en={isSymmetric ? 'Generate Secret' : 'Generate Key Pair'}
                zh={isSymmetric ? '生成随机密钥' : '生成密钥对'}
              />
            </button>
          </div>
        </div>

        <div className="mt-3.5">
          <label className="mb-1 block font-mono text-[11px] font-bold text-ink-subtle">
            {isSymmetric
              ? t(locale, 'HMAC Secret (or oct JWK JSON)', 'HMAC 对称密钥（或 oct JWK JSON）')
              : t(locale, 'Private Signing Key (PKCS#8 PEM or private JWK JSON)', '签名私钥（PKCS#8 PEM 或私钥 JWK JSON）')}
          </label>
          <textarea
            data-testid="jwt-sign-key-input"
            value={keyInput}
            onChange={(e) => {
              setKeyInput(e.target.value);
              if (isSymmetric) {
                setVerificationKey(e.target.value);
              }
            }}
            rows={isSymmetric ? 2 : 5}
            spellCheck={false}
            placeholder={
              isSymmetric
                ? t(locale, 'Enter secret or click Generate Secret...', '输入共享密钥或点击“生成随机密钥”...')
                : t(
                    locale,
                    '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----',
                    '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----',
                  )
            }
            className="neo-input w-full p-3 font-mono text-xs leading-5 text-ink placeholder:text-ink-subtle"
          />
        </div>

        {/* Reveal matching public key when asymmetric pair was generated */}
        {generatedPair && !generatedPair.isSymmetric && generatedPair.publicPem && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-2 border-ink bg-mist-panel p-4 lg:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[11px] font-black text-ink uppercase">
                  {t(locale, 'Matching Public PEM (SPKI)', '对应公钥 PEM (SPKI)')}
                </span>
                <CopyButton text={generatedPair.publicPem} locale={locale} />
              </div>
              <textarea
                readOnly
                rows={4}
                value={generatedPair.publicPem}
                className="neo-input w-full p-2.5 font-mono text-[11px] leading-5 text-ink"
              />
            </div>

            {generatedPair.publicJwk && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-black text-ink uppercase">
                    {t(locale, 'Matching Public JWK', '对应公钥 JWK')}
                  </span>
                  <CopyButton
                    text={JSON.stringify(generatedPair.publicJwk, null, 2)}
                    locale={locale}
                  />
                </div>
                <textarea
                  readOnly
                  rows={4}
                  value={JSON.stringify(generatedPair.publicJwk, null, 2)}
                  className="neo-input w-full p-2.5 font-mono text-[11px] leading-5 text-ink"
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Header & Payload Editors */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="neo-panel flex flex-col bg-white lg:col-span-5">
          <div className="flex items-center justify-between border-b-2 border-ink bg-tangerine px-4 py-2.5">
            <span className="text-xs font-black tracking-wide text-ink uppercase">
              <StableText locale={locale} en="Header JSON" zh="头部 Header JSON" />
            </span>
            <CopyButton text={headerText} locale={locale} />
          </div>
          <textarea
            value={headerText}
            onChange={(e) => setHeaderText(e.target.value)}
            rows={8}
            spellCheck={false}
            className="min-h-[190px] w-full flex-1 resize-y bg-white p-4 font-mono text-xs leading-6 text-ink focus:outline-none"
          />
        </div>

        <div className="neo-panel flex flex-col bg-white lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-mint px-4 py-2.5">
            <span className="text-xs font-black tracking-wide text-ink uppercase">
              <StableText locale={locale} en="Payload JSON" zh="载荷 Payload JSON" />
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => patchPayload({ iat: now() })}
                className="neo-btn-sm h-7 cursor-pointer bg-white px-2 font-mono text-[11px] font-bold text-ink hover:bg-mist-panel"
              >
                iat: now
              </button>
              <button
                type="button"
                onClick={() => patchPayload({ nbf: now() })}
                className="neo-btn-sm h-7 cursor-pointer bg-white px-2 font-mono text-[11px] font-bold text-ink hover:bg-mist-panel"
              >
                nbf: now
              </button>
              {([
                ['+15m', 900],
                ['+1h', 3600],
                ['+24h', 86400],
                ['+7d', 604800],
              ] as const).map(([label, secs]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => patchPayload({ exp: now() + secs })}
                  className="neo-btn-sm h-7 cursor-pointer bg-white px-2 font-mono text-[11px] font-bold text-ink hover:bg-mist-panel"
                >
                  exp {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  patchPayload({
                    jti:
                      typeof crypto !== 'undefined' && crypto.randomUUID
                        ? crypto.randomUUID()
                        : `jti-${Date.now()}`,
                  })
                }
                className="neo-btn-sm h-7 cursor-pointer bg-white px-2 font-mono text-[11px] font-bold text-ink hover:bg-mist-panel"
              >
                jti: UUID
              </button>
            </div>
          </div>

          <textarea
            data-testid="jwt-sign-payload-input"
            value={payloadText}
            onChange={(e) => setPayloadText(e.target.value)}
            rows={8}
            spellCheck={false}
            className="min-h-[190px] w-full flex-1 resize-y bg-white p-4 font-mono text-xs leading-6 text-ink focus:outline-none"
          />
        </div>
      </section>

      {/* Sign Action + Output */}
      <section className="neo-panel bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            data-testid="jwt-sign-submit"
            disabled={signing}
            onClick={() => void handleSign()}
            className="neo-btn inline-flex h-11 cursor-pointer items-center gap-2 bg-mint px-6 text-sm font-black text-ink hover:bg-mint-hover"
          >
            <StableText
              locale={locale}
              en={signing ? 'Signing...' : 'Sign Compact JWS'}
              zh={signing ? '正在签发...' : '签发 Compact JWS'}
            />
          </button>

          {signedToken && (
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton text={signedToken} locale={locale} size="md" />
              <button
                type="button"
                data-testid="jwt-sign-handoff-verify"
                onClick={() =>
                  onSendToVerify(
                    signedToken,
                    verificationKey || keyInput,
                    isSymmetric ? secretEncoding : 'utf8',
                  )
                }
                className="neo-btn inline-flex h-10 cursor-pointer items-center gap-2 bg-sky px-4 text-xs font-extrabold text-ink sm:text-sm"
              >
                <StableText locale={locale} en="Verify this token" zh="去验签此令牌" />
                <ArrowRightIcon className="h-4 w-4 shrink-0" />
              </button>
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 font-mono text-xs font-bold text-ink"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {signedToken && (
          <div className="mt-4">
            <CompactTokenView token={signedToken} locale={locale} />
          </div>
        )}
      </section>
    </div>
  );
}
