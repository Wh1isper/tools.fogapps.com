import type { Locale } from '../i18n/locale';
import {
  computeProgressPercent,
  type PwaSnapshot,
} from '../pwa/controller';
import { TOOL_REGISTRY } from '../tools/registry';
import { AlertIcon, CheckIcon, DownloadIcon } from './Icons';

interface PwaHeaderControlsProps {
  locale: Locale;
  snapshot: PwaSnapshot;
  onInstall: () => void;
  onToggleIosGuide: () => void;
  onPrepareOffline: () => void;
}

export function PwaHeaderControls({
  locale,
  snapshot,
  onInstall,
  onToggleIosGuide,
  onPrepareOffline,
}: PwaHeaderControlsProps) {
  const zh = locale === 'zh';
  const percent = computeProgressPercent(snapshot.progress);
  const toolCount = TOOL_REGISTRY.length;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {!snapshot.isOnline && (
        <span
          role="status"
          className="inline-flex h-[30px] items-center border-2 border-ink bg-tangerine px-2 font-mono text-[11px] font-extrabold text-ink shadow-[2px_2px_0_#111111]"
        >
          {zh ? '离线' : 'Offline'}
        </span>
      )}

      {/* Install state is explicitly separate from offline cache readiness. */}
      {snapshot.installState === 'prompt-available' && (
        <button
          type="button"
          onClick={onInstall}
          className="neo-btn-sm inline-flex h-[30px] cursor-pointer items-center gap-1 bg-sky px-2.5 font-mono text-[11px] font-extrabold text-ink hover:bg-sky-soft"
        >
          <DownloadIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{zh ? '安装应用' : 'Install'}</span>
        </button>
      )}

      {snapshot.installState === 'ios-guide' && (
        <button
          type="button"
          aria-expanded={snapshot.iosGuideOpen}
          onClick={onToggleIosGuide}
          className="neo-btn-sm inline-flex h-[30px] cursor-pointer items-center gap-1 bg-sky-soft px-2.5 font-mono text-[11px] font-extrabold text-ink hover:bg-sky"
        >
          <span>{zh ? '安装到主屏' : 'Install (iOS)'}</span>
        </button>
      )}

      {/* Offline bundle state */}
      {snapshot.offlineState === 'idle' && (
        <button
          type="button"
          onClick={onPrepareOffline}
          title={
            zh
              ? `在后台缓存全部 ${toolCount} 个工具供离线使用（含分词器与转换器）`
              : `Cache all ${toolCount} tools for offline use (including tokenizer worker and converters)`
          }
          className="neo-btn-sm inline-flex h-[30px] cursor-pointer items-center gap-1 bg-white px-2.5 font-mono text-[11px] font-extrabold text-ink hover:bg-mint-soft"
        >
          <span>{zh ? '准备离线' : 'Prepare offline'}</span>
        </button>
      )}

      {snapshot.offlineState === 'preparing' && (
        <span
          role="status"
          aria-live="polite"
          className="inline-flex h-[30px] items-center border-2 border-ink bg-tangerine-soft px-2.5 font-mono text-[11px] font-extrabold text-ink shadow-[2px_2px_0_#111111]"
        >
          {snapshot.progress
            ? zh
              ? `准备离线 ${percent}% (${snapshot.progress.completedFiles}/${snapshot.progress.totalFiles})`
              : `Offline ${percent}% (${snapshot.progress.completedFiles}/${snapshot.progress.totalFiles})`
            : zh
              ? '准备离线…'
              : 'Preparing offline…'}
        </span>
      )}

      {snapshot.offlineState === 'ready' && (
        <span
          role="status"
          title={
            zh
              ? `全部 ${toolCount} 个工具已通过本地缓存校验；JWT 远程 JWKS 拉取仍需联网`
              : `All ${toolCount} tools verified in local cache; remote JWKS URL fetch in JWT still requires network`
          }
          className="inline-flex h-[30px] items-center gap-1 border-2 border-ink bg-mint px-2.5 font-mono text-[11px] font-extrabold text-ink shadow-[2px_2px_0_#111111]"
        >
          <CheckIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{zh ? '离线就绪' : 'Offline ready'}</span>
        </span>
      )}

      {snapshot.offlineState === 'error' && (
        <button
          type="button"
          onClick={onPrepareOffline}
          title={snapshot.errorMessage ?? undefined}
          className="neo-btn-sm inline-flex h-[30px] cursor-pointer items-center gap-1 bg-rose-soft px-2.5 font-mono text-[11px] font-extrabold text-ink hover:bg-tangerine-soft"
        >
          <AlertIcon className="h-3.5 w-3.5 shrink-0" />
          <span>
            {snapshot.errorReason === 'version-mismatch'
              ? zh
                ? '需更新后重试'
                : 'Update & retry'
              : zh
                ? '离线失败·重试'
                : 'Offline failed · Retry'}
          </span>
        </button>
      )}
    </div>
  );
}

