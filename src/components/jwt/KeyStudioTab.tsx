import { useState } from 'react';
import type { CommonMessages } from '../../i18n/workbenches/core/types';
import type {
  Base64WorkbenchMessages,
  JwtWorkbenchMessages,
} from '../../i18n/workbenches/crypto/types';
import {
  KEY_STUDIO_PRESETS,
  generateStudioKey,
  inspectAndConvertKey,
  isSupportedJwsAlgorithm,
  type JwsAlgorithm,
  type KeyStudioPreset,
  type SecretEncoding,
  type StudioKeyResult,
} from '../../lib/jwt';
import { CopyButton } from '../CopyButton';
import { AlertIcon, ArrowRightIcon, KeyIcon } from '../Icons';
import { PixelSelect } from '../PixelControls';
import {
  captureJwtError,
  resolveJwtErrorText,
  type StructuredJwtError,
} from './error-format';

interface KeyStudioTabProps {
  messages: JwtWorkbenchMessages;
  base64Errors: Base64WorkbenchMessages['errors'];
  common: CommonMessages;
  onUseInSign: (params: {
    alg: JwsAlgorithm;
    signingKey: string;
    verificationKey: string;
    secretEncoding: SecretEncoding;
    publicPem?: string;
    publicJwkJson?: string;
    kid?: string;
  }) => void;
  onUseInVerify: (verifyKey: string, secretEncoding: SecretEncoding) => void;
}

function KeyOutputBlock({
  label,
  value,
  common,
  rows = 5,
}: {
  label: string;
  value: string;
  common: CommonMessages;
  rows?: number;
}) {
  return (
    <div className="flex min-w-0 flex-col border-2 border-ink bg-mist-panel p-3.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-black tracking-wide text-ink uppercase">
          {label}
        </span>
        <CopyButton text={value} messages={common} />
      </div>
      <textarea
        dir="ltr"
        readOnly
        rows={rows}
        value={value}
        className="neo-input w-full p-2.5 font-mono text-[11.5px] leading-5 text-ink"
      />
    </div>
  );
}

