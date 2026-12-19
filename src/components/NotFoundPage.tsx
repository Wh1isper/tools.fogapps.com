import { SITE_COPY } from '../i18n/copy';
import type { Locale } from '../i18n/locale';
import { ArrowRightIcon } from './Icons';
import { StableText } from './StableText';

interface NotFoundPageProps {
  locale: Locale;
  pathname: string;
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ locale, pathname, onNavigate }: NotFoundPageProps) {
  return (
    <section className="neo-hero-card mx-auto my-8 max-w-xl bg-white">
      <div className="flex items-center justify-between border-b-2 border-ink bg-tangerine px-5 py-2.5">
        <span lang="en" className="font-mono text-xs font-black tracking-wide text-ink">
          STATUS 404
        </span>
        <span lang="en" className="font-mono text-xs font-bold text-ink">
          {pathname}
        </span>
      </div>

      <div className="p-6 sm:p-8">
        <h1 className="text-2xl font-black tracking-[-0.025em] text-ink">
          <StableText
            locale={locale}
            className="items-start"
            en={SITE_COPY.en.notFound.title}
            zh={SITE_COPY.zh.notFound.title}
          />
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          <StableText
            locale={locale}
            className="items-start"
            en={SITE_COPY.en.notFound.description}
            zh={SITE_COPY.zh.notFound.description}
          />
        </p>

        <div className="mt-6">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="neo-btn inline-flex h-11 cursor-pointer items-center gap-2 bg-mint px-5 text-sm font-extrabold text-ink hover:bg-mint-hover"
          >
            <StableText
              locale={locale}
              en={SITE_COPY.en.notFound.backButton}
              zh={SITE_COPY.zh.notFound.backButton}
            />
            <ArrowRightIcon className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
}
