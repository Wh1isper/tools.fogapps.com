import {
  SUPPORTED_LOCALES,
  buildToolsPath,
  type LocaleId,
} from '../i18n/locale';
import type { ShellMessages } from '../i18n/messages/en';
import { TOOL_REGISTRY, type ToolId } from '../tools/registry';

export const SITE_ORIGIN = 'https://tools.fogapps.com';
export const FOGAPPS_ORIGIN = 'https://fogapps.com';
export const BLOG_URL = 'https://blog.wh1isper.top/';
export const SITEMAP_URL = `${SITE_ORIGIN}/sitemap.xml`;
export const OFFLINE_SHELL_URL = '/offline-shell';

export interface AlternateLink {
  hreflang: string;
  href: string;
}

export interface PublicRoute {
  locale: LocaleId;
  toolId: ToolId | null;
  path: string;
  /** Output file relative to dist/, using flat HTML (never <locale>/index.html or en.html). */
  file: string;
}

export interface PageSeoMeta {
  canonicalUrl: string | null;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  twitterTitle: string;
  twitterDescription: string;
  alternates: readonly AlternateLink[];
  robots: string | null;
}

export function buildCanonicalUrl(locale: LocaleId, toolId: ToolId | null): string {
  return `${SITE_ORIGIN}${buildToolsPath(locale, toolId)}`;
}

/**
 * Returns the reciprocal 16 locale hreflang alternates plus x-default pointing to
 * the unprefixed English version of the exact same route.
 */
export function getAlternateLinks(toolId: ToolId | null): readonly AlternateLink[] {
  return [
    ...SUPPORTED_LOCALES.map((entry) => ({
      hreflang: entry.hreflang,
      href: buildCanonicalUrl(entry.id, toolId),
    })),
    {
      hreflang: 'x-default',
      href: buildCanonicalUrl('en', toolId),
    },
  ];
}

/**
 * All 16 * 13 = 208 canonical public routes (16 locales x [hub + 12 tools]).
 */
export function getPublicRoutes(): readonly PublicRoute[] {
  const routes: PublicRoute[] = [];
  for (const entry of SUPPORTED_LOCALES) {
    routes.push({
      locale: entry.id,
      toolId: null,
      path: buildToolsPath(entry.id, null),
      file: entry.id === 'en' ? 'index.html' : `${entry.id}.html`,
    });
    for (const tool of TOOL_REGISTRY) {
      routes.push({
        locale: entry.id,
        toolId: tool.id,
        path: buildToolsPath(entry.id, tool.id),
        file: entry.id === 'en' ? `${tool.id}.html` : `${entry.id}/${tool.id}.html`,
      });
    }
  }
  return routes;
}

export function getPublicPaths(): readonly string[] {
  return getPublicRoutes().map((route) => route.path);
}

export function getPublicUrls(): readonly string[] {
  return getPublicRoutes().map((route) => `${SITE_ORIGIN}${route.path}`);
}

export function getPageSeo(
  routeKind: 'hub' | 'tool' | 'not-found',
  toolId: ToolId | null,
  locale: LocaleId,
  messages: ShellMessages,
): PageSeoMeta {
  if (routeKind === 'hub') {
    return {
      canonicalUrl: buildCanonicalUrl(locale, null),
      title: messages.seo.siteTitle,
      description: messages.seo.siteDescription,
      ogTitle: messages.seo.ogTitle,
      ogDescription: messages.seo.ogDescription,
      twitterTitle: messages.seo.ogTitle,
      twitterDescription: messages.seo.twitterDescription,
      alternates: getAlternateLinks(null),
      robots: null,
    };
  }

  if (routeKind === 'tool' && toolId) {
    const toolCopy = messages.tools[toolId];
    return {
      canonicalUrl: buildCanonicalUrl(locale, toolId),
      title: toolCopy.metaTitle,
      description: toolCopy.metaDescription,
      ogTitle: toolCopy.metaTitle,
      ogDescription: toolCopy.metaDescription,
      twitterTitle: toolCopy.metaTitle,
      twitterDescription: toolCopy.metaDescription,
      alternates: getAlternateLinks(toolId),
      robots: null,
    };
  }

  return {
    canonicalUrl: null,
    title: messages.notFound.metaTitle,
    description: messages.notFound.description,
    ogTitle: messages.notFound.metaTitle,
    ogDescription: messages.notFound.description,
    twitterTitle: messages.notFound.metaTitle,
    twitterDescription: messages.notFound.description,
    alternates: [],
    robots: 'noindex',
  };
}
