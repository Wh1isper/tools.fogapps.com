import { useEffect, useRef, useState } from 'react';
import type { CommonMessages } from '../i18n/workbenches/core/types';
import { copyTextToClipboard } from '../lib/clipboard';
import { CheckIcon, CopyIcon } from './Icons';

export interface CopyButtonProps {
  text: string;
  messages: CommonMessages;
  label?: string;
  copiedLabel?: string;
  className?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export function CopyButton({
  text,
  messages,
  label,
  copiedLabel,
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

  const idleText = label ?? messages.copy;
  const doneText = copiedLabel ?? messages.copied;
  const sizeClass =
    size === 'sm'
      ? 'neo-btn-sm min-h-8 px-2.5 py-1 text-xs gap-1.5'
      : 'neo-btn min-h-10 px-3.5 py-1.5 text-xs sm:text-sm gap-2';

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !text}
      className={`inline-flex max-w-full cursor-pointer items-center justify-center font-bold text-ink ${sizeClass} ${
        copied ? 'bg-sky' : 'bg-white hover:bg-mist-panel'
      } ${className}`}
    >
      {copied ? (
        <CheckIcon className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <CopyIcon className="h-3.5 w-3.5 shrink-0" />
      )}
      <span className="text-center leading-tight sm:whitespace-nowrap">
        {copied ? doneText : idleText}
      </span>
    </button>
  );
}
