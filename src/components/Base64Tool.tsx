import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  Base64Error,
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
import type { ToolViewProps } from '../tools/views';
import { CopyButton } from './CopyButton';
import {
  AlertIcon,
  DownloadIcon,
  PixelBase64Icon,
  SwapIcon,
  UploadIcon,
} from './Icons';
import { PixelCheckbox } from './PixelControls';

type WorkbenchMode = 'text' | 'file';
type DataFormat = 'utf8' | 'hex';
type EditDirection = 'encode' | 'decode';

type Base64ErrorState =
  | { code: Base64Error['code'] }
  | { fallback: 'encode' | 'decode' | 'fileDecode'; detail?: string };

const SAMPLE_UTF8 = 'Hello from tools.fogapps.com! 你好世界 — RFC 4648 Base64 & Base64URL.';
const SAMPLE_HEX = '89 50 4e 47 0d 0a 1a 0a de ad be ef';
// Tiny 1x1 Mint pixel PNG for testing File/Data URL decoding
const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAF0lEQVR4nGP8z8DwnwEPYMQrxkANAAAl4wIFM4cJ9wAAAABJRU5ErkJggg==';

export function Base64Tool({ messages }: ToolViewProps) {
  const m = messages.workbenches.base64;
  const common = messages.workbenches.common;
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
  const [uploadError, setUploadError] = useState<{ detail?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Mode B — Decode Data URL / Base64 to file state
  const [decodeFileText, setDecodeFileText] = useState<string>('');
  const [customFilename, setCustomFilename] = useState<string>('');

  // Derived Mode A conversion (single source of truth based on direction + options)
  const conversion = useMemo(() => {
    if (direction === 'encode') {
      if (!plainInput) {
        return { plain: '', encoded: '', bytesCount: 0, error: null as Base64ErrorState | null };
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
          error:
            err instanceof Base64Error
              ? ({ code: err.code } as Base64ErrorState)
              : ({
                  fallback: 'encode',
                  detail: err instanceof Error ? err.message : undefined,
                } as Base64ErrorState),
        };
      }
    } else {
      if (!base64Input.trim()) {
        return {
          plain: '',
          encoded: base64Input,
          bytesCount: 0,
          error: null as Base64ErrorState | null,
        };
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
          error:
            err instanceof Base64Error
              ? ({ code: err.code } as Base64ErrorState)
              : ({
                  fallback: 'decode',
                  detail: err instanceof Error ? err.message : undefined,
                } as Base64ErrorState),
        };
      }
    }
  }, [direction, plainInput, base64Input, dataFormat, variant, padding, lineWrap, strictDecode]);

  // Derived Mode B decoded file state
  const decodedFileResult = useMemo(() => {
    if (!decodeFileText.trim()) {
      return { payload: null, error: null as Base64ErrorState | null };
    }
    try {
      const payload = parseDataUrlOrBase64(decodeFileText);
      return { payload, error: null };
    } catch (err) {
      return {
        payload: null,
        error:
          err instanceof Base64Error
            ? ({ code: err.code } as Base64ErrorState)
            : ({
                fallback: 'fileDecode',
                detail: err instanceof Error ? err.message : undefined,
              } as Base64ErrorState),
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

  function formatError(err: Base64ErrorState): string {
    if ('code' in err) {
      return m.errors[err.code];
    }
    const base =
      err.fallback === 'encode'
        ? m.errorFallbackEncode
        : err.fallback === 'decode'
          ? m.errorFallbackDecode
          : m.errorFallbackFileDecode;
    return err.detail ? `${base} (${err.detail})` : base;
  }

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
      setUploadError({ detail: err instanceof Error ? err.message : undefined });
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
                  {m.title}
                </h1>
                <span
                  lang="en"
                  dir="ltr"
                  className="border-2 border-ink bg-mint-soft px-2 py-0.5 font-mono text-[11px] font-extrabold text-ink"
                >
                  RFC 4648
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted sm:text-sm">{m.subtitle}</p>
            </div>
          </div>

          {/* Mode Switch */}
          <div
            role="tablist"
            aria-label={m.modeTablistLabel}
            className="grid w-full grid-cols-2 border-2 border-ink bg-white shadow-[3px_3px_0_#111111] md:inline-flex md:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'text'}
              onClick={() => setMode('text')}
              className={`min-w-0 cursor-pointer px-2.5 py-2 text-center text-xs leading-snug font-extrabold break-words transition-colors sm:px-4 sm:text-[13px] md:whitespace-nowrap ${
                mode === 'text' ? 'bg-mint text-ink' : 'bg-white text-ink hover:bg-mist-panel'
              }`}
            >
              {m.modeText}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'file'}
              onClick={() => setMode('file')}
              className={`min-w-0 cursor-pointer border-s-2 border-ink px-2.5 py-2 text-center text-xs leading-snug font-extrabold break-words transition-colors sm:px-4 sm:text-[13px] md:whitespace-nowrap ${
                mode === 'file' ? 'bg-mint text-ink' : 'bg-white text-ink hover:bg-mist-panel'
              }`}
            >
              {m.modeFile}
            </button>
          </div>
        </div>
      </section>

      {mode === 'text' ? (
        <>
          {/* Controls Strip */}
          <section className="neo-panel min-w-0 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              {/* Variant */}
              <div className="flex w-full max-w-full flex-wrap items-center gap-2 sm:w-auto">
                <span className="font-mono text-[11px] font-extrabold tracking-wide text-ink-subtle uppercase">
                  {m.variantLabel}
                </span>
                <div className="grid w-full grid-cols-2 border-2 border-ink bg-white text-xs font-bold sm:inline-flex sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleVariantChange('standard')}
                    className={`min-w-0 cursor-pointer px-2 py-1.5 text-center leading-snug break-words transition-colors sm:px-2.5 sm:whitespace-nowrap ${
                      variant === 'standard' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    {m.variantStandard}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVariantChange('url')}
                    className={`min-w-0 cursor-pointer border-s-2 border-ink px-2 py-1.5 text-center leading-snug break-words transition-colors sm:px-2.5 sm:whitespace-nowrap ${
                      variant === 'url' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    {m.variantUrl}
                  </button>
                </div>
              </div>

              {/* Padding */}
              <div className="flex w-full max-w-full flex-wrap items-center gap-2 sm:w-auto">
                <span className="font-mono text-[11px] font-extrabold tracking-wide text-ink-subtle uppercase">
                  {m.paddingLabel}
                </span>
                <div className="grid w-full grid-cols-2 border-2 border-ink bg-white text-xs font-bold sm:inline-flex sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setPadding(true)}
                    className={`min-w-0 cursor-pointer px-2 py-1.5 text-center leading-snug break-words transition-colors sm:px-2.5 sm:whitespace-nowrap ${
                      padding ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    {m.paddingWith}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPadding(false)}
                    className={`min-w-0 cursor-pointer border-s-2 border-ink px-2 py-1.5 text-center leading-snug break-words transition-colors sm:px-2.5 sm:whitespace-nowrap ${
                      !padding ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    {m.paddingWithout}
                  </button>
                </div>
              </div>

              {/* Line wrap */}
              <div className="flex w-full max-w-full flex-wrap items-center gap-2 sm:w-auto">
                <span className="font-mono text-[11px] font-extrabold tracking-wide text-ink-subtle uppercase">
                  {m.wrapLabel}
                </span>
                <div className="grid w-full grid-cols-3 border-2 border-ink bg-white font-mono text-xs font-bold sm:inline-flex sm:w-auto">
                  {(['none', 64, 76] as const).map((opt, idx) => (
                    <button
                      key={String(opt)}
                      type="button"
                      onClick={() => setLineWrap(opt)}
                      className={`min-w-0 cursor-pointer px-2 py-1.5 text-center leading-snug break-words transition-colors sm:px-2.5 sm:whitespace-nowrap ${
                        idx > 0 ? 'border-s-2 border-ink' : ''
                      } ${lineWrap === opt ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'}`}
                    >
                      {opt === 'none' ? m.wrapNone : opt === 64 ? '64 (PEM)' : '76 (MIME)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Data Format */}
              <div className="flex w-full max-w-full flex-wrap items-center gap-2 sm:w-auto">
                <span className="font-mono text-[11px] font-extrabold tracking-wide text-ink-subtle uppercase">
                  {m.formatLabel}
                </span>
                <div className="grid w-full grid-cols-2 border-2 border-ink bg-white text-xs font-bold sm:inline-flex sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleDataFormatChange('utf8')}
                    className={`min-w-0 cursor-pointer px-2 py-1.5 text-center leading-snug break-words transition-colors sm:px-2.5 sm:whitespace-nowrap ${
                      dataFormat === 'utf8' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    {m.formatUtf8}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDataFormatChange('hex')}
                    className={`min-w-0 cursor-pointer border-s-2 border-ink px-2 py-1.5 text-center leading-snug break-words transition-colors sm:px-2.5 sm:whitespace-nowrap ${
                      dataFormat === 'hex' ? 'bg-ink text-white' : 'text-ink hover:bg-mint/35'
                    }`}
                  >
                    {m.formatHex}
                  </button>
                </div>
              </div>

              {/* Strict decode toggle */}
              <PixelCheckbox
                checked={strictDecode}
                onChange={setStrictDecode}
                className="text-xs font-bold text-ink sm:ms-auto"
              >
                {m.strictDecode}
              </PixelCheckbox>
            </div>
          </section>

          {/* Inline Error Banner */}
          {conversion.error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 border-2 border-ink bg-rose-soft px-4 py-3 text-xs font-bold text-ink shadow-[3px_3px_0_#111111] sm:text-sm"
            >
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="min-w-0 break-words">{formatError(conversion.error)}</span>
            </div>
          )}

          {/* Side-by-side Split Workbench */}
          <section className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Left Pane: Input / Plain */}
            <div className="neo-panel flex min-w-0 flex-col bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-mist-panel px-3 py-2.5 sm:px-4">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="text-xs font-black tracking-wide text-ink uppercase">
                    {dataFormat === 'hex' ? m.plainTitleHex : m.plainTitleUtf8}
                  </span>
                  <span
                    className={`border-[1.5px] border-ink px-1.5 py-0.5 font-mono text-[10.5px] font-bold ${
                      direction === 'encode' ? 'bg-mint text-ink' : 'bg-white text-ink-muted'
                    }`}
                  >
                    {direction === 'encode' ? m.sourceEncodeBadge : m.decodedOutputBadge}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="neo-btn-sm min-h-8 cursor-pointer bg-white px-2.5 py-1 text-xs font-bold text-ink hover:bg-mint/35"
                  >
                    {common.sample}
                  </button>
                  <button
                    type="button"
                    onClick={handleSwap}
                    title={m.swapTitle}
                    className="neo-btn-sm inline-flex min-h-8 cursor-pointer items-center gap-1 bg-white px-2.5 py-1 text-xs font-bold text-ink hover:bg-sky/40"
                  >
                    <SwapIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{common.swap}</span>
                  </button>
                  <CopyButton text={displayedPlain} messages={common} />
                  <button
                    type="button"
                    onClick={handleClearModeA}
                    className="neo-btn-sm min-h-8 cursor-pointer bg-white px-2.5 py-1 text-xs font-bold text-ink hover:bg-rose-soft"
                  >
                    {common.clear}
                  </button>
                </div>
              </div>

              <textarea
                data-testid="base64-plain-input"
                dir={dataFormat === 'hex' ? 'ltr' : 'auto'}
                value={displayedPlain}
                onChange={(e) => handlePlainChange(e.target.value)}
                rows={10}
                spellCheck={false}
                placeholder={dataFormat === 'hex' ? m.placeholderHex : m.placeholderUtf8}
                className="min-h-[240px] w-full flex-1 resize-y bg-white p-4 font-mono text-[13px] leading-6 text-ink placeholder:text-ink-subtle focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/15 bg-mist-panel px-4 py-2 font-mono text-[11px] font-bold text-ink-subtle">
                <span>
                  {m.bytesStat}: <strong className="text-ink">{conversion.bytesCount}</strong> (
                  {formatByteSize(conversion.bytesCount)})
                </span>
                <span>
                  {m.charsStat}: <strong className="text-ink">{displayedPlain.length}</strong>
                </span>
              </div>
            </div>

            {/* Right Pane: Base64 Output / Decode Input */}
            <div className="neo-panel flex min-w-0 flex-col bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-mist-panel px-3 py-2.5 sm:px-4">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span lang="en" dir="ltr" className="text-xs font-black tracking-wide text-ink uppercase">
                    {variant === 'url' ? 'Base64URL' : 'Base64'}
                  </span>
                  <span
                    className={`border-[1.5px] border-ink px-1.5 py-0.5 font-mono text-[10.5px] font-bold ${
                      direction === 'decode' ? 'bg-sky text-ink' : 'bg-white text-ink-muted'
                    }`}
                  >
                    {direction === 'decode' ? m.sourceDecodeBadge : m.encodedOutputBadge}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <CopyButton text={displayedBase64} messages={common} />
                  <button
                    type="button"
                    onClick={handleClearModeA}
                    className="neo-btn-sm min-h-8 cursor-pointer bg-white px-2.5 py-1 text-xs font-bold text-ink hover:bg-rose-soft"
                  >
                    {common.clear}
                  </button>
                </div>
              </div>

              <textarea
                data-testid="base64-encoded-input"
                dir="ltr"
                value={displayedBase64}
                onChange={(e) => handleBase64Change(e.target.value)}
                rows={10}
                spellCheck={false}
                placeholder={m.placeholderBase64}
                className="min-h-[240px] w-full flex-1 resize-y bg-white p-4 font-mono text-[13px] leading-6 break-all text-ink placeholder:text-ink-subtle focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink/15 bg-mist-panel px-4 py-2 font-mono text-[11px] font-bold text-ink-subtle">
                <span>
                  {m.base64LengthStat}: <strong className="text-ink">{base64NonWsLen}</strong>
                </span>
                <span>
                  {m.linesStat}:{' '}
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
        <section className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Card 1: File -> Base64 / Data URL */}
          <div className="neo-panel flex min-w-0 flex-col bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-mint px-4 py-2.5">
              <span className="min-w-0 text-xs font-black tracking-wide break-words text-ink uppercase">
                {m.fileEncodeTitle}
              </span>
              <span lang="en" dir="ltr" className="font-mono text-[11px] font-extrabold text-ink">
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
                <p className="text-sm font-extrabold text-ink">{m.dropzoneTitle}</p>
                <p className="font-mono text-[11px] text-ink-subtle">{m.dropzoneSubtitle}</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {uploadError && (
                <div className="border-2 border-ink bg-rose-soft px-3 py-2 text-xs font-bold text-ink">
                  {m.uploadError}
                  {uploadError.detail && (
                    <span dir="ltr" className="ms-1 font-mono">
                      ({uploadError.detail})
                    </span>
                  )}
                </div>
              )}

              {uploadedFile && (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-mist-panel p-3">
                    <div className="min-w-0">
                      <p dir="ltr" className="truncate font-mono text-xs font-extrabold text-ink">
                        {uploadedFile.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                        <span dir="ltr">{uploadedFile.mime}</span> ·{' '}
                        {formatByteSize(uploadedFile.size)} ({uploadedFile.size} {m.bytesUnit})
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
                      messages={common}
                      label={m.copyBase64}
                    />
                    <CopyButton
                      text={uploadedFile.dataUrl}
                      messages={common}
                      label={m.copyDataUrl}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setDecodeFileText(uploadedFile.dataUrl);
                        setCustomFilename(uploadedFile.name);
                      }}
                      className="neo-btn-sm min-h-8 max-w-full cursor-pointer bg-sky px-2.5 py-1 text-center text-xs leading-snug font-bold text-ink hover:bg-sky/80"
                    >
                      {m.sendToDecode}
                    </button>
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] font-bold text-ink-subtle">
                      Data URL
                    </label>
                    <textarea
                      dir="ltr"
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
          <div className="neo-panel flex min-w-0 flex-col bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink bg-sky px-4 py-2.5">
              <span className="min-w-0 text-xs font-black tracking-wide break-words text-ink uppercase">
                {m.fileDecodeTitle}
              </span>
              <span lang="en" dir="ltr" className="font-mono text-[11px] font-extrabold text-ink">
                DECODE
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 font-mono text-[11px] font-bold break-words text-ink-subtle">
                  {m.fileDecodeHint}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDecodeFileText(SAMPLE_PNG_DATA_URL);
                      setCustomFilename('mint-pixel.png');
                    }}
                    className="neo-btn-sm min-h-7 cursor-pointer bg-white px-2 py-1 text-[11px] font-bold text-ink hover:bg-mint/35"
                  >
                    {m.samplePng}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDecodeFileText('');
                      setCustomFilename('');
                    }}
                    className="neo-btn-sm min-h-7 cursor-pointer bg-white px-2 py-1 text-[11px] font-bold text-ink hover:bg-rose-soft"
                  >
                    {common.clear}
                  </button>
                </div>
              </div>

              <textarea
                dir="ltr"
                value={decodeFileText}
                onChange={(e) => setDecodeFileText(e.target.value)}
                rows={6}
                spellCheck={false}
                placeholder="data:image/png;base64,iVBORw0KGgo..."
                className="neo-input w-full p-3 font-mono text-xs break-all text-ink placeholder:text-ink-subtle"
              />

              {decodedFileResult.error && (
                <div className="border-2 border-ink bg-rose-soft px-3 py-2 text-xs font-bold text-ink">
                  {formatError(decodedFileResult.error)}
                </div>
              )}

              {decodedFileResult.payload && (
                <div className="flex flex-col gap-3 border-2 border-ink bg-mist-panel p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p dir="ltr" className="font-mono text-xs font-extrabold text-ink">
                        {decodedFileResult.payload.mime}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                        {formatByteSize(decodedFileResult.payload.bytes.length)} ·{' '}
                        {decodedFileResult.payload.source === 'data-url'
                          ? m.sourceDataUrl
                          : decodedFileResult.payload.source === 'magic-bytes'
                            ? m.sourceMagicBytes
                            : m.sourceFallback}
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
                      dir="ltr"
                      type="text"
                      value={customFilename}
                      onChange={(e) => setCustomFilename(e.target.value)}
                      placeholder={defaultDecodedFilename}
                      aria-label={m.downloadFilenameLabel}
                      className="neo-input h-10 flex-1 px-3 font-mono text-xs text-ink"
                    />
                    <button
                      type="button"
                      onClick={handleDownloadDecoded}
                      className="neo-btn inline-flex min-h-10 max-w-full cursor-pointer items-center justify-center gap-2 bg-mint px-4 py-1.5 text-center text-xs leading-snug font-extrabold text-ink hover:bg-mint-hover"
                    >
                      <DownloadIcon className="h-4 w-4 shrink-0" />
                      <span>{m.downloadFile}</span>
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
