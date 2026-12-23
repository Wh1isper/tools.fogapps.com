import * as SelectPrimitive from '@radix-ui/react-select';
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { PixelCheckIcon, PixelChevronDownIcon, PixelChevronUpIcon } from './Icons';

export interface PixelUiContextValue {
  dir: 'ltr' | 'rtl';
  comboboxToggleLabel: string;
  comboboxEmptyText: string;
}

const PixelUiContext = createContext<PixelUiContextValue>({
  dir: 'ltr',
  comboboxToggleLabel: 'Toggle suggestions',
  comboboxEmptyText: 'No matching suggestions',
});

export function PixelUiProvider({
  dir,
  comboboxToggleLabel,
  comboboxEmptyText,
  children,
}: PixelUiContextValue & { children: ReactNode }) {
  const value = useMemo(
    () => ({ dir, comboboxToggleLabel, comboboxEmptyText }),
    [dir, comboboxToggleLabel, comboboxEmptyText],
  );
  return <PixelUiContext.Provider value={value}>{children}</PixelUiContext.Provider>;
}

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface SelectGroup<T extends string = string> {
  label: string;
  options: readonly SelectOption<T>[];
}

export interface PixelSelectProps<T extends string = string> {
  id?: string;
  value: T;
  onValueChange: (value: T) => void;
  options?: readonly SelectOption<T>[];
  groups?: readonly SelectGroup<T>[];
  ariaLabel?: string;
  ariaLabelledBy?: string;
  placeholder?: string;
  disabled?: boolean;
  dir?: 'ltr' | 'rtl';
  contentAlign?: 'start' | 'center' | 'end';
  className?: string;
  contentClassName?: string;
  testId?: string;
}

const ITEM_CLASS =
  'relative flex w-full cursor-pointer select-none items-start justify-between gap-2.5 px-2.5 py-2 text-start text-xs leading-snug font-bold whitespace-normal break-words text-ink outline-none sm:text-[13px] [&>span:first-child]:min-w-0 ' +
  'data-[highlighted]:bg-mint-soft data-[highlighted]:text-ink data-[highlighted]:outline-2 data-[highlighted]:-outline-offset-2 data-[highlighted]:outline-ink ' +
  'data-[state=checked]:bg-mint data-[state=checked]:font-black data-[state=checked]:data-[highlighted]:bg-mint-hover ' +
  'data-[disabled]:cursor-not-allowed data-[disabled]:bg-mist-panel data-[disabled]:text-ink-subtle data-[disabled]:line-through data-[disabled]:opacity-55';

