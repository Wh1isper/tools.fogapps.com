import { useEffect, useMemo, useState } from 'react';
import { interpolate } from '../../i18n/locale';
import type { CommonMessages } from '../../i18n/workbenches/core/types';
import type {
  Base64WorkbenchMessages,
  JwtWorkbenchMessages,
} from '../../i18n/workbenches/crypto/types';
import {
  createSampleJws,
  decomposeDuration,
  formatNumericDate,
  inspectCompactToken,
  isSymmetricJwsAlg,
  verifyJwsToken,
  type ClaimAssertions,
  type ClaimCheckItem,
  type JwsVerifyResult,
  type SecretEncoding,
} from '../../lib/jwt';
import { CopyButton } from '../CopyButton';
import { AlertIcon, ArrowRightIcon, CheckIcon } from '../Icons';
import { PixelCheckbox } from '../PixelControls';
import { CompactTokenView } from './CompactTokenView';
import { resolveJwtErrorText } from './error-format';

const CLAIM_META: Record<
  keyof JwtWorkbenchMessages['claimAnnotations'],
  { rfc: string; isTimestamp?: boolean }
> = {
  iss: { rfc: 'RFC 7519 §4.1.1' },
  sub: { rfc: 'RFC 7519 §4.1.2' },
  aud: { rfc: 'RFC 7519 §4.1.3' },
  exp: { rfc: 'RFC 7519 §4.1.4', isTimestamp: true },
  nbf: { rfc: 'RFC 7519 §4.1.5', isTimestamp: true },
  iat: { rfc: 'RFC 7519 §4.1.6', isTimestamp: true },
  jti: { rfc: 'RFC 7519 §4.1.7' },
  scope: { rfc: 'RFC 8693' },
  azp: { rfc: 'OIDC Core' },
  nonce: { rfc: 'OIDC Core' },
  auth_time: { rfc: 'OIDC Core', isTimestamp: true },
  sid: { rfc: 'OIDC Session' },
};

type JwksErrorState =
  | { kind: 'offline' }
  | { kind: 'invalid' }
  | { kind: 'fetchFailed'; detail: string }
  | null;

interface InspectVerifyTabProps {
  messages: JwtWorkbenchMessages;
  base64Errors: Base64WorkbenchMessages['errors'];
  common: CommonMessages;
  token: string;
  onTokenChange: (value: string) => void;
  verifyKey: string;
  onVerifyKeyChange: (value: string) => void;
  secretEncoding: SecretEncoding;
  onSecretEncodingChange: (value: SecretEncoding) => void;
  onOpenJweDecrypt: (jweToken: string) => void;
}

function formatDuration(
  totalSeconds: number,
  durationMessages: JwtWorkbenchMessages['duration'],
): string {
  const { days, hours, minutes, seconds } = decomposeDuration(totalSeconds);
  if (days > 0) {
    return interpolate(durationMessages.daysHours, { days, hours });
  }
  if (hours > 0) {
    return interpolate(durationMessages.hoursMinutes, { hours, minutes });
  }
  if (minutes > 0) {
    return interpolate(durationMessages.minutesSeconds, { minutes, seconds });
  }
  return interpolate(durationMessages.secondsOnly, { seconds });
}

function formatClaimCheck(
  check: ClaimCheckItem,
  messages: JwtWorkbenchMessages,
): string {
  const template = messages.claimChecks[check.code];
  if (!check.params) {
    return template;
  }
  const resolved: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(check.params)) {
    resolved[k] = k === 'actual' && v === '' ? messages.inspect.missingValue : v;
  }
  return interpolate(template, resolved);
}

