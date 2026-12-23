import type { ClientToSwMessage, OfflineAuditResult, SwToClientMessage } from './types';

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type InstallState = 'standalone' | 'prompt-available' | 'ios-guide' | 'unavailable';

export type OfflineState = 'unsupported' | 'idle' | 'preparing' | 'ready' | 'error';

export type OfflineErrorReason = 'version-mismatch' | 'network' | 'storage';

export interface OfflineProgress {
  completedFiles: number;
  totalFiles: number;
  completedBytes: number;
  totalBytes: number;
}

export interface PwaSnapshot {
  installState: InstallState;
  offlineState: OfflineState;
  isOnline: boolean;
  updateAvailable: boolean;
  progress: OfflineProgress | null;
  activeVersion: string | null;
  errorReason: OfflineErrorReason | null;
  errorMessage: string | null;
  iosGuideOpen: boolean;
}

export interface SwWorkerLike {
  state: ServiceWorkerState;
  postMessage(message: unknown, transfer?: Transferable[]): void;
  addEventListener(type: 'statechange', listener: () => void): void;
  removeEventListener(type: 'statechange', listener: () => void): void;
}

export interface SwRegistrationLike {
  readonly installing: SwWorkerLike | null;
  readonly waiting: SwWorkerLike | null;
  readonly active: SwWorkerLike | null;
  update(): Promise<void>;
  addEventListener(type: 'updatefound', listener: () => void): void;
}

export interface SwContainerLike {
  readonly controller: SwWorkerLike | null;
  register(scriptURL: string, options?: RegistrationOptions): Promise<SwRegistrationLike>;
  getRegistration(clientURL?: string): Promise<SwRegistrationLike | undefined>;
  addEventListener(type: 'message', listener: (event: MessageEvent) => void): void;
  addEventListener(type: 'controllerchange', listener: () => void): void;
  removeEventListener(type: 'message', listener: (event: MessageEvent) => void): void;
  removeEventListener(type: 'controllerchange', listener: () => void): void;
}

export interface PwaRuntimeEnv {
  isProduction: boolean;
  isSecureContext: boolean;
  isStandalone: () => boolean;
  isIosDevice: () => boolean;
  isOnline: () => boolean;
  getServiceWorkerContainer: () => SwContainerLike | null;
  hasCaches: () => boolean;
  addWindowListener: (type: string, listener: EventListener) => void;
  removeWindowListener: (type: string, listener: EventListener) => void;
  createMessageChannel: () => MessageChannel;
  readOfflineOptIn: () => boolean;
  persistOfflineOptIn: () => void;
  queryTimeoutMs?: number;
  repairTimeoutMs?: number;
}

export function detectStandaloneMode(win: Window = window): boolean {
  try {
    if (
      typeof win.matchMedia === 'function' &&
      win.matchMedia('(display-mode: standalone)').matches
    ) {
      return true;
    }
  } catch {
    // Ignore matchMedia errors
  }
  try {
    const nav = win.navigator as Navigator & { standalone?: boolean };
    return nav.standalone === true;
  } catch {
    return false;
  }
}

export function detectIosDevice(nav: Navigator = navigator): boolean {
  try {
    const ua = nav.userAgent || '';
    const platform = nav.platform || '';
    const maxTouchPoints = typeof nav.maxTouchPoints === 'number' ? nav.maxTouchPoints : 0;
    return /iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
  } catch {
    return false;
  }
}

export function computeProgressPercent(progress: OfflineProgress | null): number {
  if (!progress) return 0;
  if (progress.totalBytes > 0) {
    return Math.min(
      100,
      Math.max(0, Math.round((progress.completedBytes / progress.totalBytes) * 100)),
    );
  }
  if (progress.totalFiles > 0) {
    return Math.min(
      100,
      Math.max(0, Math.round((progress.completedFiles / progress.totalFiles) * 100)),
    );
  }
  return 0;
}

function progressFromAudit(audit: OfflineAuditResult): OfflineProgress {
  return {
    completedFiles: audit.cachedFiles,
    totalFiles: audit.totalFiles,
    completedBytes: audit.cachedBytes,
    totalBytes: audit.totalBytes,
  };
}

