import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../i18n/locale';
import { copyTextToClipboard } from '../lib/clipboard';
import { CheckIcon, CopyIcon } from './Icons';

interface CopyButtonProps {
  text: string;
  locale: Locale;
  enLabel?: string;
  zhLabel?: string;
  enCopiedLabel?: string;
  zhCopiedLabel?: string;
  className?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export function CopyButton({
  text,
  locale,
  enLabel = 'Copy',
  zhLabel = '复制',
  enCopiedLabel = 'Copied',
  zhCopiedLabel = '已复制',
  className = '',
  size = 'sm',
  disabled = false,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (!text || disabled) return;
    const ok = await copyTextToClipboard(text);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  }

  const stateKey = `${locale}-${copied ? 'copied' : 'idle'}`;
  const sizeClass =
    size === 'sm'
      ? 'neo-btn-sm h-8 px-2.5 text-xs gap-1.5'
      : 'neo-btn h-10 px-3.5 text-xs sm:text-sm gap-2';

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !text}
      className={`inline-flex cursor-pointer items-center justify-center font-bold text-ink ${sizeClass} ${
        copied ? 'bg-sky' : 'bg-white hover:bg-mist-panel'
      } ${className}`}
    >
      {copied ? (
        <CheckIcon className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <CopyIcon className="h-3.5 w-3.5 shrink-0" />
      )}
      <span className="inline-grid place-items-center whitespace-nowrap">
        <span
          lang="en"
          aria-hidden={stateKey !== 'en-idle'}
          className={`col-start-1 row-start-1 ${
            stateKey === 'en-idle' ? 'visible' : 'invisible pointer-events-none select-none'
          }`}
        >
          {enLabel}
        </span>
        <span
          lang="en"
          aria-hidden={stateKey !== 'en-copied'}
          className={`col-start-1 row-start-1 ${
            stateKey === 'en-copied' ? 'visible' : 'invisible pointer-events-none select-none'
          }`}
        >
          {enCopiedLabel}
        </span>
        <span
          lang="zh-CN"
          aria-hidden={stateKey !== 'zh-idle'}
          className={`col-start-1 row-start-1 ${
            stateKey === 'zh-idle' ? 'visible' : 'invisible pointer-events-none select-none'
          }`}
        >
          {zhLabel}
        </span>
        <span
          lang="zh-CN"
          aria-hidden={stateKey !== 'zh-copied'}
          className={`col-start-1 row-start-1 ${
            stateKey === 'zh-copied' ? 'visible' : 'invisible pointer-events-none select-none'
          }`}
        >
          {zhCopiedLabel}
        </span>
      </span>
    </button>
  );
}
