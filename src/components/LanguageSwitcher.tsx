import * as SelectPrimitive from '@radix-ui/react-select';
import {
  SUPPORTED_LOCALES,
  getLocaleMeta,
  interpolate,
  type LocaleId,
  type LocalePreference,
} from '../i18n/locale';
import {
  PixelCheckIcon,
  PixelChevronDownIcon,
  PixelChevronUpIcon,
  PixelGlobeIcon,
} from './Icons';

export type LanguageChoice = 'auto' | LocaleId;

interface LanguageSwitcherProps {
  displayLocale: LocaleId;
  preference: LocalePreference;
  browserLocale: LocaleId;
  ariaLabel: string;
  followBrowserTemplate: string;
  loading?: boolean;
  onSelect: (choice: LanguageChoice) => void;
}

const ITEM_CLASS =
  'relative flex w-full cursor-pointer select-none items-center justify-between gap-2.5 px-2.5 py-2 text-start text-xs leading-snug font-bold text-ink outline-none ' +
  'data-[highlighted]:bg-mint-soft data-[highlighted]:text-ink data-[highlighted]:outline-2 data-[highlighted]:-outline-offset-2 data-[highlighted]:outline-ink ' +
  'data-[state=checked]:bg-mint data-[state=checked]:font-black data-[state=checked]:data-[highlighted]:bg-mint-hover';

/**
 * Computes the Radix Select value so that:
 * - When active preference is `auto` and matches the displayed locale, `auto` is checked
 *   (so clicking the current language still fires onValueChange to persist it explicitly).
 * - When active preference is `explicit` for the displayed locale, that locale is checked
 *   (so clicking `auto` fires onValueChange to clear stored preference).
 * - When viewing a shared prefixed URL that differs from stored preference, neither is
 *   checked so clicking either the displayed locale or `auto` persists the user's choice.
 */
export function resolveSwitcherSelectValue(
  displayLocale: LocaleId,
  preference: LocalePreference,
  browserLocale: LocaleId,
): string {
  if (preference.mode === 'auto') {
    return displayLocale === browserLocale ? 'auto' : '';
  }
  return preference.locale === displayLocale ? preference.locale : '';
}

export function LanguageSwitcher({
  displayLocale,
  preference,
  browserLocale,
  ariaLabel,
  followBrowserTemplate,
  loading = false,
  onSelect,
}: LanguageSwitcherProps) {
  const currentMeta = getLocaleMeta(displayLocale);
  const browserMeta = getLocaleMeta(browserLocale);
  const selectValue = resolveSwitcherSelectValue(displayLocale, preference, browserLocale);
  const followBrowserLabel = interpolate(followBrowserTemplate, {
    language: browserMeta.nativeName,
  });

  return (
    <SelectPrimitive.Root
      dir={currentMeta.dir}
      value={selectValue}
      onValueChange={(next) => {
        if (next === 'auto') {
          onSelect('auto');
        } else if (next) {
          onSelect(next as LocaleId);
        }
      }}
    >
      <SelectPrimitive.Trigger
        data-testid="language-switcher"
        aria-label={`${ariaLabel}: ${currentMeta.nativeName}`}
        aria-busy={loading || undefined}
        className="group inline-flex h-[30px] shrink-0 cursor-pointer items-center gap-1 border-2 border-ink bg-white px-2 text-xs font-bold text-ink shadow-[2px_2px_0_#111111] transition-colors select-none hover:bg-mint/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink data-[state=open]:bg-mist-panel sm:max-w-[176px] sm:gap-1.5 sm:px-2.5"
      >
        <PixelGlobeIcon className="h-3.5 w-3.5 shrink-0 text-ink" />
        <span
          lang={currentMeta.htmlLang}
          dir={currentMeta.dir}
          className="hidden min-w-0 flex-1 truncate text-start sm:inline"
        >
          {currentMeta.nativeName}
        </span>
        <SelectPrimitive.Icon asChild>
          <PixelChevronDownIcon className="h-2.5 w-2.5 shrink-0 text-ink transition-transform group-data-[state=open]:rotate-180" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 max-h-[min(19rem,var(--radix-select-content-available-height))] min-w-[13.5rem] max-w-[min(calc(100vw-16px),18rem)] overflow-hidden border-2 border-ink bg-white shadow-[4px_4px_0_#111111]"
        >
          <SelectPrimitive.ScrollUpButton className="flex h-6 cursor-default items-center justify-center border-b border-ink/20 bg-mist-panel text-ink">
            <PixelChevronUpIcon className="h-3 w-3" />
          </SelectPrimitive.ScrollUpButton>

          <SelectPrimitive.Viewport className="min-h-0 flex-1 overflow-y-auto p-1">
            <SelectPrimitive.Item value="auto" className={ITEM_CLASS}>
              <SelectPrimitive.ItemText>
                <span className="block break-words whitespace-normal">{followBrowserLabel}</span>
              </SelectPrimitive.ItemText>
              <SelectPrimitive.ItemIndicator className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                <PixelCheckIcon className="h-3 w-3 text-ink" />
              </SelectPrimitive.ItemIndicator>
            </SelectPrimitive.Item>

            <SelectPrimitive.Separator className="my-1 h-[2px] bg-ink/15" />

            {SUPPORTED_LOCALES.map((entry) => (
              <SelectPrimitive.Item key={entry.id} value={entry.id} className={ITEM_CLASS}>
                <SelectPrimitive.ItemText>
                  <span
                    lang={entry.htmlLang}
                    dir={entry.dir}
                    className="block break-words whitespace-normal"
                  >
                    {entry.nativeName}
                  </span>
                </SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                  <PixelCheckIcon className="h-3 w-3 text-ink" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>

          <SelectPrimitive.ScrollDownButton className="flex h-6 cursor-default items-center justify-center border-t border-ink/20 bg-mist-panel text-ink">
            <PixelChevronDownIcon className="h-3 w-3" />
          </SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
