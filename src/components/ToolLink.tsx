import type { ReactNode } from 'react';
import { buildToolsPath, type LocaleId } from '../i18n/locale';
import type { ToolId } from '../tools/registry';

/** Keep a canonical href and preserve the active locale on in-app clicks. */
export function ToolLink({ locale, tool, onNavigate, className, children }: {
  locale: LocaleId;
  tool: ToolId;
  onNavigate?: (tool: ToolId) => void;
  className: string;
  children: ReactNode;
}) {
  return (
    <a
      href={buildToolsPath(locale, tool)}
      className={className}
      onClick={onNavigate ? (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onNavigate(tool);
      } : undefined}
    >
      {children}
    </a>
  );
}