function SelectOptionRow<T extends string>({ option }: { option: SelectOption<T> }) {
  return (
    <SelectPrimitive.Item
      value={option.value}
      disabled={option.disabled}
      className={ITEM_CLASS}
    >
      <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center">
        <PixelCheckIcon className="h-3 w-3 text-ink" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

/**
 * Shared accessible neo-brutalist / pixel select built on @radix-ui/react-select.
 * Supports flat options, grouped options, disabled options, scrollable menus,
 * and non-clipping long labels on narrow viewports.
 */
export function PixelSelect<T extends string = string>({
  id,
  value,
  onValueChange,
  options,
  groups,
  ariaLabel,
  ariaLabelledBy,
  placeholder,
  disabled,
  dir,
  contentAlign = 'start',
  className = '',
  contentClassName = '',
  testId,
}: PixelSelectProps<T>) {
  const ui = useContext(PixelUiContext);

  return (
    <SelectPrimitive.Root
      dir={dir ?? ui.dir}
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        id={id}
        data-testid={testId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={`neo-input group inline-flex h-9 max-w-full cursor-pointer items-center justify-between gap-2 px-2.5 text-start text-sm font-bold text-ink select-none hover:shadow-[2px_2px_0_#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink data-[state=open]:bg-mist-panel data-[state=open]:shadow-[3px_3px_0_#111111] disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
      >
        <span className="min-w-0 flex-1 truncate">
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        <SelectPrimitive.Icon asChild>
          <PixelChevronDownIcon className="h-3 w-3 shrink-0 text-ink transition-transform group-data-[state=open]:rotate-180" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          align={contentAlign}
          sideOffset={6}
          collisionPadding={8}
          className={`z-50 max-h-[min(18rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] max-w-[min(calc(100vw-16px),24rem)] overflow-hidden border-2 border-ink bg-white shadow-[4px_4px_0_#111111] ${contentClassName}`}
        >
          <SelectPrimitive.ScrollUpButton className="flex h-6 cursor-default items-center justify-center border-b border-ink/20 bg-mist-panel text-ink">
            <PixelChevronUpIcon className="h-3 w-3" />
          </SelectPrimitive.ScrollUpButton>

          <SelectPrimitive.Viewport className="min-h-0 flex-1 overflow-y-auto p-1">
            {options?.map((option) => (
              <SelectOptionRow key={option.value} option={option} />
            ))}
            {groups?.map((group, groupIdx) => (
              <SelectPrimitive.Group key={group.label}>
                {(groupIdx > 0 || (options && options.length > 0)) && (
                  <SelectPrimitive.Separator className="my-1 h-[2px] bg-ink/15" />
                )}
                <SelectPrimitive.Label className="px-2.5 pt-1.5 pb-1 font-mono text-[10.5px] font-black tracking-wide text-ink-subtle uppercase">
                  {group.label}
                </SelectPrimitive.Label>
                {group.options.map((option) => (
                  <SelectOptionRow key={option.value} option={option} />
                ))}
              </SelectPrimitive.Group>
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

export function filterComboboxOptions(
  options: readonly string[],
  query: string,
  limit = options.length,
): string[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return options.slice(0, limit);
  }
  const startsWith: string[] = [];
  const includes: string[] = [];
  for (const option of options) {
    const lower = option.toLowerCase();
    if (lower.startsWith(q)) {
      startsWith.push(option);
    } else if (lower.includes(q)) {
      includes.push(option);
    }
    if (startsWith.length >= limit) {
      break;
    }
  }
  return [...startsWith, ...includes].slice(0, limit);
}

export interface PixelComboboxProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder?: string;
  ariaLabel?: string;
  toggleAriaLabel?: string;
  emptyText?: string;
  inputDir?: 'ltr' | 'rtl';
  className?: string;
}

/**
 * Free-form text input with pixel-styled suggestion dropdown (replaces native <datalist>).
 * Users can type any custom value freely or pick from filtered suggestions via mouse or keyboard.
 */
export function PixelCombobox({
  id,
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  toggleAriaLabel,
  emptyText,
  inputDir = 'ltr',
  className = '',
}: PixelComboboxProps) {
  const ui = useContext(PixelUiContext);
  const resolvedToggleLabel = toggleAriaLabel ?? ui.comboboxToggleLabel;
  const resolvedEmptyText = emptyText ?? ui.comboboxEmptyText;
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const filtered = useMemo(
    () => filterComboboxOptions(options, showAll ? '' : value),
    [options, showAll, value],
  );

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setShowAll(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  function selectOption(option: string) {
    onChange(option);
    setOpen(false);
    setShowAll(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(filtered.length > 0 ? 0 : -1);
      } else if (filtered.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(filtered.length > 0 ? filtered.length - 1 : -1);
      } else if (filtered.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? filtered.length - 1 : prev - 1));
      }
      return;
    }

    if (event.key === 'Enter' && open && activeIndex >= 0 && activeIndex < filtered.length) {
      event.preventDefault();
      selectOption(filtered[activeIndex]);
      return;
    }

    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
      setShowAll(false);
      setActiveIndex(-1);
    }
  }

  const activeDescendant =
    open && activeIndex >= 0 && activeIndex < filtered.length
      ? `${listboxId}-opt-${activeIndex}`
      : undefined;

  useEffect(() => {
    if (!activeDescendant) return;
    document.getElementById(activeDescendant)?.scrollIntoView?.({ block: 'nearest' });
  }, [activeDescendant]);

  return (
    <div
      ref={containerRef}
      onBlur={(e) => {
        if (!containerRef.current?.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
          setShowAll(false);
          setActiveIndex(-1);
        }
      }}
      className={`relative w-full ${className}`}
    >
      <div className="neo-input flex h-10 w-full items-stretch bg-white focus-within:shadow-[3px_3px_0_#111111]">
        <input
          ref={inputRef}
          id={id}
          type="text"
          dir={inputDir}
          role="combobox"
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeDescendant}
          autoComplete="off"
          spellCheck={false}
          value={value}
          placeholder={placeholder}
          onFocus={() => {
            setOpen(true);
            setShowAll(true);
          }}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setShowAll(false);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-sm font-normal text-ink outline-none placeholder:text-ink-subtle"
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={resolvedToggleLabel}
          aria-expanded={open}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (open) {
              setOpen(false);
              setShowAll(false);
              setActiveIndex(-1);
            } else {
              setOpen(true);
              setShowAll(true);
              setActiveIndex(-1);
              inputRef.current?.focus();
            }
          }}
          className="inline-flex w-9 shrink-0 cursor-pointer items-center justify-center border-s-2 border-ink bg-mist-panel text-ink hover:bg-mint-soft"
        >
          <PixelChevronDownIcon
            className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute right-0 left-0 z-50 mt-1.5 max-h-60 overflow-y-auto border-2 border-ink bg-white p-1 shadow-[4px_4px_0_#111111]"
        >
          {filtered.length === 0 ? (
            <li className="px-2.5 py-2 font-mono text-xs text-ink-subtle">{resolvedEmptyText}</li>
          ) : (
            filtered.map((option, idx) => {
              const isSelected = option === value;
              const isHighlighted = idx === activeIndex;
              return (
                <li
                  key={option}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  dir={inputDir}
                  aria-selected={isSelected}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectOption(option)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex cursor-pointer items-center justify-between gap-2 px-2.5 py-2 font-mono text-xs leading-snug break-all select-none ${
                    isSelected
                      ? isHighlighted
                        ? 'bg-mint-hover font-black text-ink outline-2 -outline-offset-2 outline-ink'
                        : 'bg-mint font-black text-ink'
                      : isHighlighted
                        ? 'bg-mint-soft font-bold text-ink outline-2 -outline-offset-2 outline-ink'
                        : 'font-bold text-ink hover:bg-mint-soft'
                  }`}
                >
                  <span>{option}</span>
                  {isSelected && <PixelCheckIcon className="h-3 w-3 shrink-0 text-ink" />}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

export interface PixelCheckboxProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  className?: string;
}

/**
 * Accessible pixel-styled checkbox preserving native <input type="checkbox">
 * semantics, keyboard Space toggle, and label association.
 */
export function PixelCheckbox({
  id,
  checked,
  onChange,
  children,
  className = '',
}: PixelCheckboxProps) {
  return (
    <label className={`inline-flex cursor-pointer items-center gap-2 select-none ${className}`}>
      <span className="relative inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className="flex h-[18px] w-[18px] items-center justify-center border-2 border-ink bg-white shadow-[2px_2px_0_#111111] transition-colors peer-checked:bg-mint peer-hover:bg-mint-soft peer-checked:peer-hover:bg-mint-hover peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
        >
          {checked && <PixelCheckIcon className="h-3 w-3 text-ink" />}
        </span>
      </span>
      <span>{children}</span>
    </label>
  );
}
