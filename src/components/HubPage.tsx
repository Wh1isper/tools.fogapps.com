import { useMemo, useState, type MouseEvent } from 'react';
import { buildToolsPath, interpolate, type LocaleId } from '../i18n/locale';
import type { ShellMessages } from '../i18n/messages/en';
import {
  TOOL_CATEGORIES,
  TOOL_REGISTRY,
  type ToolAccent,
  type ToolDefinition,
  type ToolId,
} from '../tools/registry';
import { ArrowRightIcon, PixelStarIcon, SearchIcon } from './Icons';
import { DebugWorkflow } from './WorkflowGuides';

interface HubPageProps {
  locale: LocaleId;
  messages: ShellMessages;
  favorites: readonly ToolId[];
  recents: readonly ToolId[];
  onToggleFavorite: (id: ToolId) => void;
  onNavigate: (toolId: ToolId) => void;
}

const TOOL_BY_ID = new Map<ToolId, ToolDefinition>(TOOL_REGISTRY.map((tool) => [tool.id, tool]));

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

export function HubPage({
  locale,
  messages,
  favorites,
  recents,
  onToggleFavorite,
  onNavigate,
}: HubPageProps) {
  const [query, setQuery] = useState('');
  const copy = messages.hub;
  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const favoriteTools = useMemo(
    () =>
      favorites
        .map((id) => TOOL_BY_ID.get(id))
        .filter((tool): tool is ToolDefinition => tool !== undefined),
    [favorites],
  );

  const recentTools = useMemo(
    () =>
      recents
        .map((id) => TOOL_BY_ID.get(id))
        .filter((tool): tool is ToolDefinition => tool !== undefined),
    [recents],
  );

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return TOOL_REGISTRY;
    }
    return TOOL_REGISTRY.filter((tool) => {
      const toolCopy = messages.tools[tool.id];
      const haystack = [
        tool.id,
        tool.index,
        tool.rfcBadge,
        messages.categories[tool.category],
        toolCopy.title,
        toolCopy.navLabel,
        toolCopy.shortDescription,
        ...toolCopy.highlights,
        ...toolCopy.searchTerms,
        ...tool.keywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [messages, query]);

  function handleCardClick(e: MouseEvent<HTMLAnchorElement>, toolId: ToolId) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(toolId);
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
            <SearchIcon className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.filterPlaceholder}
              aria-label={copy.filterPlaceholder}
              className={`neo-input h-10 w-full ps-9 font-mono text-xs text-ink placeholder:text-ink-subtle sm:text-[13px] ${
                query ? 'pe-16' : 'pe-3'
              }`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 end-2 -translate-y-1/2 cursor-pointer border border-ink bg-mist-panel px-2 py-0.5 font-mono text-[11px] font-bold text-ink hover:bg-mint/40"
              >
                {copy.filterClear}
              </button>
            )}
          </div>

          <div
            aria-live="polite"
            className="font-mono text-xs font-bold text-ink-subtle lg:text-end"
          >
            {interpolate(copy.countLabel, {
              shown: filteredTools.length,
              total: TOOL_REGISTRY.length,
            })}
          </div>
        </div>
      </section>

      {/* Quick Access: Favorites & Recents (ID-only local preferences) */}
      {!query.trim() && (favoriteTools.length > 0 || recentTools.length > 0) && (
        <section
          aria-label={copy.quickAccess}
          className="neo-panel flex flex-col gap-3 bg-white p-4"
        >
          {favoriteTools.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-black tracking-wide text-ink-subtle uppercase">
                {copy.favorites}
              </span>
              {favoriteTools.map((tool) => (
                <a
                  key={tool.id}
                  href={buildToolsPath(locale, tool.id)}
                  onClick={(e) => handleCardClick(e, tool.id)}
                  className="neo-btn-sm inline-flex h-8 items-center gap-1.5 bg-mint-soft px-2.5 text-xs font-extrabold text-ink no-underline hover:bg-mint"
                >
                  <PixelStarIcon filled className="h-3 w-3 shrink-0" />
                  <span>{messages.tools[tool.id].navLabel}</span>
                </a>
              ))}
            </div>
          )}

          {recentTools.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-black tracking-wide text-ink-subtle uppercase">
                {copy.recent}
              </span>
              {recentTools.map((tool) => (
                <a
                  key={tool.id}
                  href={buildToolsPath(locale, tool.id)}
                  onClick={(e) => handleCardClick(e, tool.id)}
                  className="neo-btn-sm inline-flex h-8 items-center gap-1.5 bg-mist-panel px-2.5 text-xs font-bold text-ink no-underline hover:bg-sky-soft"
                >
                  <span>{messages.tools[tool.id].navLabel}</span>
                </a>
              ))}
            </div>
          )}
        </section>
      )}

      {!query.trim() && <DebugWorkflow locale={locale} messages={messages} onNavigate={onNavigate} />}

      {/* Declarative Bento Tool Grid */}
      {filteredTools.length === 0 ? (
        <div className="neo-panel bg-white p-8 text-center">
          <p className="text-sm font-bold text-ink-muted">{copy.noMatches}</p>
        </div>
      ) : (
        <div aria-label={copy.availableTools} className="flex flex-col gap-5">
          {TOOL_CATEGORIES.map((category) => {
            const tools = filteredTools.filter((tool) => tool.category === category);
            if (!tools.length) return null;
            return (
              <section key={category}>
                <h2 className="mb-3 text-lg font-black">{messages.categories[category]}</h2>
                <div
                  className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${tools.length === 3 ? 'lg:grid-cols-3' : ''}`}
                >
                  {tools.map((tool, idx) => {
                    const toolCopy = messages.tools[tool.id];
                    const toolHref = buildToolsPath(locale, tool.id);
                    const isFavorite = favoriteSet.has(tool.id);
                    const favoriteLabel = interpolate(
                      isFavorite ? copy.removeFavorite : copy.addFavorite,
                      { tool: toolCopy.title },
                    );

                    return (
                      <article
                        key={tool.id}
                        data-testid={`tool-card-${tool.id}`}
                        style={{ animationDelay: `${idx * 50}ms` }}
                        className="neo-bento-card card-reveal group relative flex flex-col bg-white text-ink"
                      >
                        <div
                          dir="ltr"
                          className={`flex items-center justify-between border-b-2 border-ink px-4 py-1.5 font-mono text-xs font-bold ${getAccentBg(tool.accent)}`}
                        >
                          <span lang="en">{tool.rfcBadge}</span>
                          <div className="flex items-center gap-2">
                            <span lang="en" className="inline-flex items-center gap-1.5">
                              {tool.path}
                              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </span>
                            <button
                              type="button"
                              aria-pressed={isFavorite}
                              aria-label={favoriteLabel}
                              title={favoriteLabel}
                              onClick={() => onToggleFavorite(tool.id)}
                              className="relative z-10 inline-flex h-6 w-6 cursor-pointer items-center justify-center border border-ink bg-white hover:bg-mist-panel"
                            >
                              <PixelStarIcon filled={isFavorite} className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="p-4">
                          <h3 className="text-lg leading-6 font-black tracking-tight">
                            <a
                              href={toolHref}
                              onClick={(e) => handleCardClick(e, tool.id)}
                              className="text-ink no-underline after:absolute after:inset-0 focus-visible:outline-offset-4"
                            >
                              {toolCopy.title}
                            </a>
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                            {toolCopy.shortDescription}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
