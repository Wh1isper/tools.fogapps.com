import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { ShellMessages } from '../i18n/messages/en';
import { AlertIcon } from './Icons';

interface ToolLoadErrorBoundaryProps {
  messages: ShellMessages;
  isOnline: boolean;
  onRetry: () => void;
  onNavigateHome: () => void;
  children: ReactNode;
}

interface ToolLoadErrorBoundaryState {
  hasError: boolean;
}

export class ToolLoadErrorBoundary extends Component<
  ToolLoadErrorBoundaryProps,
  ToolLoadErrorBoundaryState
> {
  state: ToolLoadErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ToolLoadErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Keep error handling local; do not send telemetry.
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { messages, isOnline, onRetry, onNavigateHome } = this.props;
    const copy = messages.errorBoundary;

    return (
      <section role="alert" className="neo-hero-card mx-auto my-6 max-w-xl bg-white">
        <div
          dir="ltr"
          className="flex items-center justify-between border-b-2 border-ink bg-rose-soft px-5 py-2.5"
        >
          <span className="inline-flex items-center gap-2 font-mono text-xs font-black text-ink">
            <AlertIcon className="h-4 w-4 shrink-0" />
            {copy.badge}
          </span>
          <span lang="en" className="font-mono text-xs font-bold text-ink">
            {isOnline ? 'MODULE' : 'OFFLINE'}
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <h1 className="text-xl font-black text-ink">
            {isOnline ? copy.onlineTitle : copy.offlineTitle}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
            {isOnline ? copy.onlineBody : copy.offlineBody}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onRetry}
              className="neo-btn inline-flex h-10 cursor-pointer items-center bg-mint px-4 text-xs font-extrabold text-ink hover:bg-mint-hover"
            >
              {copy.retry}
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="neo-btn inline-flex h-10 cursor-pointer items-center bg-white px-4 text-xs font-extrabold text-ink hover:bg-mist-panel"
            >
              {copy.reload}
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="neo-btn inline-flex h-10 cursor-pointer items-center bg-mist-panel px-4 text-xs font-extrabold text-ink hover:bg-sky-soft"
            >
              {copy.backToAll}
            </button>
          </div>
        </div>
      </section>
    );
  }
}