function StudioResultView({
  result,
  messages,
  common,
  onUseInSign,
  onUseInVerify,
}: {
  result: StudioKeyResult;
  messages: JwtWorkbenchMessages['keys'];
  common: CommonMessages;
  onUseInSign: KeyStudioTabProps['onUseInSign'];
  onUseInVerify: KeyStudioTabProps['onUseInVerify'];
}) {
  const canSign = Boolean(result.alg && isSupportedJwsAlgorithm(result.alg) && result.isPrivate);
  const signAlg = result.alg && isSupportedJwsAlgorithm(result.alg) ? result.alg : null;

  return (
    <div className="mt-4 flex flex-col gap-4">
      {/* Metadata & RFC 7638 Thumbprint Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-mint-soft p-3.5">
        <div dir="ltr" className="flex flex-wrap items-center gap-2 font-mono text-xs font-extrabold">
          <span className="border-[1.5px] border-ink bg-white px-2 py-0.5 text-ink">
            kty: {result.kty}
          </span>
          {result.crv && (
            <span className="border-[1.5px] border-ink bg-white px-2 py-0.5 text-ink">
              crv: {result.crv}
            </span>
          )}
          {result.keySizeBits && (
            <span className="border-[1.5px] border-ink bg-white px-2 py-0.5 text-ink">
              {result.keySizeBits} bits
            </span>
          )}
          {result.alg && (
            <span className="border-[1.5px] border-ink bg-sky px-2 py-0.5 text-ink">
              alg: {result.alg}
            </span>
          )}
          {result.use && (
            <span className="border-[1.5px] border-ink bg-tangerine px-2 py-0.5 text-ink">
              use: {result.use}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canSign && signAlg && (
            <button
              type="button"
              onClick={() => {
                if (result.isSymmetric && result.secretBase64Url) {
                  onUseInSign({
                    alg: signAlg,
                    signingKey: result.secretBase64Url,
                    verificationKey: result.secretBase64Url,
                    secretEncoding: 'base64',
                  });
                } else if (result.privatePem) {
                  onUseInSign({
                    alg: signAlg,
                    signingKey: result.privatePem,
                    verificationKey: result.publicPem ?? JSON.stringify(result.publicJwk, null, 2),
                    secretEncoding: 'utf8',
                    publicPem: result.publicPem,
                    publicJwkJson: result.publicJwk
                      ? JSON.stringify(result.publicJwk, null, 2)
                      : undefined,
                    kid: result.thumbprint,
                  });
                }
              }}
              className="neo-btn-sm inline-flex min-h-8 max-w-full cursor-pointer items-center justify-center gap-1.5 bg-mint px-3 py-1 text-center text-xs leading-snug font-extrabold text-ink"
            >
              <span>{messages.useInSign}</span>
              <ArrowRightIcon className="h-3 w-3 shrink-0" />
            </button>
          )}

          {(result.publicPem || result.publicJwk || result.secretBase64Url) && (
            <button
              type="button"
              onClick={() => {
                if (result.isSymmetric && result.secretBase64Url) {
                  onUseInVerify(result.secretBase64Url, 'base64');
                } else {
                  onUseInVerify(
                    result.publicPem ?? JSON.stringify(result.publicJwk, null, 2),
                    'utf8',
                  );
                }
              }}
              className="neo-btn-sm inline-flex min-h-8 max-w-full cursor-pointer items-center justify-center gap-1.5 bg-sky px-3 py-1 text-center text-xs leading-snug font-extrabold text-ink"
            >
              <span>{messages.useInVerify}</span>
              <ArrowRightIcon className="h-3 w-3 shrink-0" />
            </button>
          )}
        </div>
      </div>

      {/* RFC 7638 Thumbprint */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-ink bg-white px-3.5 py-2.5">
        <div className="min-w-0">
          <div className="font-mono text-[10.5px] font-extrabold text-ink-subtle uppercase">
            {messages.thumbprintLabel}
          </div>
          <div dir="ltr" className="mt-0.5 font-mono text-xs font-black break-all text-ink">
            {result.thumbprint}
          </div>
        </div>
        <CopyButton text={result.thumbprint} messages={common} />
      </div>

      {/* Material Blocks */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {result.secretBase64Url && (
          <KeyOutputBlock
            label={messages.secretBase64Url}
            value={result.secretBase64Url}
            common={common}
            rows={3}
          />
        )}
        {result.publicJwk && (
          <KeyOutputBlock
            label={messages.publicJwk}
            value={JSON.stringify(result.publicJwk, null, 2)}
            common={common}
            rows={6}
          />
        )}
        {result.jwks && (
          <KeyOutputBlock
            label={messages.jwksJson}
            value={JSON.stringify(result.jwks, null, 2)}
            common={common}
            rows={6}
          />
        )}
        {result.privateJwk && (
          <KeyOutputBlock
            label={result.isSymmetric ? messages.symmetricJwk : messages.privateJwk}
            value={JSON.stringify(result.privateJwk, null, 2)}
            common={common}
            rows={6}
          />
        )}
        {result.publicPem && (
          <KeyOutputBlock
            label={messages.publicPem}
            value={result.publicPem}
            common={common}
            rows={6}
          />
        )}
        {result.privatePem && (
          <KeyOutputBlock
            label={messages.privatePem}
            value={result.privatePem}
            common={common}
            rows={6}
          />
        )}
      </div>
    </div>
  );
}

export function KeyStudioTab({
  messages,
  base64Errors,
  common,
  onUseInSign,
  onUseInVerify,
}: KeyStudioTabProps) {
  const m = messages.keys;
  const [preset, setPreset] = useState<KeyStudioPreset>('ES256');
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<StudioKeyResult | null>(null);
  const [genError, setGenError] = useState<StructuredJwtError | null>(null);

  const [convertInput, setConvertInput] = useState('');
  const [hintAlg, setHintAlg] = useState('');
  const [converting, setConverting] = useState(false);
  const [converted, setConverted] = useState<StudioKeyResult | null>(null);
  const [convertError, setConvertError] = useState<StructuredJwtError | null>(null);

  async function handleGenerate() {
    setGenerating(true);
    setGenError(null);
    try {
      const res = await generateStudioKey(preset);
      setGenerated(res);
    } catch (err) {
      setGenerated(null);
      setGenError(captureJwtError(err));
    } finally {
      setGenerating(false);
    }
  }

  async function handleConvert() {
    setConverting(true);
    setConvertError(null);
    try {
      const res = await inspectAndConvertKey(convertInput, hintAlg || undefined);
      setConverted(res);
    } catch (err) {
      setConverted(null);
      setConvertError(captureJwtError(err));
    } finally {
      setConverting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Section 1: Generate Key / Key Pair */}
      <section className="neo-panel min-w-0 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-black tracking-wide text-ink uppercase">
              {m.generateTitle}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">{m.generateSubtitle}</p>
          </div>
          <span lang="en" dir="ltr" className="font-mono text-[11px] font-bold text-ink-subtle">
            RFC 7517 · RFC 7638
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <PixelSelect
            testId="key-studio-preset"
            ariaLabel={m.presetAriaLabel}
            value={preset}
            onValueChange={setPreset}
            groups={[
              {
                label: m.groupAsymmetricSig,
                options: KEY_STUDIO_PRESETS.filter((p) => p.group === 'asymmetric-sig').map(
                  (p) => ({ value: p.id, label: p.label }),
                ),
              },
              {
                label: m.groupAsymmetricEnc,
                options: KEY_STUDIO_PRESETS.filter((p) => p.group === 'asymmetric-enc').map(
                  (p) => ({ value: p.id, label: p.label }),
                ),
              },
              {
                label: m.groupSymmetric,
                options: KEY_STUDIO_PRESETS.filter((p) => p.group === 'symmetric').map((p) => ({
                  value: p.id,
                  label: p.label,
                })),
              },
            ]}
            className="h-10 flex-1 font-mono text-xs font-extrabold sm:max-w-xs"
          />

          <button
            type="button"
            data-testid="key-studio-generate"
            disabled={generating}
            onClick={() => void handleGenerate()}
            className="neo-btn inline-flex min-h-10 max-w-full cursor-pointer items-center justify-center gap-2 bg-mint px-5 py-1.5 text-center text-xs leading-snug font-black text-ink hover:bg-mint-hover sm:text-sm"
          >
            <KeyIcon className="h-4 w-4 shrink-0" />
            <span>{generating ? m.generating : m.generateButton}</span>
          </button>
        </div>

        {genError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 text-xs font-bold text-ink"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="min-w-0 break-words">
              {(() => {
                const resolved = resolveJwtErrorText(genError, messages.errors, base64Errors);
                if (resolved.localized) {
                  return `${m.generateError} ${resolved.localized}`;
                }
                return (
                  <>
                    {m.generateError}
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

        {generated && (
          <StudioResultView
            result={generated}
            messages={m}
            common={common}
            onUseInSign={onUseInSign}
            onUseInVerify={onUseInVerify}
          />
        )}
      </section>

      {/* Section 2: PEM <-> JWK Converter & Inspector */}
      <section className="neo-panel min-w-0 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-black tracking-wide text-ink uppercase">
              {m.convertTitle}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">{m.convertSubtitle}</p>
          </div>
          {generated?.publicPem && (
            <button
              type="button"
              onClick={() => setConvertInput(generated.publicPem ?? '')}
              className="neo-btn-sm min-h-8 max-w-full cursor-pointer bg-mist-panel px-2.5 py-1 text-center text-xs leading-snug font-bold text-ink hover:bg-mint/40"
            >
              {m.loadGeneratedPem}
            </button>
          )}
        </div>

        <textarea
          data-testid="key-studio-convert-input"
          dir="ltr"
          value={convertInput}
          onChange={(e) => setConvertInput(e.target.value)}
          rows={6}
          spellCheck={false}
          placeholder={m.convertPlaceholder}
          className="neo-input mt-3 w-full p-3.5 font-mono text-xs leading-5 text-ink placeholder:text-ink-subtle"
        />

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            dir="ltr"
            type="text"
            value={hintAlg}
            onChange={(e) => setHintAlg(e.target.value)}
            placeholder={m.algHintPlaceholder}
            className="neo-input h-10 w-full min-w-0 flex-1 px-3 font-mono text-xs sm:max-w-xs"
          />
          <button
            type="button"
            data-testid="key-studio-convert-submit"
            disabled={converting || !convertInput.trim()}
            onClick={() => void handleConvert()}
            className="neo-btn inline-flex min-h-10 max-w-full cursor-pointer items-center justify-center gap-2 bg-sky px-5 py-1.5 text-center text-xs leading-snug font-black text-ink sm:text-sm"
          >
            {converting ? m.inspecting : m.inspectButton}
          </button>
        </div>

        {convertError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 text-xs font-bold text-ink"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="min-w-0 break-words">
              {(() => {
                const resolved = resolveJwtErrorText(convertError, messages.errors, base64Errors);
                if (resolved.localized) {
                  return `${m.convertError} ${resolved.localized}`;
                }
                return (
                  <>
                    {m.convertError}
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

        {converted && (
          <StudioResultView
            result={converted}
            messages={m}
            common={common}
            onUseInSign={onUseInSign}
            onUseInVerify={onUseInVerify}
          />
        )}
      </section>
    </div>
  );
}
