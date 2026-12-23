import { useEffect, useMemo, useState } from 'react';
import { interpolate } from '../../i18n/locale';
import type { CommonMessages } from '../../i18n/workbenches/core/types';
import type {
  Base64WorkbenchMessages,
  JwtWorkbenchMessages,
} from '../../i18n/workbenches/crypto/types';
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
import { PixelSelect } from '../PixelControls';
import { CompactTokenView } from './CompactTokenView';
import {
  captureJwtError,
  resolveJwtErrorText,
  type StructuredJwtError,
} from './error-format';

export interface JweDecryptPrefill {
  id: number;
  token: string;
  key?: string;
  secretEncoding?: SecretEncoding;
}

type JweEncryptErrorState = ({ kind: 'keyGen' | 'encrypt' } & StructuredJwtError) | null;
type JweDecryptErrorState = StructuredJwtError | null;

interface JweTabProps {
  messages: JwtWorkbenchMessages;
  base64Errors: Base64WorkbenchMessages['errors'];
  common: CommonMessages;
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

export function JweTab({
  messages,
  base64Errors,
  common,
  decryptPrefill,
  onInspectNestedJws,
}: JweTabProps) {
  const m = messages.jwe;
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
  const [encryptError, setEncryptError] = useState<JweEncryptErrorState>(null);

  // Decrypt state
  const [decryptToken, setDecryptToken] = useState<string>('');
  const [decryptKey, setDecryptKey] = useState<string>('');
  const [decryptEncoding, setDecryptEncoding] = useState<SecretEncoding>('base64');
  const [decrypting, setDecrypting] = useState(false);
  const [decryptResult, setDecryptResult] = useState<JweDecryptResult | null>(null);
  const [decryptError, setDecryptError] = useState<JweDecryptErrorState>(null);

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
      setEncryptError({ kind: 'keyGen', ...captureJwtError(err) });
    } finally {
      setGeneratingKey(false);
    }
  }

  async function handleEncrypt() {
    setEncrypting(true);
    setEncryptedToken('');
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
      setEncryptError({ kind: 'encrypt', ...captureJwtError(err) });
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
      setDecryptError(captureJwtError(err));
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
          aria-label={m.modeTablistLabel}
          className="grid w-full grid-cols-2 border-2 border-ink bg-white shadow-[3px_3px_0_#111111] sm:inline-flex sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            data-testid="jwe-mode-encrypt"
            aria-selected={subMode === 'encrypt'}
            onClick={() => setSubMode('encrypt')}
            className={`min-w-0 cursor-pointer px-2.5 py-2 text-center text-xs leading-snug font-extrabold break-words sm:px-4 sm:text-[13px] sm:whitespace-nowrap ${
              subMode === 'encrypt'
                ? 'bg-lavender text-ink'
                : 'bg-white text-ink hover:bg-mist-panel'
            }`}
          >
            {m.modeEncrypt}
          </button>
          <button
            type="button"
            role="tab"
            data-testid="jwe-mode-decrypt"
            aria-selected={subMode === 'decrypt'}
            onClick={() => setSubMode('decrypt')}
            className={`min-w-0 cursor-pointer border-s-2 border-ink px-2.5 py-2 text-center text-xs leading-snug font-extrabold break-words sm:px-4 sm:text-[13px] sm:whitespace-nowrap ${
              subMode === 'decrypt'
                ? 'bg-lavender text-ink'
                : 'bg-white text-ink hover:bg-mist-panel'
            }`}
          >
            {m.modeDecrypt}
          </button>
        </div>

        <span lang="en" dir="ltr" className="font-mono text-xs font-bold text-ink-subtle">
          RFC 7516 · RFC 7518 · RFC 8037
        </span>
      </div>

      {subMode === 'encrypt' ? (
        <>
          {/* Encrypt Config & Key */}
          <section className="neo-panel min-w-0 bg-white p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="jwe-alg-select"
                  className="mb-1 block font-mono text-[11px] font-black text-ink uppercase"
                >
                  {m.algLabel}
                </label>
                <PixelSelect
                  id="jwe-alg-select"
                  testId="jwe-alg-select"
                  value={alg}
                  onValueChange={(next) => {
                    setAlg(next);
                    setEncryptKey('');
                    setMatchingDecryptKey('');
                    setEncryptedToken('');
                    setEncryptError(null);
                    setEncryptEncoding(next.startsWith('PBES2-') ? 'utf8' : 'base64');
                  }}
                  options={JWE_KEY_ALGORITHMS.map((a) => ({ value: a, label: a }))}
                  className="h-9 w-full font-mono text-xs font-extrabold"
                />
              </div>

              <div>
                <label
                  htmlFor="jwe-enc-select"
                  className="mb-1 block font-mono text-[11px] font-black text-ink uppercase"
                >
                  {m.encLabel}
                </label>
                <PixelSelect
                  id="jwe-enc-select"
                  testId="jwe-enc-select"
                  value={enc}
                  onValueChange={(next) => {
                    setEnc(next);
                    setEncryptedToken('');
                    if (alg === 'dir') {
                      setEncryptKey('');
                      setMatchingDecryptKey('');
                    }
                  }}
                  options={JWE_ENC_ALGORITHMS.map((e) => ({ value: e, label: e }))}
                  className="h-9 w-full font-mono text-xs font-extrabold"
                />
              </div>

              {isEcdh && (
                <div>
                  <label
                    htmlFor="jwe-ecdh-curve"
                    className="mb-1 block font-mono text-[11px] font-black text-ink uppercase"
                  >
                    {m.ecdhCurveLabel}
                  </label>
                  <PixelSelect
                    id="jwe-ecdh-curve"
                    value={ecdhCurve}
                    onValueChange={setEcdhCurve}
                    options={[
                      { value: 'P-256', label: 'P-256' },
                      { value: 'X25519', label: 'X25519' },
                    ]}
                    className="h-9 w-full font-mono text-xs font-extrabold"
                  />
                </div>
              )}

              <div className="flex items-end">
                <button
                  type="button"
                  data-testid="jwe-genkey"
                  disabled={generatingKey}
                  onClick={() => void handleGenerateJweKey()}
                  className="neo-btn inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 bg-sky px-3 py-1.5 text-center text-xs leading-snug font-extrabold text-ink"
                >
                  <KeyIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {isPassphrase
                      ? m.generatePassphrase
                      : isAsymmetric
                        ? m.generateKeyPair
                        : m.generateMatchingKey}
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="font-mono text-[11px] font-bold text-ink-subtle">
                  {isPassphrase
                    ? m.keyLabelPassphrase
                    : isAsymmetric
                      ? m.keyLabelAsymmetric
                      : interpolate(m.keyLabelSymmetric, {
                          target: alg === 'dir' ? enc : alg,
                        })}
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
                      className={`cursor-pointer border-s-2 border-ink px-2 py-1 ${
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
                dir="ltr"
                value={encryptKey}
                onChange={(e) => {
                  setEncryptKey(e.target.value);
                  if (!isAsymmetric) {
                    setMatchingDecryptKey(e.target.value);
                  }
                }}
                rows={isAsymmetric ? 4 : 2}
                spellCheck={false}
                placeholder={m.keyPlaceholderEncrypt}
                className="neo-input w-full p-3 font-mono text-xs leading-5 text-ink placeholder:text-ink-subtle"
              />
            </div>

            {isAsymmetric && matchingDecryptKey && (
              <div className="mt-3 border-2 border-ink bg-mist-panel p-3.5">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-black text-ink uppercase">
                    {m.matchingPrivateKey}
                  </span>
                  <CopyButton text={matchingDecryptKey} messages={common} />
                </div>
                <textarea
                  dir="ltr"
                  readOnly
                  rows={3}
                  value={matchingDecryptKey}
                  className="neo-input w-full p-2.5 font-mono text-[11px] leading-5 text-ink"
                />
              </div>
            )}
          </section>

          {/* Plaintext & Optional Header */}
          <section className="neo-panel min-w-0 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-black tracking-wide text-ink uppercase">
                {m.plaintextLabel}
              </span>
              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                <input
                  dir="ltr"
                  type="text"
                  value={kidHeader}
                  onChange={(e) => setKidHeader(e.target.value)}
                  placeholder={m.kidPlaceholder}
                  aria-label="kid"
                  className="neo-input h-8 w-full min-w-0 px-2.5 font-mono text-xs sm:w-36"
                />
                <input
                  dir="ltr"
                  type="text"
                  value={ctyHeader}
                  onChange={(e) => setCtyHeader(e.target.value)}
                  placeholder={m.ctyPlaceholder}
                  aria-label="cty"
                  className="neo-input h-8 w-full min-w-0 px-2.5 font-mono text-xs sm:w-32"
                />
              </div>
            </div>

            <textarea
              data-testid="jwe-plaintext-input"
              dir="ltr"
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
                className="neo-btn inline-flex min-h-11 max-w-full cursor-pointer items-center justify-center gap-2 bg-lavender px-6 py-2 text-center text-sm leading-snug font-black text-ink"
              >
                {encrypting ? m.encrypting : m.encryptButton}
              </button>

              {encryptedToken && (
                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton text={encryptedToken} messages={common} size="md" />
                  <button
                    type="button"
                    data-testid="jwe-handoff-decrypt"
                    onClick={handleOpenInDecrypt}
                    className="neo-btn inline-flex min-h-10 max-w-full cursor-pointer items-center justify-center gap-2 bg-mint px-4 py-1.5 text-center text-xs leading-snug font-extrabold text-ink sm:text-sm"
                  >
                    <span>{m.openInDecrypt}</span>
                    <ArrowRightIcon className="h-4 w-4 shrink-0" />
                  </button>
                </div>
              )}
            </div>

            {encryptError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 text-xs font-bold text-ink"
              >
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="min-w-0 break-words">
                  {(() => {
                    const resolved = resolveJwtErrorText(
                      encryptError,
                      messages.errors,
                      base64Errors,
                    );
                    const prefix = encryptError.kind === 'keyGen' ? m.keyGenError : m.encryptError;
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
                  })()}
                </span>
              </div>
            )}

            {encryptedToken && (
              <div className="mt-4">
                <CompactTokenView token={encryptedToken} messages={messages.compact} />
              </div>
            )}
          </section>
        </>
      ) : (
        /* Decrypt Mode */
        <>
          <section className="neo-panel min-w-0 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black tracking-wide text-ink uppercase">
                {m.decryptTokenLabel}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <CopyButton text={decryptToken} messages={common} />
                <button
                  type="button"
                  onClick={() => {
                    setDecryptToken('');
                    setDecryptResult(null);
                    setDecryptError(null);
                  }}
                  className="neo-btn-sm min-h-8 cursor-pointer bg-white px-2.5 py-1 text-xs font-bold text-ink hover:bg-rose-soft"
                >
                  {common.clear}
                </button>
              </div>
            </div>

            <textarea
              data-testid="jwe-decrypt-token-input"
              dir="ltr"
              value={decryptToken}
              onChange={(e) => {
                setDecryptToken(e.target.value);
                setDecryptResult(null);
                setDecryptError(null);
              }}
              rows={4}
              spellCheck={false}
              placeholder={m.decryptTokenPlaceholder}
              className="neo-input mt-3 w-full p-3.5 font-mono text-xs leading-6 break-all text-ink placeholder:text-ink-subtle"
            />

            {decryptToken.trim() && (
              <div className="mt-3">
                <CompactTokenView token={decryptToken} messages={messages.compact} />
              </div>
            )}

            {inspectedJwe.kind === 'jwe' && (
              <div className="mt-4 border-2 border-ink bg-tangerine-soft p-3.5 sm:p-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-black text-ink uppercase">
                    {m.protectedHeader}
                  </span>
                  <CopyButton
                    text={JSON.stringify(inspectedJwe.header, null, 2)}
                    messages={common}
                  />
                </div>
                <pre
                  dir="ltr"
                  className="overflow-x-auto border border-ink/20 bg-white p-3 font-mono text-xs leading-5 text-ink"
                >
                  {JSON.stringify(inspectedJwe.header, null, 2)}
                </pre>
              </div>
            )}
          </section>

          <section className="neo-panel min-w-0 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-black tracking-wide text-ink uppercase">
                {m.decryptKeyLabel}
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
                    className={`cursor-pointer border-s-2 border-ink px-2 py-1 ${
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
              dir="ltr"
              value={decryptKey}
              onChange={(e) => setDecryptKey(e.target.value)}
              rows={4}
              spellCheck={false}
              placeholder={m.decryptKeyPlaceholder}
              className="neo-input mt-2.5 w-full p-3 font-mono text-xs leading-5 text-ink placeholder:text-ink-subtle"
            />

            <div className="mt-4">
              <button
                type="button"
                data-testid="jwe-decrypt-submit"
                disabled={decrypting || !decryptToken.trim() || !decryptKey.trim()}
                onClick={() => void handleDecrypt()}
                className="neo-btn inline-flex min-h-11 max-w-full cursor-pointer items-center justify-center gap-2 bg-mint px-6 py-2 text-center text-sm leading-snug font-black text-ink hover:bg-mint-hover"
              >
                {decrypting ? m.decrypting : m.decryptButton}
              </button>
            </div>

            {decryptError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 text-xs font-bold text-ink"
              >
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="min-w-0 break-words">
                  {(() => {
                    const resolved = resolveJwtErrorText(
                      decryptError,
                      messages.errors,
                      base64Errors,
                    );
                    if (resolved.localized) {
                      return `${m.decryptError} ${resolved.localized}`;
                    }
                    return (
                      <>
                        {m.decryptError}
                        {resolved.rawDetail && (
                          <span dir="ltr" className="ms-1.5 font-mono">
                            {resolved.rawDetail}
                          </span>
                        )}
                      </>
                    );
                  })()}
                </span>
              </div>
            )}

            {decryptResult && (
              <div data-testid="jwe-decrypt-output" className="mt-4 flex flex-col gap-3">
                {decryptResult.isNestedJws && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-sky-soft p-4 shadow-[3px_3px_0_#111111]">
                    <div>
                      <p className="text-sm font-black text-ink">{m.nestedJwtTitle}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">{m.nestedJwtBody}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectNestedJws(decryptResult.plaintext.trim())}
                      className="neo-btn inline-flex min-h-10 max-w-full cursor-pointer items-center justify-center gap-2 bg-sky px-4 py-1.5 text-center text-xs leading-snug font-extrabold text-ink"
                    >
                      <span>{m.inspectNestedJws}</span>
                      <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  </div>
                )}

                <div className="border-2 border-ink bg-mint-soft p-3.5 sm:p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-black text-ink uppercase">
                      {m.decryptedPlaintext}
                    </span>
                    <CopyButton
                      text={decryptResult.formattedJson ?? decryptResult.plaintext}
                      messages={common}
                    />
                  </div>
                  <pre
                    dir="ltr"
                    className="overflow-x-auto border-2 border-ink/20 bg-white p-3.5 font-mono text-xs leading-6 whitespace-pre-wrap break-all text-ink"
                  >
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
