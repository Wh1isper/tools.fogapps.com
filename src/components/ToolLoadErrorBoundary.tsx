import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { Locale } from '../i18n/locale';
import { AlertIcon } from './Icons';

interface ToolLoadErrorBoundaryProps {
  locale: Locale;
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

    const zh = this.props.locale === 'zh';
    const { isOnline, onRetry, onNavigateHome } = this.props;

    return (
      <section role="alert" className="neo-hero-card mx-auto my-6 max-w-xl bg-white">
        <div className="flex items-center justify-between border-b-2 border-ink bg-rose-soft px-5 py-2.5">
          <span className="inline-flex items-center gap-2 font-mono text-xs font-black text-ink">
            <AlertIcon className="h-4 w-4 shrink-0" />
            {zh ? '工具加载失败' : 'TOOL LOAD FAILED'}
          </span>
          <span lang="en" className="font-mono text-xs font-bold text-ink">
            {isOnline ? 'MODULE' : 'OFFLINE'}
          </span>
        </div>
        <div className="p-5 sm:p-6">
          <h1 className="text-xl font-black text-ink">
            {isOnline
              ? zh
                ? '无法加载该工具模块'
                : 'Could not load this tool module'
              : zh
                ? '当前离线，该工具尚未缓存'
                : 'Offline — this tool is not cached yet'}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
            {isOnline
              ? zh
                ? '可能是网络波动，或站点刚发布了新版本导致旧页面引用失效。可以重试加载，或刷新页面获取最新版本。'
                : 'The request failed due to a network issue or a newly deployed version. Retry loading this tool, or reload the page to load the latest version.'
              : zh
                ? '普通访问默认按需加载。联网后可重试，或在顶部点击“准备离线”以缓存全部工具。'
                : 'Normal visits load tools on demand. Reconnect to retry, or use “Prepare offline” in the header while online to cache all tools.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onRetry}
              className="neo-btn inline-flex h-10 cursor-pointer items-center bg-mint px-4 text-xs font-extrabold text-ink hover:bg-mint-hover"
            >
              {zh ? '重试加载' : 'Retry'}
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="neo-btn inline-flex h-10 cursor-pointer items-center bg-white px-4 text-xs font-extrabold text-ink hover:bg-mist-panel"
            >
              {zh ? '刷新页面' : 'Reload page'}
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="neo-btn inline-flex h-10 cursor-pointer items-center bg-mist-panel px-4 text-xs font-extrabold text-ink hover:bg-sky-soft"
            >
              {zh ? '返回全部工具' : 'Back to All Tools'}
            </button>
          </div>
        </div>
      </section>
    );
  }
}
