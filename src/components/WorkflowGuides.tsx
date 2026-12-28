import type { LocaleId } from '../i18n/locale';
import type { AppMessages, ShellMessages } from '../i18n/messages/en';
import type { ToolId } from '../tools/registry';
import { ToolLink } from './ToolLink';
import { JWT_TASKS, TOOL_GUIDES, WORKFLOW_ID, WORKFLOW_TOOLS, type GuideToolId } from '../tools/guides';

const panel = 'neo-panel min-w-0 bg-white p-4 sm:p-6';
const link = 'font-extrabold text-ink underline decoration-ink/45 underline-offset-4 hover:decoration-ink';

interface GuideContext {
  locale: LocaleId;
  onNavigate?: (tool: ToolId) => void;
}

export function DebugWorkflow({ locale, messages, onNavigate }: GuideContext & { messages: ShellMessages }) {
  const copy = messages.guides;
  return (
    <section id={WORKFLOW_ID} aria-labelledby="llm-api-debugging-title" className={panel}>
      <h2 id="llm-api-debugging-title" className="text-xl font-black">{copy.workflowTitle}</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {WORKFLOW_TOOLS.map((tool) => (
          <li
            key={tool}
            className={`min-w-0 border-s-4 border-mint bg-mist-panel px-3 py-2 text-sm ${tool === 'prompt-diff' ? 'md:col-span-2' : ''}`}
          >
            <ToolLink locale={locale} tool={tool} onNavigate={onNavigate} className={link}>{messages.tools[tool].title}</ToolLink>
            <p className="mt-1 leading-relaxed text-ink-muted">{copy.tools[tool].task}</p>
            {tool === 'prompt-diff' && (
              <ToolLink locale={locale} tool="tokenizer" onNavigate={onNavigate} className={`mt-1 inline-block ${link}`}>
                {copy.inspectTokens}
              </ToolLink>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ToolGuide({ locale, messages, tool, onNavigate }: GuideContext & {
  messages: AppMessages;
  tool: GuideToolId;
}) {
  const copy = messages.guides;
  const guide = TOOL_GUIDES[tool];
  const prose = copy.tools[tool];
  const exampleClass = 'min-w-0 border-2 border-ink/20 bg-mist-panel p-3';
  const codeClass = 'mt-2 max-h-60 overflow-auto whitespace-pre-wrap break-all font-mono text-xs';
  return (
    <section id="workbench-guide" aria-labelledby="workbench-guide-title" className={`mt-6 ${panel}`}>
      <h2 id="workbench-guide-title" className="text-xl font-black">{copy.referenceTitle}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{prose.task}</p>
      {tool === 'jwt' && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {JWT_TASKS.map((task) => (
            <a key={task} href={`#jwt-${task}`} className={link}>{messages.workbenches.jwt.tabs[task]}</a>
          ))}
        </div>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className={exampleClass}>
          <h3 className="text-sm font-black">{copy.sampleInput}</h3>
          <pre dir="ltr" data-guide-example="input" className={codeClass}><code>{guide.input}</code></pre>
        </div>
        <div className={exampleClass}>
          <h3 className="text-sm font-black">{copy.visibleOutput}</h3>
          <pre dir="ltr" data-guide-example="output" className={codeClass}><code>{guide.output}</code></pre>
        </div>
      </div>
      <h3 className="mt-4 text-sm font-black">{copy.scopeTitle}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{copy.local} {prose.scope}</p>
      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{copy.offline}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t-2 border-ink/15 pt-3 text-sm">
        <h3 className="font-black">{copy.nextTools}</h3>
        {guide.next.map((other) => (
          <ToolLink key={other} locale={locale} tool={other} onNavigate={onNavigate} className={link}>{messages.tools[other].title}</ToolLink>
        ))}
      </div>
    </section>
  );
}
