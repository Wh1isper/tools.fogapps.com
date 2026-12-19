import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { t } from '../i18n/copy';
import type { Locale } from '../i18n/locale';
import {
  bytesToDataUrl,
  bytesToHex,
  decodeBase64ToBytes,
  decodeBase64ToUtf8,
  encodeBase64Bytes,
  encodeUtf8ToBase64,
  formatByteSize,
  hexToBytes,
  parseDataUrlOrBase64,
  type Base64LineWrap,
  type Base64Variant,
} from '../lib/base64';
import { CopyButton } from './CopyButton';
import {
  AlertIcon,
  DownloadIcon,
  PixelBase64Icon,
  SwapIcon,
  UploadIcon,
} from './Icons';
import { StableText } from './StableText';

interface Base64ToolProps {
  locale: Locale;
}

type WorkbenchMode = 'text' | 'file';
type DataFormat = 'utf8' | 'hex';
type EditDirection = 'encode' | 'decode';

const SAMPLE_UTF8 = 'Hello from tools.fogapps.com! 你好世界 — RFC 4648 Base64 & Base64URL.';
const SAMPLE_HEX = '89 50 4e 47 0d 0a 1a 0a de ad be ef';
// Tiny 1x1 Mint pixel PNG for testing File/Data URL decoding
const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAF0lEQVR4nGP8z8DwnwEPYMQrxkANAAAl4wIFM4cJ9wAAAABJRU5ErkJggg==';

