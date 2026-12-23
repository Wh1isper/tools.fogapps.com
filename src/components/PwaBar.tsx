import type { Locale } from '../i18n/locale';
import type { PwaSnapshot } from '../pwa/controller';
import { DownloadIcon } from './Icons';

interface PwaHeaderControlsProps {
  locale: Locale;
  snapshot: PwaSnapshot;
  onInstall: () => void;
  onToggleIosGuide: () => void;
}

export function PwaHeaderControls({
  locale,
  snapshot,
  onInstall,
  onToggleIosGuide,
}: PwaHeaderControlsProps) {
  const zh = locale === 'zh';

  if (snapshot.installState !== 'prompt-available' && snapshot.installState !== 'ios-guide') {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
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
    </div>
  );
}

interface PwaNoticeBannersProps {
  locale: Locale;
  snapshot: PwaSnapshot;
  onDismissIosGuide: () => void;
}

export function PwaNoticeBanners({
  locale,
  snapshot,
  onDismissIosGuide,
}: PwaNoticeBannersProps) {
  const zh = locale === 'zh';
  const showUpdate = snapshot.updateAvailable;
  const showIosGuide = snapshot.installState === 'ios-guide' && snapshot.iosGuideOpen;

  if (!showUpdate && !showIosGuide) {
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
                  ? '在 Safari 中点“分享”按钮 → 选择“添加到主屏幕”。安装后在联网状态下打开一次主屏应用，即可离线使用全部工具。'
                  : 'In Safari, tap Share → Add to Home Screen. After installing, open the Home Screen app once while online so all tools work offline.'}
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
      </div>
    </div>
  );
}
