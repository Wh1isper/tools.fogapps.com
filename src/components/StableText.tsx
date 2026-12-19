import type { ReactNode } from 'react';
import type { Locale } from '../i18n/locale';

/**
 * Overlaps EN and ZH text in the same CSS Grid cell so intrinsic width and height
 * are locked to max(en, zh) across every viewport and OS font metric.
 * Explicit lang attributes on each slot prevent document <html lang> switches
 * from altering fallback font metrics.
 */
export function StableText({
  locale,
  en,
  zh,
  className = '',
}: {
  locale: Locale;
  en: ReactNode;
  zh: ReactNode;
  className?: string;
}) {
  return (
    <span className={`grid ${className}`}>
      <span
        lang="en"
        aria-hidden={locale !== 'en'}
        className={`col-start-1 row-start-1 ${
          locale === 'en' ? 'visible' : 'invisible pointer-events-none select-none'
        }`}
      >
        {en}
      </span>
      <span
        lang="zh-CN"
        aria-hidden={locale !== 'zh'}
        className={`col-start-1 row-start-1 ${
          locale === 'zh' ? 'visible' : 'invisible pointer-events-none select-none'
        }`}
      >
        {zh}
      </span>
    </span>
  );
}