export function Base64Tool({ locale }: Base64ToolProps) {
  const [mode, setMode] = useState<WorkbenchMode>('text');

  // Mode A state
  const [variant, setVariant] = useState<Base64Variant>('standard');
  const [padding, setPadding] = useState<boolean>(true);
  const [strictDecode, setStrictDecode] = useState<boolean>(false);
  const [lineWrap, setLineWrap] = useState<Base64LineWrap>('none');
  const [dataFormat, setDataFormat] = useState<DataFormat>('utf8');
  const [direction, setDirection] = useState<EditDirection>('encode');

  const [plainInput, setPlainInput] = useState<string>(SAMPLE_UTF8);
  const [base64Input, setBase64Input] = useState<string>(() =>
    encodeUtf8ToBase64(SAMPLE_UTF8, { variant: 'standard', padding: true, lineWrap: 'none' }),
  );

  // Mode B — Encode file state
  const [dragging, setDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<{
    name: string;
    mime: string;
    size: number;
    base64: string;
    dataUrl: string;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Mode B — Decode Data URL / Base64 to file state
  const [decodeFileText, setDecodeFileText] = useState<string>('');
  const [customFilename, setCustomFilename] = useState<string>('');

  // Derived Mode A conversion (single source of truth based on direction + options)
  const conversion = useMemo(() => {
    if (direction === 'encode') {
      if (!plainInput) {
        return { plain: '', encoded: '', bytesCount: 0, error: null as string | null };
      }
      try {
        const bytes =
          dataFormat === 'hex'
            ? hexToBytes(plainInput)
            : new TextEncoder().encode(plainInput);
        const encoded = encodeBase64Bytes(bytes, { variant, padding, lineWrap });
        return { plain: plainInput, encoded, bytesCount: bytes.length, error: null };
      } catch (err) {
        return {
          plain: plainInput,
          encoded: '',
          bytesCount: 0,
          error: err instanceof Error ? err.message : 'Encoding failed.',
        };
      }
    } else {
      if (!base64Input.trim()) {
        return { plain: '', encoded: base64Input, bytesCount: 0, error: null as string | null };
      }
      try {
        const bytes = decodeBase64ToBytes(base64Input, {
          variant,
          strict: strictDecode,
          requirePadding: strictDecode && padding,
        });
        const plain =
          dataFormat === 'hex'
            ? bytesToHex(bytes, true)
            : decodeBase64ToUtf8(base64Input, {
                variant,
                strict: strictDecode,
                requirePadding: strictDecode && padding,
              });
        return { plain, encoded: base64Input, bytesCount: bytes.length, error: null };
      } catch (err) {
        return {
          plain: '',
          encoded: base64Input,
          bytesCount: 0,
          error: err instanceof Error ? err.message : 'Decoding failed.',
        };
      }
    }
  }, [direction, plainInput, base64Input, dataFormat, variant, padding, lineWrap, strictDecode]);

  // Derived Mode B decoded file state
  const decodedFileResult = useMemo(() => {
    if (!decodeFileText.trim()) {
      return { payload: null, error: null as string | null };
    }
    try {
      const payload = parseDataUrlOrBase64(decodeFileText);
      return { payload, error: null };
    } catch (err) {
      return {
        payload: null,
        error: err instanceof Error ? err.message : 'Failed to decode Base64 or Data URL.',
      };
    }
  }, [decodeFileText]);

  const decodedPreviewUrl = useMemo(() => {
    if (!decodedFileResult.payload || !decodedFileResult.payload.mime.startsWith('image/')) {
      return null;
    }
    const copyBytes = new Uint8Array(decodedFileResult.payload.bytes);
    const blob = new Blob([copyBytes], { type: decodedFileResult.payload.mime });
    return URL.createObjectURL(blob);
  }, [decodedFileResult.payload]);

  useEffect(() => {
    return () => {
      if (decodedPreviewUrl) {
        URL.revokeObjectURL(decodedPreviewUrl);
      }
    };
  }, [decodedPreviewUrl]);

  function handlePlainChange(value: string) {
    setDirection('encode');
    setPlainInput(value);
  }

  function handleBase64Change(value: string) {
    setDirection('decode');
    setBase64Input(value);
  }

  function handleSwap() {
    if (direction === 'encode') {
      setBase64Input(conversion.encoded);
      setDirection('decode');
    } else {
      setPlainInput(conversion.plain);
      setDirection('encode');
    }
  }

  function handleVariantChange(next: Base64Variant) {
    setVariant(next);
    // Keep sensible default padding when switching variant
    setPadding(next === 'standard');
  }

  function handleDataFormatChange(next: DataFormat) {
    if (next === dataFormat) return;
    if (direction === 'encode' && plainInput) {
      try {
        if (next === 'hex') {
          const bytes = new TextEncoder().encode(plainInput);
          setPlainInput(bytesToHex(bytes, true));
        } else {
          const bytes = hexToBytes(plainInput);
          setPlainInput(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
        }
      } catch {
        // Keep current text so user can edit
      }
    }
    setDataFormat(next);
  }

  function handleLoadSample() {
    setDirection('encode');
    setPlainInput(dataFormat === 'hex' ? SAMPLE_HEX : SAMPLE_UTF8);
  }

  function handleClearModeA() {
    setPlainInput('');
    setBase64Input('');
    setDirection('encode');
  }

  async function processFile(file: File) {
    setUploadError(null);
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const mime = file.type || 'application/octet-stream';
      const base64 = encodeBase64Bytes(bytes, {
        variant: 'standard',
        padding: true,
        lineWrap: 'none',
      });
      const dataUrl = bytesToDataUrl(bytes, mime);
      setUploadedFile({
        name: file.name,
        mime,
        size: bytes.length,
        base64,
        dataUrl,
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to read file.');
    }
  }

  function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  }

  function handleDownloadDecoded() {
    const payload = decodedFileResult.payload;
    if (!payload) return;
    const defaultName = `decoded.${payload.extension}`;
    const filename = customFilename.trim() || defaultName;
    const copyBytes = new Uint8Array(payload.bytes);
    const blob = new Blob([copyBytes], { type: payload.mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const displayedPlain = direction === 'encode' ? plainInput : conversion.plain;
  const displayedBase64 = direction === 'decode' ? base64Input : conversion.encoded;
  const base64NonWsLen = displayedBase64.replace(/\s+/g, '').length;
  const defaultDecodedFilename = decodedFileResult.payload
    ? `decoded.${decodedFileResult.payload.extension}`
    : 'decoded.bin';

  return (
    <div className="flex flex-col gap-5">
      {/* Tool Header Bar */}
      <section className="neo-panel bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-mint shadow-[3px_3px_0_#111111]">
              <PixelBase64Icon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-black tracking-[-0.025em] text-ink sm:text-2xl">
                  <StableText
                    locale={locale}
                    en="Base64 Workbench"
                    zh="Base64 编解码工作台"
                  />
                </h1>
                <span
                  lang="en"
                  className="border-2 border-ink bg-mint-soft px-2 py-0.5 font-mono text-[11px] font-extrabold text-ink"
                >
                  RFC 4648
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
                <StableText
                  locale={locale}
                  en="Live bidirectional UTF-8, Hex, File, and Data URL conversion running 100% locally."
                  zh="实时双向 UTF-8 文本、十六进制字节、文件与 Data URL 编解码，全程本地完成。"
                />
              </p>
            </div>
          </div>

          {/* Mode Switch */}
          <div
            role="tablist"
            aria-label={t(locale, 'Base64 mode', 'Base64 模式')}
            className="inline-flex self-start border-2 border-ink bg-white shadow-[3px_3px_0_#111111] md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'text'}
              onClick={() => setMode('text')}
              className={`cursor-pointer px-4 py-2 text-xs font-extrabold transition-colors sm:text-[13px] ${
                mode === 'text' ? 'bg-mint text-ink' : 'bg-white text-ink hover:bg-mist-panel'
              }`}
            >
              <StableText
                locale={locale}
                className="inline-grid place-items-center whitespace-nowrap"
                en="Text & Hex"
                zh="文本与十六进制"
              />
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'file'}
              onClick={() => setMode('file')}
              className={`cursor-pointer border-l-2 border-ink px-4 py-2 text-xs font-extrabold transition-colors sm:text-[13px] ${
                mode === 'file' ? 'bg-mint text-ink' : 'bg-white text-ink hover:bg-mist-panel'
              }`}
            >
              <StableText
                locale={locale}
                className="inline-grid place-items-center whitespace-nowrap"
                en="File & Data URL"
                zh="文件与 Data URL"
              />
            </button>
          </div>
        </div>
      </section>

      {mode === 'text' ? (
        <>
          {/* Controls Strip */}
          <section className="neo-panel bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              {/* Variant */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-extrabold tracking-wide text-ink-subtle uppercase">
                  <StableText locale={locale} en="Variant" zh="编码变体" />
                </span>
                <div className="inline-flex border-2 border-ink bg-white text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleVariantChange('standard')}
                    className={`cursor-pointer px-2.5 py-1.5 transition-colors ${
                      variant === 'standard' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    <StableText
                      locale={locale}
                      className="inline-grid place-items-center whitespace-nowrap"
                      en="Standard (+ / =)"
                      zh="标准 (+ / =)"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVariantChange('url')}
                    className={`cursor-pointer border-l-2 border-ink px-2.5 py-1.5 transition-colors ${
                      variant === 'url' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    <StableText
                      locale={locale}
                      className="inline-grid place-items-center whitespace-nowrap"
                      en="URL-Safe (- _)"
                      zh="URL 安全 (- _)"
                    />
                  </button>
                </div>
              </div>

              {/* Padding */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-extrabold tracking-wide text-ink-subtle uppercase">
                  <StableText locale={locale} en="Padding" zh="填充" />
                </span>
                <div className="inline-flex border-2 border-ink bg-white text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setPadding(true)}
                    className={`cursor-pointer px-2.5 py-1.5 transition-colors ${
                      padding ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    <StableText
                      locale={locale}
                      className="inline-grid place-items-center whitespace-nowrap"
                      en="With ="
                      zh="保留 ="
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPadding(false)}
                    className={`cursor-pointer border-l-2 border-ink px-2.5 py-1.5 transition-colors ${
                      !padding ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    <StableText
                      locale={locale}
                      className="inline-grid place-items-center whitespace-nowrap"
                      en="No ="
                      zh="省略 ="
                    />
                  </button>
                </div>
              </div>

              {/* Line wrap */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-extrabold tracking-wide text-ink-subtle uppercase">
                  <StableText locale={locale} en="Wrap" zh="换行" />
                </span>
                <div className="inline-flex border-2 border-ink bg-white font-mono text-xs font-bold">
                  {(['none', 64, 76] as const).map((opt, idx) => (
                    <button
                      key={String(opt)}
                      type="button"
                      onClick={() => setLineWrap(opt)}
                      className={`cursor-pointer px-2.5 py-1.5 transition-colors ${
                        idx > 0 ? 'border-l-2 border-ink' : ''
                      } ${lineWrap === opt ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'}`}
                    >
                      {opt === 'none'
                        ? t(locale, 'None', '不换行')
                        : opt === 64
                          ? '64 (PEM)'
                          : '76 (MIME)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Data Format */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-extrabold tracking-wide text-ink-subtle uppercase">
                  <StableText locale={locale} en="Format" zh="输入格式" />
                </span>
                <div className="inline-flex border-2 border-ink bg-white text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleDataFormatChange('utf8')}
                    className={`cursor-pointer px-2.5 py-1.5 transition-colors ${
                      dataFormat === 'utf8' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    <StableText
                      locale={locale}
                      className="inline-grid place-items-center whitespace-nowrap"
                      en="UTF-8 Text"
                      zh="UTF-8 文本"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDataFormatChange('hex')}
                    className={`cursor-pointer border-l-2 border-ink px-2.5 py-1.5 transition-colors ${
                      dataFormat === 'hex' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    <StableText
                      locale={locale}
                      className="inline-grid place-items-center whitespace-nowrap"
                      en="Hex Bytes"
                      zh="十六进制"
                    />
                  </button>
                </div>
              </div>

              {/* Strict decode toggle */}
              <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-ink select-none">
                <input
                  type="checkbox"
                  checked={strictDecode}
                  onChange={(e) => setStrictDecode(e.target.checked)}
                  className="h-4 w-4 accent-ink"
                />
                <span>
                  <StableText locale={locale} en="Strict RFC decode" zh="严格 RFC 校验" />
                </span>
              </label>
            </div>
          </section>

          {/* Inline Error Banner */}
          {conversion.error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 border-2 border-ink bg-rose-soft px-4 py-3 text-xs font-bold text-ink shadow-[3px_3px_0_#111111] sm:text-sm"
            >
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="font-mono">{conversion.error}</span>
            </div>
          )}

          {/* Side-by-side Split Workbench */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Left Pane: Input / Plain */}
            <div className="neo-panel flex flex-col bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-mist-panel px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black tracking-wide text-ink uppercase">
                    {dataFormat === 'hex'
                      ? t(locale, 'Hex Bytes', '十六进制字节')
                      : t(locale, 'UTF-8 Text', 'UTF-8 文本')}
                  </span>
                  <span
                    className={`border-[1.5px] border-ink px-1.5 py-0.5 font-mono text-[10.5px] font-bold ${
                      direction === 'encode' ? 'bg-mint text-ink' : 'bg-white text-ink-muted'
                    }`}
                  >
                    {direction === 'encode'
                      ? t(locale, 'Source -> Encode', '输入 -> 编码')
                      : t(locale, 'Decoded Output', '解码结果')}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="neo-btn-sm h-8 cursor-pointer bg-white px-2.5 text-xs font-bold text-ink hover:bg-mint/35"
                  >
                    <StableText locale={locale} en="Sample" zh="示例" />
                  </button>
                  <button
                    type="button"
                    onClick={handleSwap}
                    title={t(locale, 'Switch active direction', '切换转换方向')}
                    className="neo-btn-sm inline-flex h-8 cursor-pointer items-center gap-1 bg-white px-2.5 text-xs font-bold text-ink hover:bg-sky/40"
                  >
                    <SwapIcon className="h-3.5 w-3.5" />
                    <StableText locale={locale} en="Swap" zh="互换" />
                  </button>
                  <CopyButton text={displayedPlain} locale={locale} />
                  <button
                    type="button"
                    onClick={handleClearModeA}
                    className="neo-btn-sm h-8 cursor-pointer bg-white px-2.5 text-xs font-bold text-ink hover:bg-rose-soft"
                  >
                    <StableText locale={locale} en="Clear" zh="清空" />
                  </button>
                </div>
              </div>

              <textarea
                data-testid="base64-plain-input"
                value={displayedPlain}
                onChange={(e) => handlePlainChange(e.target.value)}
                rows={10}
                spellCheck={false}
                placeholder={
                  dataFormat === 'hex'
                    ? t(locale, 'Enter hex bytes, e.g. 48 65 6c 6c 6f...', '输入十六进制字节，例如 48 65 6c 6c 6f...')
                    : t(locale, 'Type or paste UTF-8 text to encode...', '输入或粘贴 UTF-8 文本以实时编码...')
                }
                className="min-h-[240px] w-full flex-1 resize-y bg-white p-4 font-mono text-[13px] leading-6 text-ink placeholder:text-ink-subtle focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/15 bg-mist-panel px-4 py-2 font-mono text-[11px] font-bold text-ink-subtle">
                <span>
                  {t(locale, 'Bytes', '字节数')}: <strong className="text-ink">{conversion.bytesCount}</strong> (
                  {formatByteSize(conversion.bytesCount)})
                </span>
                <span>
                  {t(locale, 'Characters', '字符数')}: <strong className="text-ink">{displayedPlain.length}</strong>
                </span>
              </div>
            </div>

            {/* Right Pane: Base64 Output / Decode Input */}
            <div className="neo-panel flex flex-col bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-mist-panel px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span lang="en" className="text-xs font-black tracking-wide text-ink uppercase">
                    {variant === 'url' ? 'Base64URL' : 'Base64'}
                  </span>
                  <span
                    className={`border-[1.5px] border-ink px-1.5 py-0.5 font-mono text-[10.5px] font-bold ${
                      direction === 'decode' ? 'bg-sky text-ink' : 'bg-white text-ink-muted'
                    }`}
                  >
                    {direction === 'decode'
                      ? t(locale, 'Source -> Decode', '输入 -> 解码')
                      : t(locale, 'Encoded Output', '编码结果')}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <CopyButton text={displayedBase64} locale={locale} />
                  <button
                    type="button"
                    onClick={handleClearModeA}
                    className="neo-btn-sm h-8 cursor-pointer bg-white px-2.5 text-xs font-bold text-ink hover:bg-rose-soft"
                  >
                    <StableText locale={locale} en="Clear" zh="清空" />
                  </button>
                </div>
              </div>

              <textarea
                data-testid="base64-encoded-input"
                value={displayedBase64}
                onChange={(e) => handleBase64Change(e.target.value)}
                rows={10}
                spellCheck={false}
                placeholder={t(
                  locale,
                  'Paste Base64 or Base64URL string here to decode...',
                  '在此粘贴 Base64 或 Base64URL 字符串以实时解码...',
                )}
                className="min-h-[240px] w-full flex-1 resize-y bg-white p-4 font-mono text-[13px] leading-6 break-all text-ink placeholder:text-ink-subtle focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/15 bg-mist-panel px-4 py-2 font-mono text-[11px] font-bold text-ink-subtle">
                <span>
                  {t(locale, 'Base64 length', 'Base64 长度')}: <strong className="text-ink">{base64NonWsLen}</strong>
                </span>
                <span>
                  {t(locale, 'Lines', '行数')}:{' '}
                  <strong className="text-ink">
                    {displayedBase64 ? displayedBase64.split('\n').length : 0}
                  </strong>
                </span>
              </div>
            </div>
          </section>
        </>
      ) : (
        /* Mode B: File & Data URL */
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Card 1: File -> Base64 / Data URL */}
          <div className="neo-panel flex flex-col bg-white">
            <div className="flex items-center justify-between border-b-2 border-ink bg-mint px-4 py-2.5">
              <span className="text-xs font-black tracking-wide text-ink uppercase">
                <StableText
                  locale={locale}
                  en="File -> Base64 & Data URL"
                  zh="文件 -> Base64 与 Data URL"
                />
              </span>
              <span lang="en" className="font-mono text-[11px] font-extrabold text-ink">
                ENCODE
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-4 p-5">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-ink p-6 text-center transition-colors ${
                  dragging ? 'bg-mint-soft' : 'bg-mist-panel hover:bg-mint-soft/50'
                }`}
              >
                <UploadIcon className="h-6 w-6 text-ink" />
                <p className="text-sm font-extrabold text-ink">
                  {t(
                    locale,
                    'Drop any file here, or click to select',
                    '拖拽任意文件到此处，或点击选择文件',
                  )}
                </p>
                <p className="font-mono text-[11px] text-ink-subtle">
                  {t(
                    locale,
                    'Processed in memory via FileReader / ArrayBuffer. Never uploaded.',
                    '仅在浏览器内存中读取处理，绝不上传至任何服务器。',
                  )}
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {uploadError && (
                <div className="border-2 border-ink bg-rose-soft px-3 py-2 font-mono text-xs font-bold text-ink">
                  {uploadError}
                </div>
              )}

              {uploadedFile && (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-mist-panel p-3">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-extrabold text-ink">
                        {uploadedFile.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                        {uploadedFile.mime} · {formatByteSize(uploadedFile.size)} ({uploadedFile.size}{' '}
                        {t(locale, 'bytes', '字节')})
                      </p>
                    </div>
                    {uploadedFile.mime.startsWith('image/') && (
                      <img
                        src={uploadedFile.dataUrl}
                        alt={uploadedFile.name}
                        className="h-14 w-14 border-2 border-ink bg-white object-contain"
                      />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <CopyButton
                      text={uploadedFile.base64}
                      locale={locale}
                      enLabel="Copy Base64"
                      zhLabel="复制 Base64"
                    />
                    <CopyButton
                      text={uploadedFile.dataUrl}
                      locale={locale}
                      enLabel="Copy Data URL"
                      zhLabel="复制 Data URL"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setDecodeFileText(uploadedFile.dataUrl);
                        setCustomFilename(uploadedFile.name);
                      }}
                      className="neo-btn-sm h-8 cursor-pointer bg-sky px-2.5 text-xs font-bold text-ink hover:bg-sky/80"
                    >
                      <StableText
                        locale={locale}
                        en="Send to Decode ->"
                        zh="发送到右侧解码 ->"
                      />
                    </button>
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] font-bold text-ink-subtle">
                      Data URL
                    </label>
                    <textarea
                      readOnly
                      rows={5}
                      value={uploadedFile.dataUrl}
                      className="neo-input w-full p-3 font-mono text-xs break-all text-ink"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card 2: Base64 / Data URL -> Download File */}
          <div className="neo-panel flex flex-col bg-white">
            <div className="flex items-center justify-between border-b-2 border-ink bg-sky px-4 py-2.5">
              <span className="text-xs font-black tracking-wide text-ink uppercase">
                <StableText
                  locale={locale}
                  en="Base64 / Data URL -> File"
                  zh="Base64 / Data URL -> 还原文件"
                />
              </span>
              <span lang="en" className="font-mono text-[11px] font-extrabold text-ink">
                DECODE
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-ink-subtle">
                  {t(
                    locale,
                    'Paste raw Base64 or data:<mime>;base64,...',
                    '粘贴纯 Base64 或 data:<mime>;base64,... 字符串',
                  )}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDecodeFileText(SAMPLE_PNG_DATA_URL);
                      setCustomFilename('mint-pixel.png');
                    }}
                    className="neo-btn-sm h-7 cursor-pointer bg-white px-2 text-[11px] font-bold text-ink hover:bg-mint/35"
                  >
                    <StableText locale={locale} en="Sample PNG" zh="示例 PNG" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDecodeFileText('');
                      setCustomFilename('');
                    }}
                    className="neo-btn-sm h-7 cursor-pointer bg-white px-2 text-[11px] font-bold text-ink hover:bg-rose-soft"
                  >
                    <StableText locale={locale} en="Clear" zh="清空" />
                  </button>
                </div>
              </div>

              <textarea
                value={decodeFileText}
                onChange={(e) => setDecodeFileText(e.target.value)}
                rows={6}
                spellCheck={false}
                placeholder="data:image/png;base64,iVBORw0KGgo..."
                className="neo-input w-full p-3 font-mono text-xs break-all text-ink placeholder:text-ink-subtle"
              />

              {decodedFileResult.error && (
                <div className="border-2 border-ink bg-rose-soft px-3 py-2 font-mono text-xs font-bold text-ink">
                  {decodedFileResult.error}
                </div>
              )}

              {decodedFileResult.payload && (
                <div className="flex flex-col gap-3 border-2 border-ink bg-mist-panel p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-extrabold text-ink">
                        {decodedFileResult.payload.mime}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                        {formatByteSize(decodedFileResult.payload.bytes.length)} ·{' '}
                        {decodedFileResult.payload.source === 'data-url'
                          ? t(locale, 'Detected from Data URL', '来自 Data URL 头')
                          : decodedFileResult.payload.source === 'magic-bytes'
                            ? t(locale, 'Detected from magic bytes', '通过文件魔数识别')
                            : t(locale, 'Generic binary', '通用二进制流')}
                      </p>
                    </div>
                    {decodedPreviewUrl && (
                      <img
                        src={decodedPreviewUrl}
                        alt={defaultDecodedFilename}
                        className="h-14 w-14 border-2 border-ink bg-white object-contain"
                      />
                    )}
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={customFilename}
                      onChange={(e) => setCustomFilename(e.target.value)}
                      placeholder={defaultDecodedFilename}
                      aria-label={t(locale, 'Download filename', '下载文件名')}
                      className="neo-input h-10 flex-1 px-3 font-mono text-xs text-ink"
                    />
                    <button
                      type="button"
                      onClick={handleDownloadDecoded}
                      className="neo-btn inline-flex h-10 cursor-pointer items-center justify-center gap-2 bg-mint px-4 text-xs font-extrabold text-ink hover:bg-mint-hover"
                    >
                      <DownloadIcon className="h-4 w-4 shrink-0" />
                      <StableText locale={locale} en="Download File" zh="下载文件" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
