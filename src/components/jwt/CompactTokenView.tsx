import type { JwtWorkbenchMessages } from '../../i18n/workbenches/crypto/types';

interface CompactTokenViewProps {
  token: string;
  messages: JwtWorkbenchMessages['compact'];
}

export function CompactTokenView({ token, messages }: CompactTokenViewProps) {
  const trimmed = token.trim();
  if (!trimmed) {
    return null;
  }

  const parts = trimmed.split('.');
  if (parts.length !== 3 && parts.length !== 5) {
    return null;
  }

  if (parts.length === 3) {
    const [header, payload, signature] = parts;
    return (
      <div className="border-2 border-ink bg-mist-panel p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center gap-2 font-mono text-[11px] font-extrabold">
          <span className="border-[1.5px] border-ink bg-tangerine px-2 py-0.5 text-ink">
            {messages.header}
          </span>
          <span className="border-[1.5px] border-ink bg-mint px-2 py-0.5 text-ink">
            {messages.payload}
          </span>
          <span className="border-[1.5px] border-ink bg-sky px-2 py-0.5 text-ink">
            {messages.signature}
          </span>
        </div>
        <div dir="ltr" className="font-mono text-xs leading-6 break-all">
          <span className="bg-tangerine-soft px-0.5 font-semibold text-ink underline decoration-tangerine decoration-2 underline-offset-2">
            {header}
          </span>
          <span className="px-0.5 font-black text-ink">.</span>
          <span className="bg-mint-soft px-0.5 font-semibold text-ink underline decoration-mint decoration-2 underline-offset-2">
            {payload}
          </span>
          <span className="px-0.5 font-black text-ink">.</span>
          <span className="bg-sky-soft px-0.5 font-semibold text-ink underline decoration-sky decoration-2 underline-offset-2">
            {signature || messages.empty}
          </span>
        </div>
      </div>
    );
  }

  const [header, encryptedKey, iv, ciphertext, tag] = parts;
  return (
    <div className="border-2 border-ink bg-mist-panel p-3.5">
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] font-extrabold">
        <span className="border-[1.5px] border-ink bg-tangerine px-1.5 py-0.5 text-ink">
          {messages.jweHeader}
        </span>
        <span className="border-[1.5px] border-ink bg-lavender px-1.5 py-0.5 text-ink">
          {messages.jweEncryptedKey}
        </span>
        <span className="border-[1.5px] border-ink bg-sky px-1.5 py-0.5 text-ink">
          {messages.jweIv}
        </span>
        <span className="border-[1.5px] border-ink bg-mint px-1.5 py-0.5 text-ink">
          {messages.jweCiphertext}
        </span>
        <span className="border-[1.5px] border-ink bg-white px-1.5 py-0.5 text-ink">
          {messages.jweAuthTag}
        </span>
      </div>
      <div dir="ltr" className="font-mono text-xs leading-6 break-all">
        <span className="bg-tangerine-soft px-0.5 font-semibold text-ink">{header}</span>
        <span className="px-0.5 font-black text-ink">.</span>
        <span className="bg-lavender-soft px-0.5 font-semibold text-ink">
          {encryptedKey || '∅'}
        </span>
        <span className="px-0.5 font-black text-ink">.</span>
        <span className="bg-sky-soft px-0.5 font-semibold text-ink">{iv || '∅'}</span>
        <span className="px-0.5 font-black text-ink">.</span>
        <span className="bg-mint-soft px-0.5 font-semibold text-ink">{ciphertext}</span>
        <span className="px-0.5 font-black text-ink">.</span>
        <span className="bg-white px-0.5 font-semibold text-ink">{tag}</span>
      </div>
    </div>
  );
}
