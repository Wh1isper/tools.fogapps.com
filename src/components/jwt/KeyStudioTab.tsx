import { useState } from 'react';
import { t } from '../../i18n/copy';
import type { Locale } from '../../i18n/locale';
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
import { StableText } from '../StableText';

interface KeyStudioTabProps {
  locale: Locale;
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
  locale,
  rows = 5,
}: {
  label: string;
  value: string;
  locale: Locale;
  rows?: number;
}) {
  return (
    <div className="flex flex-col border-2 border-ink bg-mist-panel p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-black tracking-wide text-ink uppercase">
          {label}
        </span>
        <CopyButton text={value} locale={locale} />
      </div>
      <textarea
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
  locale,
  onUseInSign,
  onUseInVerify,
}: {
  result: StudioKeyResult;
  locale: Locale;
  onUseInSign: KeyStudioTabProps['onUseInSign'];
  onUseInVerify: KeyStudioTabProps['onUseInVerify'];
}) {
  const canSign = Boolean(result.alg && isSupportedJwsAlgorithm(result.alg) && result.isPrivate);
  const signAlg = result.alg && isSupportedJwsAlgorithm(result.alg) ? result.alg : null;

  return (
    <div className="mt-4 flex flex-col gap-4">
      {/* Metadata & RFC 7638 Thumbprint Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-mint-soft p-3.5">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-extrabold">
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
              className="neo-btn-sm inline-flex h-8 cursor-pointer items-center gap-1.5 bg-mint px-3 text-xs font-extrabold text-ink"
            >
              <StableText locale={locale} en="Use in Sign" zh="用于签发" />
              <ArrowRightIcon className="h-3 w-3" />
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
              className="neo-btn-sm inline-flex h-8 cursor-pointer items-center gap-1.5 bg-sky px-3 text-xs font-extrabold text-ink"
            >
              <StableText locale={locale} en="Use in Verify" zh="用于验签" />
              <ArrowRightIcon className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* RFC 7638 Thumbprint */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-ink bg-white px-3.5 py-2.5">
        <div className="min-w-0">
          <div className="font-mono text-[10.5px] font-extrabold text-ink-subtle uppercase">
            {t(locale, 'RFC 7638 SHA-256 JWK Thumbprint (kid)', 'RFC 7638 SHA-256 JWK 指纹 (kid)')}
          </div>
          <div className="mt-0.5 font-mono text-xs font-black break-all text-ink">
            {result.thumbprint}
          </div>
        </div>
        <CopyButton text={result.thumbprint} locale={locale} />
      </div>

      {/* Material Blocks */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {result.secretBase64Url && (
          <KeyOutputBlock
            label={t(locale, 'Symmetric Secret (Base64URL)', '对称密钥 (Base64URL)')}
            value={result.secretBase64Url}
            locale={locale}
            rows={3}
          />
        )}
        {result.publicJwk && (
          <KeyOutputBlock
            label={t(locale, 'Public JWK', '公钥 JWK')}
            value={JSON.stringify(result.publicJwk, null, 2)}
            locale={locale}
            rows={6}
          />
        )}
        {result.jwks && (
          <KeyOutputBlock
            label={t(locale, 'JWKS JSON (RFC 7517)', 'JWKS JSON (RFC 7517)')}
            value={JSON.stringify(result.jwks, null, 2)}
            locale={locale}
            rows={6}
          />
        )}
        {result.privateJwk && (
          <KeyOutputBlock
            label={
              result.isSymmetric
                ? t(locale, 'Symmetric JWK (oct)', '对称密钥 JWK (oct)')
                : t(locale, 'Private JWK', '私钥 JWK')
            }
            value={JSON.stringify(result.privateJwk, null, 2)}
            locale={locale}
            rows={6}
          />
        )}
        {result.publicPem && (
          <KeyOutputBlock
            label={t(locale, 'SPKI Public PEM', 'SPKI 公钥 PEM')}
            value={result.publicPem}
            locale={locale}
            rows={6}
          />
        )}
        {result.privatePem && (
          <KeyOutputBlock
            label={t(locale, 'PKCS#8 Private PEM', 'PKCS#8 私钥 PEM')}
            value={result.privatePem}
            locale={locale}
            rows={6}
          />
        )}
      </div>
    </div>
  );
}

export function KeyStudioTab({ locale, onUseInSign, onUseInVerify }: KeyStudioTabProps) {
  const [preset, setPreset] = useState<KeyStudioPreset>('ES256');
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<StudioKeyResult | null>(null);
  const [genError, setGenError] = useState<string | null>(null);

  const [convertInput, setConvertInput] = useState('');
  const [hintAlg, setHintAlg] = useState('');
  const [converting, setConverting] = useState(false);
  const [converted, setConverted] = useState<StudioKeyResult | null>(null);
  const [convertError, setConvertError] = useState<string | null>(null);

  async function handleGenerate() {
    setGenerating(true);
    setGenError(null);
    try {
      const res = await generateStudioKey(preset);
      setGenerated(res);
    } catch (err) {
      setGenerated(null);
      setGenError(err instanceof Error ? err.message : 'Key generation failed.');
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
      setConvertError(err instanceof Error ? err.message : 'Key inspection/conversion failed.');
    } finally {
      setConverting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Section 1: Generate Key / Key Pair */}
      <section className="neo-panel bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-black tracking-wide text-ink uppercase">
              <StableText
                locale={locale}
                en="Generate Key / Key Pair (Web Crypto)"
                zh="生成密钥 / 密钥对 (Web Crypto)"
              />
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {t(
                locale,
                'Generates extractable keys locally with auto-computed RFC 7638 SHA-256 JWK Thumbprint as kid.',
                '全部在浏览器 Web Crypto 本地生成，并自动计算 RFC 7638 SHA-256 JWK 指纹作为 kid。',
              )}
            </p>
          </div>
          <span lang="en" className="font-mono text-[11px] font-bold text-ink-subtle">
            RFC 7517 · RFC 7638
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            data-testid="key-studio-preset"
            value={preset}
            onChange={(e) => setPreset(e.target.value as KeyStudioPreset)}
            className="neo-input h-10 flex-1 cursor-pointer px-3 font-mono text-xs font-extrabold text-ink sm:max-w-xs"
          >
            <optgroup label={t(locale, 'Asymmetric Signing (JWS)', '非对称签名 (JWS)')}>
              {KEY_STUDIO_PRESETS.filter((p) => p.group === 'asymmetric-sig').map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </optgroup>
            <optgroup label={t(locale, 'Asymmetric Encryption (JWE)', '非对称加密 (JWE)')}>
              {KEY_STUDIO_PRESETS.filter((p) => p.group === 'asymmetric-enc').map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </optgroup>
            <optgroup label={t(locale, 'Symmetric (oct)', '对称密钥 (oct)')}>
              {KEY_STUDIO_PRESETS.filter((p) => p.group === 'symmetric').map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </optgroup>
          </select>

          <button
            type="button"
            data-testid="key-studio-generate"
            disabled={generating}
            onClick={() => void handleGenerate()}
            className="neo-btn inline-flex h-10 cursor-pointer items-center justify-center gap-2 bg-mint px-5 text-xs font-black text-ink hover:bg-mint-hover sm:text-sm"
          >
            <KeyIcon className="h-4 w-4 shrink-0" />
            <StableText
              locale={locale}
              en={generating ? 'Generating...' : 'Generate Locally'}
              zh={generating ? '生成中...' : '本地生成密钥'}
            />
          </button>
        </div>

        {genError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 font-mono text-xs font-bold text-ink"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{genError}</span>
          </div>
        )}

        {generated && (
          <StudioResultView
            result={generated}
            locale={locale}
            onUseInSign={onUseInSign}
            onUseInVerify={onUseInVerify}
          />
        )}
      </section>

      {/* Section 2: PEM <-> JWK Converter & Inspector */}
      <section className="neo-panel bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-black tracking-wide text-ink uppercase">
              <StableText
                locale={locale}
                en="PEM <-> JWK Converter & Inspector"
                zh="PEM <-> JWK 互转与解析"
              />
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {t(
                locale,
                'Paste SPKI Public PEM, PKCS#8 Private PEM, X.509 Certificate PEM, JWK JSON, or JWKS JSON to inspect metadata, compute its RFC 7638 thumbprint, and convert formats.',
                '粘贴 SPKI 公钥 PEM、PKCS#8 私钥 PEM、X.509 证书 PEM、JWK 或 JWKS JSON，即时解析参数、计算 RFC 7638 指纹并转换格式。',
              )}
            </p>
          </div>
          {generated?.publicPem && (
            <button
              type="button"
              onClick={() => setConvertInput(generated.publicPem ?? '')}
              className="neo-btn-sm h-8 cursor-pointer bg-mist-panel px-2.5 text-xs font-bold text-ink hover:bg-mint/40"
            >
              <StableText
                locale={locale}
                en="Load generated PEM"
                zh="填入上方生成的 PEM"
              />
            </button>
          )}
        </div>

        <textarea
          data-testid="key-studio-convert-input"
          value={convertInput}
          onChange={(e) => setConvertInput(e.target.value)}
          rows={6}
          spellCheck={false}
          placeholder={t(
            locale,
            'Paste PEM (-----BEGIN PUBLIC KEY----- / PRIVATE KEY / CERTIFICATE) or JWK JSON...',
            '粘贴 PEM（PUBLIC KEY / PRIVATE KEY / CERTIFICATE）或 JWK JSON...',
          )}
          className="neo-input mt-3 w-full p-3.5 font-mono text-xs leading-5 text-ink placeholder:text-ink-subtle"
        />

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={hintAlg}
            onChange={(e) => setHintAlg(e.target.value)}
            placeholder={t(locale, 'Optional alg hint (e.g. PS256, RSA-OAEP-256)', '可选算法提示（如 PS256、RSA-OAEP-256）')}
            className="neo-input h-10 flex-1 px-3 font-mono text-xs sm:max-w-xs"
          />
          <button
            type="button"
            data-testid="key-studio-convert-submit"
            disabled={converting || !convertInput.trim()}
            onClick={() => void handleConvert()}
            className="neo-btn inline-flex h-10 cursor-pointer items-center gap-2 bg-sky px-5 text-xs font-black text-ink sm:text-sm"
          >
            <StableText
              locale={locale}
              en={converting ? 'Inspecting...' : 'Inspect & Convert'}
              zh={converting ? '解析中...' : '解析并转换'}
            />
          </button>
        </div>

        {convertError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 border-2 border-ink bg-rose-soft p-3.5 font-mono text-xs font-bold text-ink"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{convertError}</span>
          </div>
        )}

        {converted && (
          <StudioResultView
            result={converted}
            locale={locale}
            onUseInSign={onUseInSign}
            onUseInVerify={onUseInVerify}
          />
        )}
      </section>
    </div>
  );
}
