import type { ShellMessages } from '../i18n/messages/en';
import type { PwaSnapshot } from '../pwa/controller';
import { DownloadIcon } from './Icons';

interface PwaHeaderControlsProps {
  messages: ShellMessages;
  snapshot: PwaSnapshot;
  onInstall: () => void;
  onToggleIosGuide: () => void;
}

export function PwaHeaderControls({
  messages,
  snapshot,
  onInstall,
  onToggleIosGuide,
}: PwaHeaderControlsProps) {
  if (snapshot.installState !== 'prompt-available' && snapshot.installState !== 'ios-guide') {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {snapshot.installState === 'prompt-available' && (
        <button
          type="button"
          onClick={onInstall}
          className="neo-btn-sm inline-flex h-[30px] shrink-0 cursor-pointer items-center gap-1 bg-sky px-2.5 font-mono text-[11px] font-extrabold whitespace-nowrap text-ink hover:bg-sky-soft"
        >
          <DownloadIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{messages.pwa.install}</span>
        </button>
      )}

      {snapshot.installState === 'ios-guide' && (
        <button
          type="button"
          aria-expanded={snapshot.iosGuideOpen}
          onClick={onToggleIosGuide}
          className="neo-btn-sm inline-flex h-[30px] shrink-0 cursor-pointer items-center gap-1 bg-sky-soft px-2.5 font-mono text-[11px] font-extrabold whitespace-nowrap text-ink hover:bg-sky"
        >
          <span>{messages.pwa.installIos}</span>
        </button>
      )}
    </div>
  );
}

interface PwaNoticeBannersProps {
  messages: ShellMessages;
  snapshot: PwaSnapshot;
  onDismissIosGuide: () => void;
}

export function PwaNoticeBanners({
  messages,
  snapshot,
  onDismissIosGuide,
}: PwaNoticeBannersProps) {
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
            <p className="m-0 font-bold">{messages.pwa.updateReady}</p>
          </div>
        )}

        {showIosGuide && (
          <div
            role="region"
            aria-label={messages.pwa.iosGuideRegion}
            className="flex flex-wrap items-start justify-between gap-3 border-2 border-ink bg-sky-soft px-3.5 py-2.5 text-xs text-ink shadow-[3px_3px_0_#111111]"
          >
            <div className="min-w-0 flex-1">
              <p className="m-0 font-black">{messages.pwa.iosGuideTitle}</p>
              <p className="mt-1 mb-0 leading-relaxed text-ink-muted">
                {messages.pwa.iosGuideBody}
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissIosGuide}
              className="neo-btn-sm shrink-0 cursor-pointer bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-ink"
            >
              {messages.pwa.close}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
