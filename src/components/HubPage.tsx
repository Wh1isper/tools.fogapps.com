import { useMemo, useState, type MouseEvent } from 'react';
import { SITE_COPY, t } from '../i18n/copy';
import type { Locale } from '../i18n/locale';
import { CATEGORY_LABELS, TOOL_REGISTRY, type ToolAccent } from '../tools/registry';
import { ArrowRightIcon, SearchIcon } from './Icons';
import { StableText } from './StableText';

interface HubPageProps {
  locale: Locale;
  onNavigate: (path: string) => void;
}

function getAccentBg(accent: ToolAccent): string {
  switch (accent) {
    case 'mint':
      return 'bg-mint';
    case 'sky':
      return 'bg-sky';
    case 'tangerine':
      return 'bg-tangerine';
    case 'lavender':
      return 'bg-lavender';
  }
}

export function HubPage({ locale, onNavigate }: HubPageProps) {
  const [query, setQuery] = useState('');
  const copy = SITE_COPY[locale].hub;

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return TOOL_REGISTRY;
    }
    return TOOL_REGISTRY.filter((tool) => {
      const haystack = [
        tool.id,
        tool.index,
        tool.rfcBadge,
        CATEGORY_LABELS[tool.category].en,
        CATEGORY_LABELS[tool.category].zh,
        tool.title.en,
        tool.title.zh,
        tool.shortDescription.en,
        tool.shortDescription.zh,
        ...tool.highlights.en,
        ...tool.highlights.zh,
        ...tool.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query]);

  function handleCardClick(e: MouseEvent<HTMLAnchorElement>, path: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(path);
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="neo-hero-card flex flex-col gap-4 bg-white p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{copy.headline}</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">{copy.description}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 lg:w-96">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.filterPlaceholder}
              aria-label={copy.filterPlaceholder}
              className={`neo-input h-10 w-full pl-9 font-mono text-xs text-ink placeholder:text-ink-subtle sm:text-[13px] ${
                query ? 'pr-16' : 'pr-3'
              }`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer border border-ink bg-mist-panel px-2 py-0.5 font-mono text-[11px] font-bold text-ink hover:bg-mint/40"
              >
                {copy.filterClear}
              </button>
            )}
          </div>

          <div
            aria-live="polite"
            className="font-mono text-xs font-bold text-ink-subtle lg:text-right"
          >
            {copy.countLabel(filteredTools.length, TOOL_REGISTRY.length)}
          </div>
        </div>
      </section>

      {/* Declarative Bento Tool Grid */}
      {filteredTools.length === 0 ? (
        <div className="neo-panel bg-white p-8 text-center">
          <p className="text-sm font-bold text-ink-muted">{copy.noMatches}</p>
        </div>
      ) : (
        <div
          aria-label={t(locale, 'Available tools', '可用工具列表')}
          className="flex flex-col gap-5"
        >
          {Object.entries(CATEGORY_LABELS).map(([category, label]) => {
            const tools = filteredTools.filter((tool) => tool.category === category);
            if (!tools.length) return null;
            return (
              <section key={category}>
                <h2 className="mb-3 text-lg font-black">{label[locale]}</h2>
                <div
                  className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${tools.length === 3 ? 'lg:grid-cols-3' : ''}`}
                >
                  {tools.map((tool, idx) => (
                    <a
                      key={tool.id}
                      href={tool.path}
                      data-testid={`tool-card-${tool.id}`}
                      onClick={(e) => handleCardClick(e, tool.path)}
                      style={{ animationDelay: `${idx * 50}ms` }}
                      className="neo-bento-card card-reveal group flex flex-col bg-white text-ink no-underline"
                    >
                      <div
                        className={`flex items-center justify-between border-b-2 border-ink px-4 py-1.5 font-mono text-xs font-bold ${getAccentBg(tool.accent)}`}
                        lang="en"
                      >
                        <span>{tool.rfcBadge}</span>
                        <span className="inline-flex items-center gap-2">
                          {tool.path}
                          <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                      <div className="p-4">
                        <h3 className="text-lg leading-6 font-black tracking-tight">
                          <StableText locale={locale} en={tool.title.en} zh={tool.title.zh} />
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                          <StableText
                            locale={locale}
                            en={tool.shortDescription.en}
                            zh={tool.shortDescription.zh}
                          />
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