export function InspectVerifyTab({
  messages,
  base64Errors,
  common,
  token,
  onTokenChange,
  verifyKey,
  onVerifyKeyChange,
  secretEncoding,
  onSecretEncodingChange,
  onOpenJweDecrypt,
}: InspectVerifyTabProps) {
  const m = messages.inspect;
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
  const [jwksFetchError, setJwksFetchError] = useState<JwksErrorState>(null);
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
      setJwksFetchError({ kind: 'offline' });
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
        setJwksFetchError({ kind: 'invalid' });
        return;
      }
      onVerifyKeyChange(JSON.stringify(data, null, 2));
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      setJwksFetchError({ kind: 'fetchFailed', detail });
    } finally {
      setJwksFetching(false);
    }
  }

  const nowEpoch = Math.floor(Date.now() / 1000);

  const inspectedError =
    inspected.kind === 'invalid'
      ? resolveJwtErrorText(
          {
            code: inspected.code,
            base64Code: inspected.base64Code,
            params: inspected.params,
            detail: inspected.error,
          },
          messages.errors,
          base64Errors,
        )
      : null;

  const verifyError = verifyResult
    ? resolveJwtErrorText(
        {
          code: verifyResult.signatureErrorCode,
          base64Code: verifyResult.signatureBase64Code,
          params: verifyResult.signatureErrorParams,
          detail: verifyResult.signatureError,
        },
        messages.errors,
        base64Errors,
      )
    : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Compact Token Input Card */}
      <section className="neo-panel min-w-0 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-xs font-black tracking-wide text-ink uppercase">
              {m.tokenLabel}
            </span>
            <span className="font-mono text-[11px] font-bold text-ink-subtle">
              {m.quickSamples}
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

          <div className="flex flex-wrap items-center gap-1.5">
            <CopyButton text={token} messages={common} />
            <button
              type="button"
              onClick={() => {
                onTokenChange('');
                onVerifyKeyChange('');
              }}
              className="neo-btn-sm min-h-8 cursor-pointer bg-white px-2.5 py-1 text-xs font-bold text-ink hover:bg-rose-soft"
            >
              {common.clear}
            </button>
          </div>
        </div>

        <textarea
          data-testid="jwt-inspect-input"
          dir="ltr"
          value={token}
          onChange={(e) => onTokenChange(e.target.value)}
          rows={4}
          spellCheck={false}
          placeholder={m.tokenPlaceholder}
          className="neo-input mt-3 w-full p-3.5 font-mono text-xs leading-6 break-all text-ink placeholder:text-ink-subtle"
        />

        {token.trim() && (
          <div className="mt-3">
            <CompactTokenView token={token} messages={messages.compact} />
          </div>
        )}

        {/* Auto-detected 5-part JWE handoff banner */}
        {inspected.kind === 'jwe' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-lavender-soft p-4 shadow-[3px_3px_0_#111111]">
            <div>
              <p className="text-sm font-black text-ink">
                {interpolate(m.jweDetectedTitle, {
                  alg: inspected.alg ?? '?',
                  enc: inspected.enc ?? '?',
                })}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">{m.jweDetectedBody}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenJweDecrypt(inspected.raw)}
              className="neo-btn inline-flex min-h-10 max-w-full cursor-pointer items-center justify-center gap-2 bg-lavender px-4 py-1.5 text-center text-xs leading-snug font-extrabold text-ink"
            >
              <span>{m.openJweDecrypt}</span>
              <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>
        )}

        {/* Invalid token banner */}
        {inspected.kind === 'invalid' && inspectedError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 text-xs font-bold text-ink"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {inspectedError.localized ? (
              <span className="min-w-0 break-words">{inspectedError.localized}</span>
            ) : (
              <span dir="ltr" className="min-w-0 break-words font-mono">
                {inspectedError.rawDetail}
              </span>
            )}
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
              <p>{m.unsecuredWarningTitle}</p>
              <p className="mt-1 text-xs font-medium text-ink">{m.unsecuredWarningBody}</p>
            </div>
          </div>
        )}
      </section>

      {/* Decoded Header + Payload Grid */}
      {inspected.kind === 'jws' && (
        <>
          <section className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Decoded Header (5 cols) */}
            <div className="neo-panel flex min-w-0 flex-col bg-white lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-tangerine px-3 py-2.5 sm:px-4">
                <span className="text-xs font-black tracking-wide text-ink uppercase">
                  {m.decodedHeader}
                </span>
                <CopyButton
                  text={JSON.stringify(inspected.header, null, 2)}
                  messages={common}
                />
              </div>

              <div className="flex flex-1 flex-col gap-3 p-4">
                <pre
                  dir="ltr"
                  className="overflow-x-auto border-2 border-ink/20 bg-mist-panel p-3 font-mono text-xs leading-6 text-ink"
                >
                  {JSON.stringify(inspected.header, null, 2)}
                </pre>

                <div className="flex flex-col gap-2">
                  {Object.entries(inspected.header).map(([k, v]) => {
                    const desc = Object.hasOwn(messages.headerAnnotations, k)
                      ? messages.headerAnnotations[
                          k as keyof JwtWorkbenchMessages['headerAnnotations']
                        ]
                      : undefined;
                    return (
                      <div
                        key={k}
                        className="flex flex-col gap-0.5 border-s-3 border-ink bg-mist-panel px-3 py-1.5"
                      >
                        <div dir="ltr" className="flex flex-wrap items-center gap-2 font-mono text-xs">
                          <span className="font-black text-ink">{k}</span>
                          <span className="break-all text-ink-muted">
                            {typeof v === 'string' ? v : JSON.stringify(v)}
                          </span>
                        </div>
                        {desc && <span className="text-[11px] text-ink-subtle">{desc}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Decoded Payload (7 cols) */}
            <div className="neo-panel flex min-w-0 flex-col bg-white lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-mint px-3 py-2.5 sm:px-4">
                <span className="text-xs font-black tracking-wide text-ink uppercase">
                  {m.decodedPayload}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {inspected.payloadIsJson && (
                    <div className="inline-flex max-w-full border-2 border-ink bg-white text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setPayloadView('table')}
                        className={`min-w-0 cursor-pointer px-2.5 py-1 leading-snug ${
                          payloadView === 'table'
                            ? 'bg-ink text-white'
                            : 'text-ink hover:bg-mist-panel'
                        }`}
                      >
                        {m.claimsTable}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayloadView('json')}
                        className={`min-w-0 cursor-pointer border-s-2 border-ink px-2.5 py-1 leading-snug ${
                          payloadView === 'json'
                            ? 'bg-ink text-white'
                            : 'text-ink hover:bg-mist-panel'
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
                    messages={common}
                  />
                </div>
              </div>

              <div className="flex-1 p-4">
                {!inspected.payloadIsJson || payloadView === 'json' ? (
                  <pre
                    dir={
                      inspected.payload || inspected.payloadText ? 'ltr' : undefined
                    }
                    className="overflow-x-auto border-2 border-ink/20 bg-mist-panel p-3.5 font-mono text-xs leading-6 text-ink"
                  >
                    {inspected.payload
                      ? JSON.stringify(inspected.payload, null, 2)
                      : inspected.binaryPayloadBytes !== undefined
                        ? interpolate(m.binaryPayload, {
                            count: inspected.binaryPayloadBytes,
                          })
                        : inspected.payloadText || m.emptyPayload}
                  </pre>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-start text-xs">
                      <thead>
                        <tr className="border-b-2 border-ink bg-mist-panel font-mono text-[11px] text-ink-subtle uppercase">
                          <th className="px-3 py-2 text-start font-extrabold">{m.colClaim}</th>
                          <th className="px-3 py-2 text-start font-extrabold">{m.colValue}</th>
                          <th className="px-3 py-2 text-start font-extrabold">
                            {m.colMeaningTime}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ink/15">
                        {Object.entries(inspected.payload ?? {}).map(([claim, value]) => {
                          const isKnown =
                            Object.hasOwn(CLAIM_META, claim) &&
                            Object.hasOwn(messages.claimAnnotations, claim);
                          const knownKey = claim as keyof JwtWorkbenchMessages['claimAnnotations'];
                          const meta = isKnown ? CLAIM_META[knownKey] : undefined;
                          const label = isKnown ? messages.claimAnnotations[knownKey] : undefined;
                          const isNumericDate = Boolean(
                            meta?.isTimestamp && typeof value === 'number',
                          );
                          const timeInfo = isNumericDate
                            ? formatNumericDate(value as number, nowEpoch)
                            : null;

                          let timeBadge: { text: string; bg: string } | null = null;
                          if (timeInfo) {
                            const duration = formatDuration(
                              timeInfo.diffSeconds,
                              messages.duration,
                            );
                            if (claim === 'exp') {
                              timeBadge =
                                timeInfo.state === 'future'
                                  ? {
                                      text: interpolate(m.validFor, { duration }),
                                      bg: 'bg-mint',
                                    }
                                  : {
                                      text: interpolate(m.expiredAgo, { duration }),
                                      bg: 'bg-rose-soft',
                                    };
                            } else if (claim === 'nbf') {
                              timeBadge =
                                timeInfo.state === 'future'
                                  ? {
                                      text: interpolate(m.notActiveFor, { duration }),
                                      bg: 'bg-tangerine',
                                    }
                                  : {
                                      text: interpolate(m.activeAgo, { duration }),
                                      bg: 'bg-mint-soft',
                                    };
                            } else {
                              timeBadge = {
                                text:
                                  timeInfo.state === 'future'
                                    ? interpolate(m.inDuration, { duration })
                                    : interpolate(m.agoDuration, { duration }),
                                bg: 'bg-mist-panel',
                              };
                            }
                          }

                          return (
                            <tr key={claim} className="align-top">
                              <td className="px-3 py-2.5 font-mono font-extrabold whitespace-nowrap text-ink">
                                <div dir="ltr">{claim}</div>
                                {meta?.rfc && (
                                  <div dir="ltr" className="mt-0.5 text-[10px] font-bold text-ink-subtle">
                                    {meta.rfc}
                                  </div>
                                )}
                              </td>
                              <td
                                dir="ltr"
                                className="max-w-[240px] px-3 py-2.5 font-mono break-all text-ink"
                              >
                                {typeof value === 'string' ||
                                typeof value === 'number' ||
                                typeof value === 'boolean'
                                  ? String(value)
                                  : JSON.stringify(value)}
                              </td>
                              <td className="px-3 py-2.5 text-ink-muted">
                                {label && <div className="font-bold text-ink">{label}</div>}
                                {timeInfo && (
                                  <div className="mt-1 flex flex-col gap-1 font-mono text-[11px]">
                                    <span>
                                      {m.localTimeLabel}:{' '}
                                      <span dir="ltr">{timeInfo.localFormatted}</span>
                                    </span>
                                    <span dir="ltr" className="text-ink-subtle">
                                      UTC: {timeInfo.isoUtc}
                                    </span>
                                    {timeBadge && (
                                      <span
                                        className={`mt-0.5 inline-block w-fit border border-ink px-1.5 py-0.5 text-[10.5px] font-extrabold text-ink ${timeBadge.bg}`}
                                      >
                                        {timeBadge.text}
                                      </span>
                                    )}
                                  </div>
                                )}
                                {!label && (
                                  <span className="text-[11px] text-ink-subtle">
                                    {m.customClaim}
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
          <section className="neo-panel min-w-0 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-black tracking-wide text-ink uppercase">
                  {m.verifyTitle}
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {isSymmetric
                    ? interpolate(m.verifyHintSymmetric, { alg: inspected.alg ?? '?' })
                    : interpolate(m.verifyHintAsymmetric, { alg: inspected.alg ?? '?' })}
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
                    className={`cursor-pointer border-s-2 border-ink px-2.5 py-1.5 ${
                      secretEncoding === 'base64'
                        ? 'bg-ink text-white'
                        : 'text-ink hover:bg-mint/35'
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
                    dir="ltr"
                    type="url"
                    value={jwksUrl}
                    onChange={(e) => setJwksUrl(e.target.value)}
                    placeholder="https://issuer.example.com/.well-known/jwks.json"
                    aria-label={m.jwksUrlLabel}
                    className="neo-input h-9 flex-1 px-3 font-mono text-xs text-ink placeholder:text-ink-subtle"
                  />
                  <button
                    type="button"
                    disabled={jwksFetching || !jwksUrl.trim() || !isOnline}
                    onClick={() => void handleFetchJwks()}
                    className="neo-btn-sm min-h-9 max-w-full cursor-pointer bg-mist-panel px-3.5 py-1.5 text-center text-xs leading-snug font-extrabold text-ink hover:bg-sky/50 disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {jwksFetching
                      ? m.jwksFetching
                      : !isOnline
                        ? m.jwksOfflineBtn
                        : m.jwksFetchBtn}
                  </button>
                </div>
                <p className="m-0 font-mono text-[11px] text-ink-subtle">{m.jwksRemoteNote}</p>
              </div>
            )}

            {jwksFetchError && (
              <div
                role="alert"
                className="mt-2.5 border-2 border-ink bg-tangerine-soft px-3 py-2 text-xs font-bold text-ink"
              >
                {jwksFetchError.kind === 'offline'
                  ? m.jwksErrorOffline
                  : jwksFetchError.kind === 'invalid'
                    ? m.jwksErrorInvalid
                    : interpolate(m.jwksErrorFetchFailed, { detail: jwksFetchError.detail })}
              </div>
            )}

            {/* Key Textarea */}
            <textarea
              data-testid="jwt-verify-key-input"
              dir="ltr"
              value={verifyKey}
              onChange={(e) => onVerifyKeyChange(e.target.value)}
              rows={isSymmetric ? 2 : 5}
              spellCheck={false}
              placeholder={isSymmetric ? m.keyPlaceholderSymmetric : m.keyPlaceholderAsymmetric}
              className="neo-input mt-3 w-full p-3 font-mono text-xs leading-5 text-ink placeholder:text-ink-subtle"
            />

            {/* Collapsible Claim Assertions */}
            <div className="mt-3.5 border-t-2 border-ink/15 pt-3.5">
              <button
                type="button"
                onClick={() => setShowAssertions((v) => !v)}
                className="cursor-pointer font-mono text-xs font-extrabold text-ink underline decoration-2 underline-offset-4 hover:text-ink-muted"
              >
                {showAssertions ? m.hideAssertions : m.showAssertions}
              </button>

              {showAssertions && (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <div>
                    <label className="mb-1 block font-mono text-[11px] font-bold text-ink-subtle">
                      iss
                    </label>
                    <input
                      dir="ltr"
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
                      dir="ltr"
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
                      dir="ltr"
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
                      dir="ltr"
                      type="text"
                      value={assertions.typ ?? ''}
                      onChange={(e) => setAssertions((a) => ({ ...a, typ: e.target.value }))}
                      placeholder="JWT"
                      className="neo-input h-9 w-full px-2.5 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[11px] font-bold text-ink-subtle">
                      {m.clockToleranceLabel}
                    </label>
                    <input
                      dir="ltr"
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

                  <PixelCheckbox
                    checked={Boolean(assertions.ignoreTimeClaims)}
                    onChange={(checked) =>
                      setAssertions((a) => ({ ...a, ignoreTimeClaims: checked }))
                    }
                    className="text-xs font-bold text-ink sm:col-span-2 lg:col-span-5"
                  >
                    {m.ignoreTimeClaims}
                  </PixelCheckbox>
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
                          ? m.sigValid
                          : verifyResult.signatureStatus === 'unverified'
                            ? m.sigUnverified
                            : verifyResult.signatureStatus === 'unsecured-none'
                              ? m.sigUnsecured
                              : m.sigInvalid}
                      </p>
                      {verifyError?.localized ? (
                        <p className="mt-0.5 break-words text-xs font-bold text-ink">
                          {verifyError.localized}
                        </p>
                      ) : verifyError?.rawDetail ? (
                        <p dir="ltr" className="mt-0.5 break-words font-mono text-xs font-bold text-ink">
                          {verifyError.rawDetail}
                        </p>
                      ) : null}
                      {verifyResult.signatureStatus === 'valid' && (
                        <p className="mt-0.5 font-mono text-[11px] font-bold text-ink/80">
                          {verifyResult.derivedFromPrivate
                            ? m.derivedFromPrivate
                            : verifyResult.matchedKid
                              ? interpolate(m.verifiedWithKid, { kid: verifyResult.matchedKid })
                              : interpolate(m.verifiedLocally, { alg: inspected.alg ?? '?' })}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Claims Validation Breakdown */}
                {verifyResult.claimChecks.length > 0 && (
                  <div className="border-2 border-ink bg-mist-panel p-3.5">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-black tracking-wide text-ink uppercase">
                        {m.claimsValidationTitle}
                      </span>
                      <span
                        className={`border border-ink px-2 py-0.5 font-mono text-[10.5px] font-extrabold ${
                          verifyResult.claimsValid ? 'bg-mint text-ink' : 'bg-rose-soft text-ink'
                        }`}
                      >
                        {verifyResult.claimsValid ? m.allChecksPassed : m.assertionFailed}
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
                            {check.status === 'pass'
                              ? m.checkStatusPass
                              : check.status === 'skipped'
                                ? m.checkStatusSkipped
                                : m.checkStatusFail}
                          </span>
                          <span dir="ltr" className="font-black text-ink">
                            {check.claim}
                          </span>
                          <span className="text-ink-muted">
                            {formatClaimCheck(check, messages)}
                          </span>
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
