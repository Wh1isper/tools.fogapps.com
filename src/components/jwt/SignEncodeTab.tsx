import { useEffect, useState } from 'react';
import type { CommonMessages } from '../../i18n/workbenches/core/types';
import type {
  Base64WorkbenchMessages,
  JwtWorkbenchMessages,
} from '../../i18n/workbenches/crypto/types';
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
import { PixelSelect } from '../PixelControls';
import { CompactTokenView } from './CompactTokenView';
import {
  captureJwtError,
  resolveJwtErrorText,
  type StructuredJwtError,
} from './error-format';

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

type SignErrorState =
  | { kind: 'payloadObject'; detail?: string }
  | { kind: 'headerNotObject' }
  | { kind: 'headerJson'; detail?: string }
  | ({ kind: 'keyGen' } & StructuredJwtError)
  | ({ kind: 'sign' } & StructuredJwtError)
  | null;

interface SignEncodeTabProps {
  messages: JwtWorkbenchMessages;
  base64Errors: Base64WorkbenchMessages['errors'];
  common: CommonMessages;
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

export function SignEncodeTab({
  messages,
  base64Errors,
  common,
  prefill,
  onSendToVerify,
}: SignEncodeTabProps) {
  const m = messages.sign;
  const [alg, setAlg] = useState<JwsAlgorithm>('HS256');
  const [headerText, setHeaderText] = useState<string>(() =>
    JSON.stringify({ alg: 'HS256', typ: 'JWT' }, null, 2),
  );
  const [payloadText, setPayloadText] = useState<string>(makeDefaultPayload);
  const [keyInput, setKeyInput] = useState<string>('fogapps-local-demo-secret-key-256bit');
  const [secretEncoding, setSecretEncoding] = useState<SecretEncoding>('utf8');
  const [verificationKey, setVerificationKey] = useState<string>(
    'fogapps-local-demo-secret-key-256bit',
  );
  const [generatedPair, setGeneratedPair] = useState<GeneratedJwsKeyMaterial | null>(null);
  const [generating, setGenerating] = useState(false);
  const [signing, setSigning] = useState(false);
  const [signedToken, setSignedToken] = useState<string>('');
  const [error, setError] = useState<SignErrorState>(null);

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
        setError({ kind: 'payloadObject' });
        return;
      }
      setPayloadText(JSON.stringify({ ...parsed, ...patch }, null, 2));
      setError(null);
    } catch (err) {
      setError({
        kind: 'payloadObject',
        detail: err instanceof Error ? err.message : undefined,
      });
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
      setError({ kind: 'keyGen', ...captureJwtError(err) });
    } finally {
      setGenerating(false);
    }
  }

  async function handleSign() {
    setSigning(true);
    setSignedToken('');
    setError(null);
    try {
      let headerObj: Record<string, unknown>;
      let parsedHeader: unknown;
      try {
        parsedHeader = JSON.parse(headerText);
      } catch (err) {
        setError({
          kind: 'headerJson',
          detail: err instanceof Error ? err.message : undefined,
        });
        return;
      }
      if (!parsedHeader || typeof parsedHeader !== 'object' || Array.isArray(parsedHeader)) {
        setError({ kind: 'headerNotObject' });
        return;
      }
      headerObj = parsedHeader as Record<string, unknown>;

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
      setError({ kind: 'sign', ...captureJwtError(err) });
    } finally {
      setSigning(false);
    }
  }

  const now = () => Math.floor(Date.now() / 1000);

  return (
    <div className="flex flex-col gap-5">
      {/* Algorithm & Key Card */}
      <section className="neo-panel min-w-0 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <label
              htmlFor="jws-sign-alg"
              className="font-mono text-xs font-black tracking-wide text-ink uppercase"
            >
              {m.algorithmLabel}
            </label>
            <PixelSelect
              id="jws-sign-alg"
              testId="jwt-sign-alg"
              value={alg}
              onValueChange={handleAlgChange}
              options={JWS_ALGORITHMS.map((a) => ({ value: a, label: a }))}
              className="h-9 min-w-[6.5rem] font-mono text-xs font-extrabold"
            />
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
                  className={`cursor-pointer border-s-2 border-ink px-2.5 py-1.5 ${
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
              className="neo-btn inline-flex min-h-9 max-w-full cursor-pointer items-center justify-center gap-1.5 bg-sky px-3.5 py-1.5 text-center text-xs leading-snug font-extrabold text-ink"
            >
              <KeyIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{isSymmetric ? m.generateSecret : m.generateKeyPair}</span>
            </button>
          </div>
        </div>

        <div className="mt-3.5">
          <label className="mb-1 block font-mono text-[11px] font-bold text-ink-subtle">
            {isSymmetric ? m.keyLabelSymmetric : m.keyLabelAsymmetric}
          </label>
          <textarea
            data-testid="jwt-sign-key-input"
            dir="ltr"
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
                ? m.keyPlaceholderSymmetric
                : '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----'
            }
            className="neo-input w-full p-3 font-mono text-xs leading-5 text-ink placeholder:text-ink-subtle"
          />
        </div>

        {/* Reveal matching public key when asymmetric pair was generated */}
        {generatedPair && !generatedPair.isSymmetric && generatedPair.publicPem && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-2 border-ink bg-mist-panel p-3.5 sm:p-4 lg:grid-cols-2">
            <div className="min-w-0">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-black text-ink uppercase">
                  {m.matchingPublicPem}
                </span>
                <CopyButton text={generatedPair.publicPem} messages={common} />
              </div>
              <textarea
                dir="ltr"
                readOnly
                rows={4}
                value={generatedPair.publicPem}
                className="neo-input w-full p-2.5 font-mono text-[11px] leading-5 text-ink"
              />
            </div>

            {generatedPair.publicJwk && (
              <div className="min-w-0">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-black text-ink uppercase">
                    {m.matchingPublicJwk}
                  </span>
                  <CopyButton
                    text={JSON.stringify(generatedPair.publicJwk, null, 2)}
                    messages={common}
                  />
                </div>
                <textarea
                  dir="ltr"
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
      <section className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="neo-panel flex min-w-0 flex-col bg-white lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-tangerine px-3 py-2.5 sm:px-4">
            <span className="text-xs font-black tracking-wide text-ink uppercase">
              {m.headerJson}
            </span>
            <CopyButton text={headerText} messages={common} />
          </div>
          <textarea
            dir="ltr"
            value={headerText}
            onChange={(e) => setHeaderText(e.target.value)}
            rows={8}
            spellCheck={false}
            className="min-h-[190px] w-full flex-1 resize-y bg-white p-4 font-mono text-xs leading-6 text-ink focus:outline-none"
          />
        </div>

        <div className="neo-panel flex min-w-0 flex-col bg-white lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-mint px-3 py-2.5 sm:px-4">
            <span className="text-xs font-black tracking-wide text-ink uppercase">
              {m.payloadJson}
            </span>
            <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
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
            dir="ltr"
            value={payloadText}
            onChange={(e) => setPayloadText(e.target.value)}
            rows={8}
            spellCheck={false}
            className="min-h-[190px] w-full flex-1 resize-y bg-white p-4 font-mono text-xs leading-6 text-ink focus:outline-none"
          />
        </div>
      </section>

      {/* Sign Action + Output */}
      <section className="neo-panel min-w-0 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            data-testid="jwt-sign-submit"
            disabled={signing}
            onClick={() => void handleSign()}
            className="neo-btn inline-flex min-h-11 max-w-full cursor-pointer items-center justify-center gap-2 bg-mint px-6 py-2 text-center text-sm leading-snug font-black text-ink hover:bg-mint-hover"
          >
            {signing ? m.signing : m.signButton}
          </button>

          {signedToken && (
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton text={signedToken} messages={common} size="md" />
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
                className="neo-btn inline-flex min-h-10 max-w-full cursor-pointer items-center justify-center gap-2 bg-sky px-4 py-1.5 text-center text-xs leading-snug font-extrabold text-ink sm:text-sm"
              >
                <span>{m.verifyThisToken}</span>
                <ArrowRightIcon className="h-4 w-4 shrink-0" />
              </button>
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 text-xs font-bold text-ink"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="min-w-0 break-words">
              {error.kind === 'payloadObject' ? (
                <>
                  {m.payloadObjectError}
                  {error.detail && (
                    <span dir="ltr" className="ms-1.5 font-mono">
                      {error.detail}
                    </span>
                  )}
                </>
              ) : error.kind === 'headerNotObject' ? (
                m.headerNotObjectError
              ) : error.kind === 'headerJson' ? (
                <>
                  {m.headerJsonError}
                  {error.detail && (
                    <span dir="ltr" className="ms-1.5 font-mono">
                      {error.detail}
                    </span>
                  )}
                </>
              ) : (
                (() => {
                  const resolved = resolveJwtErrorText(error, messages.errors, base64Errors);
                  const prefix = error.kind === 'keyGen' ? m.keyGenError : m.signError;
                  if (resolved.localized) {
                    return `${prefix} ${resolved.localized}`;
                  }
                  return (
                    <>
                      {prefix}
                      {resolved.rawDetail && (
                        <span dir="ltr" className="ms-1.5 font-mono">
                          {resolved.rawDetail}
                        </span>
                      )}
                    </>
                  );
                })()
              )}
            </span>
          </div>
        )}

        {signedToken && (
          <div className="mt-4">
            <CompactTokenView token={signedToken} messages={messages.compact} />
          </div>
        )}
      </section>
    </div>
  );
}