function hasWaitingUpdate(reg: SwRegistrationLike): boolean {
  return Boolean(reg.active && reg.waiting && reg.waiting !== reg.active);
}

export class PwaController {
  private readonly env: PwaRuntimeEnv;
  private readonly listeners = new Set<() => void>();
  private readonly trackedRegistrations = new WeakSet<SwRegistrationLike>();
  private readonly trackedWorkers = new WeakSet<SwWorkerLike>();
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private initialized = false;
  private inFlightPrepare: Promise<void> | null = null;
  private lastSwError: { reason: OfflineErrorReason; message: string } | null = null;
  private snapshot: PwaSnapshot;

  private readonly onBeforeInstallPrompt: EventListener;
  private readonly onAppInstalled: EventListener;
  private readonly onOnline: EventListener;
  private readonly onOffline: EventListener;
  private readonly onSwMessage: (event: MessageEvent) => void;
  private readonly onControllerChange: () => void;

  constructor(env: PwaRuntimeEnv) {
    this.env = env;

    const standalone = this.safeRead(() => env.isStandalone(), false);
    const ios = this.safeRead(() => env.isIosDevice(), false);
    const online = this.safeRead(() => env.isOnline(), true);
    const swSupported = this.isSwSupported();

    this.snapshot = {
      installState: standalone ? 'standalone' : ios ? 'ios-guide' : 'unavailable',
      offlineState: swSupported ? 'idle' : 'unsupported',
      isOnline: online,
      updateAvailable: false,
      progress: null,
      activeVersion: null,
      errorReason: null,
      errorMessage: null,
      iosGuideOpen: false,
    };

    this.onBeforeInstallPrompt = (event) => {
      event.preventDefault();
      this.deferredPrompt = event as BeforeInstallPromptEvent;
      if (!this.safeRead(() => this.env.isStandalone(), false)) {
        this.update({ installState: 'prompt-available' });
      }
    };

    this.onAppInstalled = () => {
      this.deferredPrompt = null;
      this.env.persistOfflineOptIn();
      this.update({
        installState: 'standalone',
        iosGuideOpen: false,
      });
      void this.prepareOffline();
    };

    this.onOnline = () => {
      this.update({ isOnline: true });
    };

    this.onOffline = () => {
      this.update({ isOnline: false });
    };

    this.onSwMessage = (event) => {
      this.handleSwMessage(event.data as SwToClientMessage | null | undefined);
    };

    // Another tab may have installed and claimed this page. Quietly audit the
    // new controller without reloading or disturbing any in-progress draft.
    this.onControllerChange = () => {
      if (this.inFlightPrepare) {
        return;
      }
      void this.inspectExistingRegistration();
    };
  }

  private safeRead<T>(fn: () => T, fallback: T): T {
    try {
      return fn();
    } catch {
      return fallback;
    }
  }

  private getSwContainer(): SwContainerLike | null {
    return this.safeRead(() => this.env.getServiceWorkerContainer(), null);
  }

  private isSwSupported(): boolean {
    return (
      this.env.isProduction &&
      this.env.isSecureContext &&
      this.getSwContainer() !== null &&
      this.safeRead(() => this.env.hasCaches(), false)
    );
  }