interface PwaNoticeBannersProps {
  locale: Locale;
  snapshot: PwaSnapshot;
  onDismissIosGuide: () => void;
  onRetryOffline: () => void;
}

export function PwaNoticeBanners({
  locale,
  snapshot,
  onDismissIosGuide,
  onRetryOffline,
}: PwaNoticeBannersProps) {
  const zh = locale === 'zh';
  const showUpdate = snapshot.updateAvailable;
  const showIosGuide = snapshot.installState === 'ios-guide' && snapshot.iosGuideOpen;
  const showOfflineError = snapshot.offlineState === 'error';

  if (!showUpdate && !showIosGuide && !showOfflineError) {
    return null;
  }

  return (
    <div className="safe-x w-full">
      <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-2 px-4 pt-3 sm:px-6 lg:px-8">
      {showUpdate && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 border-2 border-ink bg-mint-soft px-3.5 py-2 text-xs text-ink shadow-[3px_3px_0_#111111]"
        >
          <p className="m-0 font-bold">
            {zh
              ? '新版本已就绪，不会打断当前输入。请先保存工作，关闭全部 tools.fogapps.com 窗口/标签页后重新打开以完成更新。'
              : 'A new version is ready without interrupting your work. Save your work, close all tools.fogapps.com tabs or windows, and reopen to update.'}
          </p>
        </div>
      )}

      {showIosGuide && (
        <div
          role="region"
          aria-label={zh ? 'iOS 安装指引' : 'iOS install guide'}
          className="flex flex-wrap items-start justify-between gap-3 border-2 border-ink bg-sky-soft px-3.5 py-2.5 text-xs text-ink shadow-[3px_3px_0_#111111]"
        >
          <div className="min-w-0 flex-1">
            <p className="m-0 font-black">
              {zh ? '在 iPhone / iPad 上安装为独立应用' : 'Install as a standalone app on iOS'}
            </p>
            <p className="mt-1 mb-0 leading-relaxed text-ink-muted">
              {zh
                ? '在 Safari 中点“分享”按钮 → 选择“添加到主屏幕”。安装后请先在联网状态下打开一次主屏应用，等待顶部显示“离线就绪”后再离线使用全部工具。'
                : 'In Safari, tap Share → Add to Home Screen. After installing, open the Home Screen app once while online and wait for “Offline ready” before using all tools offline.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onDismissIosGuide}
            className="neo-btn-sm shrink-0 cursor-pointer bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-ink"
          >
            {zh ? '知道了' : 'Close'}
          </button>
        </div>
      )}

      {showOfflineError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-2 border-ink bg-rose-soft px-3.5 py-2 text-xs text-ink shadow-[3px_3px_0_#111111]"
        >
          <p className="m-0 font-bold">
            {snapshot.errorReason === 'version-mismatch'
              ? zh
                ? '站点刚发布了新版本，当前页面无法补齐旧版离线包。请先保存工作，关闭全部标签页并重开（或刷新当前页）后再试。'
                : 'A newer version was deployed while preparing offline files. Save your work, reopen/reload the site, and retry.'
              : snapshot.errorReason === 'storage'
                ? zh
                  ? '本地离线缓存不完整或存储受限，当前仍可正常在线使用。'
                  : 'Offline cache is incomplete or storage is restricted. Online tools remain available.'
                : zh
                  ? '离线资源下载未完成，未标记为离线就绪。网络恢复后可点击重试。'
                  : 'Offline download did not complete and is not marked ready. Retry once online.'}
          </p>
          <button
            type="button"
            onClick={onRetryOffline}
            className="neo-btn-sm shrink-0 cursor-pointer bg-white px-2.5 py-1 font-mono text-[11px] font-extrabold text-ink"
          >
            {zh ? '重试' : 'Retry'}
          </button>
        </div>
      )}
      </div>
    </div>
  );
}
