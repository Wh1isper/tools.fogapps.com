import { useMemo, useState, type MouseEvent } from 'react';
import { SITE_COPY, t } from '../i18n/copy';
import type { Locale } from '../i18n/locale';
import { TOOL_REGISTRY, type ToolAccent, type ToolDefinition } from '../tools/registry';
import {
  ArrowRightIcon,
  PixelBase64Icon,
  PixelJwtIcon,
  SearchIcon,
} from './Icons';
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

function getToolIcon(id: ToolDefinition['id']) {
  switch (id) {
    case 'base64':
      return <PixelBase64Icon className="h-4 w-4 shrink-0" />;
    case 'jwt':
      return <PixelJwtIcon className="h-4 w-4 shrink-0" />;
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
      {/* Hero Card */}
      <section className="neo-hero-card bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 border-2 border-ink bg-mint px-2.5 py-0.5 font-mono text-[11px] font-extrabold tracking-wide text-ink shadow-[2px_2px_0_#111111]">
              <StableText
                locale={locale}
                en={SITE_COPY.en.hub.eyebrow}
                zh={SITE_COPY.zh.hub.eyebrow}
              />
            </div>

            <h1 className="mt-4 text-[1.6rem] leading-[1.22] font-black tracking-[-0.03em] text-ink sm:text-[2.125rem]">
              <StableText
                locale={locale}
                className="items-start"
                en={
                  <>
                    <span className="block">{SITE_COPY.en.hub.headlineLine1}</span>
                    <span className="mt-0.5 block text-ink-muted">
                      {SITE_COPY.en.hub.headlineLine2}
                    </span>
                  </>
                }
                zh={
                  <>
                    <span className="block">{SITE_COPY.zh.hub.headlineLine1}</span>
                    <span className="mt-0.5 block text-ink-muted">
                      {SITE_COPY.zh.hub.headlineLine2}
                    </span>
                  </>
                }
              />
            </h1>

            <p className="mt-3.5 text-[15px] leading-[1.7] text-ink-muted">
              <StableText
                locale={locale}
                className="items-start"
                en={SITE_COPY.en.hub.description}
                zh={SITE_COPY.zh.hub.description}
              />
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col lg:items-end">
            <a
              href="https://fogapps.com"
              className="neo-btn inline-flex h-10 items-center justify-center gap-2 bg-white px-4 text-xs font-extrabold text-ink no-underline hover:bg-mist-panel sm:text-sm"
            >
              <StableText
                locale={locale}
                en={SITE_COPY.en.hub.backToFogapps}
                zh={SITE_COPY.zh.hub.backToFogapps}
              />
              <ArrowRightIcon className="h-4 w-4 shrink-0" />
            </a>
          </div>
        </div>

        {/* Filter bar */}
        <div className="mt-6 flex flex-col gap-2.5 border-t-2 border-ink/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-lg">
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

          <div className="font-mono text-xs font-bold text-ink-subtle">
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
        <section
          aria-label={t(locale, 'Available tools', '可用工具列表')}
          className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2"
        >
          {filteredTools.map((tool, idx) => (
            <a
              key={tool.id}
              href={tool.path}
              data-testid={`tool-card-${tool.id}`}
              onClick={(e) => handleCardClick(e, tool.path)}
              style={{ animationDelay: `${idx * 50}ms` }}
              className="neo-bento-card card-reveal group flex flex-col bg-white text-ink no-underline"
            >
              {/* Colored Cartridge Top Strip */}
              <div
                className={`flex h-10 shrink-0 items-center justify-between border-b-2 border-ink px-4 ${getAccentBg(
                  tool.accent,
                )}`}
              >
                <div className="inline-flex items-center gap-2.5">
                  {getToolIcon(tool.id)}
                  <span
                    lang="en"
                    className="border-[1.5px] border-ink bg-white px-1.5 py-0.5 font-mono text-[10.5px] font-extrabold text-ink"
                  >
                    {tool.rfcBadge}
                  </span>
                </div>
                <span lang="en" className="font-mono text-xs font-black text-ink">
                  {tool.index}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h2 className="text-lg leading-6 font-black tracking-[-0.02em] text-ink sm:text-[1.2rem]">
                  <StableText
                    locale={locale}
                    className="items-start"
                    en={tool.title.en}
                    zh={tool.title.zh}
                  />
                </h2>

                <p className="mt-2.5 flex-1 text-[14px] leading-[1.68] text-ink-muted">
                  <StableText
                    locale={locale}
                    className="items-start"
                    en={tool.shortDescription.en}
                    zh={tool.shortDescription.zh}
                  />
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {(locale === 'zh' ? tool.highlights.zh : tool.highlights.en).map((tag) => (
                    <span
                      key={tag}
                      className="border-[1.5px] border-ink bg-mist-panel px-2 py-0.5 font-mono text-[11px] font-bold text-ink"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t-2 border-ink/15 pt-4">
                  <span lang="en" className="font-mono text-xs font-bold text-ink-subtle">
                    {tool.path}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink transition-transform group-hover:translate-x-0.5">
                    <StableText
                      locale={locale}
                      en={SITE_COPY.en.hub.openTool}
                      zh={SITE_COPY.zh.hub.openTool}
                    />
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0" />
                  </span>
                </div>
              </div>
            </a>
          ))}
        </section>
      )}
    </div>
  );
}