  getSnapshot = (): PwaSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private update(patch: Partial<PwaSnapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) {
      listener();
    }
  }

  private syncUpdateAvailable(reg: SwRegistrationLike): void {
    const waiting = hasWaitingUpdate(reg);
    if (waiting !== this.snapshot.updateAvailable) {
      this.update({ updateAvailable: waiting });
    }
  }

  private applyAuditResult(
    audit: OfflineAuditResult | null,
    fallback: { reason: OfflineErrorReason; message: string },
  ): void {
    if (!audit) {
      this.update({
        offlineState: 'error',
        errorReason: this.lastSwError?.reason ?? fallback.reason,
        errorMessage: this.lastSwError?.message ?? fallback.message,
      });
      return;
    }

    if (audit.ready) {
      this.update({
        offlineState: 'ready',
        activeVersion: audit.version,
        progress: progressFromAudit(audit),
        errorReason: null,
        errorMessage: null,
      });
      return;
    }

    const reason = this.lastSwError?.reason ?? fallback.reason;
    const message =
      this.lastSwError?.message ?? `${audit.missingCount} offline files are missing from cache.`;
    this.update({
      offlineState: 'error',
      activeVersion: audit.version,
      progress: progressFromAudit(audit),
      errorReason: reason,
      errorMessage: message,
    });
  }

  init(): void {
    if (this.initialized) {
      return;
    }
    this.initialized = true;

    this.env.addWindowListener('beforeinstallprompt', this.onBeforeInstallPrompt);
    this.env.addWindowListener('appinstalled', this.onAppInstalled);
    this.env.addWindowListener('online', this.onOnline);
    this.env.addWindowListener('offline', this.onOffline);

    if (!this.isSwSupported()) {
      return;
    }

    const container = this.getSwContainer();
    container?.addEventListener('message', this.onSwMessage);
    container?.addEventListener('controllerchange', this.onControllerChange);

    if (
      this.safeRead(() => this.env.isStandalone(), false) ||
      this.safeRead(() => this.env.readOfflineOptIn(), false)
    ) {
      void this.prepareOffline();
      return;
    }

    // Normal visit: do NOT register a new SW; only inspect if one already exists.
    void this.inspectExistingRegistration();
  }

  dispose(): void {
    if (!this.initialized) {
      return;
    }
    this.initialized = false;
    this.env.removeWindowListener('beforeinstallprompt', this.onBeforeInstallPrompt);
    this.env.removeWindowListener('appinstalled', this.onAppInstalled);
    this.env.removeWindowListener('online', this.onOnline);
    this.env.removeWindowListener('offline', this.onOffline);
    const container = this.getSwContainer();
    container?.removeEventListener('message', this.onSwMessage);
    container?.removeEventListener('controllerchange', this.onControllerChange);
  }

  setIosGuideOpen(open: boolean): void {
    this.update({ iosGuideOpen: open });
  }

  async promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (!this.deferredPrompt) {
      return 'unavailable';
    }
    const promptEvent = this.deferredPrompt;
    this.deferredPrompt = null;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === 'accepted') {
        this.env.persistOfflineOptIn();
        this.update({ installState: 'standalone' });
        void this.prepareOffline();
      } else {
        this.update({
          installState: this.safeRead(() => this.env.isIosDevice(), false)
            ? 'ios-guide'
            : 'unavailable',
        });
      }
      return choice.outcome;
    } catch {
      this.update({
        installState: this.safeRead(() => this.env.isIosDevice(), false)
          ? 'ios-guide'
          : 'unavailable',
      });
      return 'unavailable';
    }
  }

  prepareOffline(): Promise<void> {
    if (!this.isSwSupported()) {
      this.update({ offlineState: 'unsupported' });
      return Promise.resolve();
    }

    this.env.persistOfflineOptIn();

    if (this.inFlightPrepare) {
      return this.inFlightPrepare;
    }

    this.inFlightPrepare = this.runPrepareOffline().finally(() => {
      this.inFlightPrepare = null;
    });
    return this.inFlightPrepare;
  }

  private async inspectExistingRegistration(): Promise<void> {
    const container = this.getSwContainer();
    if (!container) return;

    try {
      const existing = await container.getRegistration('/');
      if (existing) {
        this.observeRegistration(existing);
        const active = existing.active ?? container.controller;
        if (active) {
          const audit = await this.queryWorker(active, { type: 'GET_OFFLINE_STATUS' });
          this.syncUpdateAvailable(existing);
          this.applyAuditResult(audit, {
            reason: 'storage',
            message: 'Could not verify offline cache status.',
          });
        }
        return;
      }

      if (container.controller) {
        const audit = await this.queryWorker(container.controller, { type: 'GET_OFFLINE_STATUS' });
        this.applyAuditResult(audit, {
          reason: 'storage',
          message: 'Could not verify offline cache status.',
        });
      }
    } catch {
      // Ignore restricted storage or SW inspection errors; normal online browsing continues.
    }
  }

  private async runPrepareOffline(): Promise<void> {
    const container = this.getSwContainer();
    if (!container) {
      this.update({ offlineState: 'unsupported' });
      return;
    }

    this.lastSwError = null;
    this.update({
      offlineState: 'preparing',
      errorReason: null,
      errorMessage: null,
    });

    let reg: SwRegistrationLike;
    try {
      reg = await container.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Service worker registration failed.';
      const isStorageError = /security|quota|denied|storage/i.test(message);
      this.update({
        offlineState: 'error',
        errorReason: isStorageError ? 'storage' : 'network',
        errorMessage: message,
      });
      return;
    }

    // Observe updatefound, existing waiting, and any installing worker BEFORE awaiting.
    this.observeRegistration(reg);

    // First-time install (no active worker yet)
    if (reg.installing && !reg.active) {
      const installingWorker = reg.installing;
      const outcome = await this.waitForFirstInstall(installingWorker);
      this.syncUpdateAvailable(reg);

      if (outcome !== 'activated') {
        const failure = this.lastSwError ?? {
          reason: 'network' as const,
          message: 'Offline bundle download did not complete.',
        };
        this.update({
          offlineState: 'error',
          errorReason: failure.reason,
          errorMessage: failure.message,
        });
        return;
      }

      const active = reg.active ?? container.controller ?? installingWorker;
      const audit = await this.queryWorker(active, { type: 'GET_OFFLINE_STATUS' });
      this.syncUpdateAvailable(reg);
      this.applyAuditResult(audit, {
        reason: 'network',
        message: 'Could not verify offline cache status.',
      });
      return;
    }

    // Active worker already exists: audit real cache storage, repair if missing, and check updates.
    if (reg.active) {
      let audit = await this.queryWorker(reg.active, { type: 'GET_OFFLINE_STATUS' });
      this.syncUpdateAvailable(reg);

      if (!audit || !audit.ready) {
        audit = await this.queryWorker(reg.active, { type: 'REPAIR_OFFLINE_CACHE' });
        this.syncUpdateAvailable(reg);
      }

      this.applyAuditResult(audit, {
        reason: 'network',
        message: 'Offline cache is incomplete.',
      });

      if (this.safeRead(() => this.env.isOnline(), true)) {
        void reg.update().catch(() => {});
      }
      return;
    }

    this.update({ offlineState: 'idle' });
  }

  private observeRegistration(reg: SwRegistrationLike): void {
    this.syncUpdateAvailable(reg);

    if (reg.installing) {
      this.trackWorkerState(reg, reg.installing);
    }

    if (this.trackedRegistrations.has(reg)) {
      return;
    }
    this.trackedRegistrations.add(reg);
    reg.addEventListener('updatefound', () => {
      this.syncUpdateAvailable(reg);
      if (reg.installing) {
        this.trackWorkerState(reg, reg.installing);
      }
    });
  }

  private trackWorkerState(reg: SwRegistrationLike, worker: SwWorkerLike): void {
    if (this.trackedWorkers.has(worker)) {
      return;
    }
    this.trackedWorkers.add(worker);
    const onStateChange = () => {
      this.syncUpdateAvailable(reg);
      if (worker.state === 'activated' || worker.state === 'redundant') {
        worker.removeEventListener('statechange', onStateChange);
      }
    };
    worker.addEventListener('statechange', onStateChange);
  }

  private waitForFirstInstall(worker: SwWorkerLike): Promise<'activated' | 'redundant'> {
    if (worker.state === 'activated') {
      return Promise.resolve('activated');
    }
    if (worker.state === 'redundant') {
      return Promise.resolve('redundant');
    }
    return new Promise((resolve) => {
      const onStateChange = () => {
        if (worker.state === 'activated' || worker.state === 'redundant') {
          worker.removeEventListener('statechange', onStateChange);
          resolve(worker.state);
        }
      };
      worker.addEventListener('statechange', onStateChange);
    });
  }

  private queryWorker(
    worker: SwWorkerLike,
    message: ClientToSwMessage,
  ): Promise<OfflineAuditResult | null> {
    const timeoutMs =
      message.type === 'REPAIR_OFFLINE_CACHE'
        ? (this.env.repairTimeoutMs ?? 120_000)
        : (this.env.queryTimeoutMs ?? 15_000);
    return new Promise((resolve) => {
      let settled = false;
      const channel = this.env.createMessageChannel();
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(null);
        }
      }, timeoutMs);

      channel.port1.onmessage = (event: MessageEvent<SwToClientMessage>) => {
        if (settled) return;
        const data = event.data;
        if (data && data.type === 'OFFLINE_STATUS') {
          settled = true;
          clearTimeout(timer);
          resolve(data);
        }
      };

      try {
        worker.postMessage(message, [channel.port2]);
      } catch {
        settled = true;
        clearTimeout(timer);
        resolve(null);
      }
    });
  }

  private handleSwMessage(message: SwToClientMessage | null | undefined): void {
    if (!message || typeof message !== 'object' || !('type' in message)) {
      return;
    }

    switch (message.type) {
      case 'OFFLINE_PROGRESS':
        if (this.snapshot.offlineState === 'preparing') {
          this.update({
            progress: {
              completedFiles: message.completedFiles,
              totalFiles: message.totalFiles,
              completedBytes: message.completedBytes,
              totalBytes: message.totalBytes,
            },
          });
        }
        break;
      case 'OFFLINE_ERROR':
        if (
          this.snapshot.offlineState === 'preparing' &&
          (!this.snapshot.activeVersion || message.version === this.snapshot.activeVersion)
        ) {
          this.lastSwError = {
            reason: message.reason,
            message: message.message,
          };
          this.update({
            progress: {
              completedFiles: message.completedFiles,
              totalFiles: message.totalFiles,
              completedBytes: message.completedBytes,
              totalBytes: message.totalBytes,
            },
          });
        }
        break;
      case 'OFFLINE_READY':
        if (this.snapshot.offlineState === 'preparing') {
          this.update({
            progress: {
              completedFiles: message.totalFiles,
              totalFiles: message.totalFiles,
              completedBytes: message.totalBytes,
              totalBytes: message.totalBytes,
            },
          });
        }
        break;
      case 'OFFLINE_STATUS':
        if (this.snapshot.offlineState !== 'preparing') {
          this.applyAuditResult(message, {
            reason: 'storage',
            message: `${message.missingCount} offline files are missing from cache.`,
          });
        }
        break;
    }
  }
}

