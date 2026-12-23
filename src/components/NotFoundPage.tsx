import type { MouseEvent } from 'react';
import { buildToolsPath, type LocaleId } from '../i18n/locale';
import type { ShellMessages } from '../i18n/messages/en';
import { ArrowRightIcon } from './Icons';

interface NotFoundPageProps {
  locale: LocaleId;
  messages: ShellMessages;
  pathname: string;
  onNavigateHome: () => void;
}

export function NotFoundPage({
  locale,
  messages,
  pathname,
  onNavigateHome,
}: NotFoundPageProps) {
  const hubHref = buildToolsPath(locale, null);

  function handleBackClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigateHome();
  }

  return (
    <section className="neo-hero-card mx-auto my-8 max-w-xl bg-white">
      <div
        dir="ltr"
        className="flex items-center justify-between border-b-2 border-ink bg-tangerine px-5 py-2.5"
      >
        <span lang="en" className="font-mono text-xs font-black tracking-wide text-ink">
          STATUS 404
        </span>
        <span lang="en" className="truncate font-mono text-xs font-bold text-ink">
          {pathname}
        </span>
      </div>

      <div className="p-6 sm:p-8">
        <h1 className="text-2xl font-black tracking-[-0.025em] text-ink">
          {messages.notFound.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          {messages.notFound.description}
        </p>

        <div className="mt-6">
          <a
            href={hubHref}
            onClick={handleBackClick}
            className="neo-btn inline-flex h-11 items-center gap-2 bg-mint px-5 text-sm font-extrabold text-ink no-underline hover:bg-mint-hover"
          >
            <span>{messages.notFound.backButton}</span>
            <ArrowRightIcon className="h-4 w-4 shrink-0 rtl:rotate-180" />
          </a>
        </div>
      </div>
    </section>
  );
}