function getSafeServiceWorkerContainer(): SwContainerLike | null {
  try {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && navigator.serviceWorker) {
      return navigator.serviceWorker as unknown as SwContainerLike;
    }
  } catch {
    // Accessing navigator.serviceWorker can throw SecurityError in restricted contexts.
  }
  return null;
}

function hasSafeCaches(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.caches !== 'undefined';
  } catch {
    // Accessing window.caches can throw SecurityError in restricted contexts.
    return false;
  }
}

function isSafeSecureContext(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.isSecureContext);
  } catch {
    return false;
  }
}

export function createBrowserPwaController(options: {
  readOfflineOptIn: () => boolean;
  persistOfflineOptIn: () => void;
}): PwaController {
  return new PwaController({
    isProduction: import.meta.env.PROD,
    isSecureContext: isSafeSecureContext(),
    isStandalone: () => (typeof window !== 'undefined' ? detectStandaloneMode(window) : false),
    isIosDevice: () => (typeof navigator !== 'undefined' ? detectIosDevice(navigator) : false),
    isOnline: () => {
      try {
        return typeof navigator !== 'undefined' ? navigator.onLine : true;
      } catch {
        return true;
      }
    },
    getServiceWorkerContainer: getSafeServiceWorkerContainer,
    hasCaches: hasSafeCaches,
    addWindowListener: (type, listener) => {
      if (typeof window !== 'undefined') {
        window.addEventListener(type, listener);
      }
    },
    removeWindowListener: (type, listener) => {
      if (typeof window !== 'undefined') {
        window.removeEventListener(type, listener);
      }
    },
    createMessageChannel: () => new MessageChannel(),
    readOfflineOptIn: options.readOfflineOptIn,
    persistOfflineOptIn: options.persistOfflineOptIn,
  });
}
