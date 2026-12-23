import type { ClientToSwMessage, OfflineAuditResult, SwToClientMessage } from './types';

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type InstallState = 'standalone' | 'prompt-available' | 'ios-guide' | 'unavailable';

export interface PwaSnapshot {
  installState: InstallState;
  isOnline: boolean;
  updateAvailable: boolean;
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
  addEventListener(type: 'controllerchange', listener: () => void): void;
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
  private inFlightSync: Promise<void> | null = null;
  private offlineReady = false;
  private snapshot: PwaSnapshot;

  private readonly onBeforeInstallPrompt: EventListener;
  private readonly onAppInstalled: EventListener;
  private readonly onOnline: EventListener;
  private readonly onOffline: EventListener;
  private readonly onControllerChange: () => void;

  constructor(env: PwaRuntimeEnv) {
    this.env = env;

    const standalone = this.safeRead(() => env.isStandalone(), false);
    const ios = this.safeRead(() => env.isIosDevice(), false);
    const online = this.safeRead(() => env.isOnline(), true);

    this.snapshot = {
      installState: standalone ? 'standalone' : ios ? 'ios-guide' : 'unavailable',
      isOnline: online,
      updateAvailable: false,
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
      void this.syncOffline();
    };

    this.onOnline = () => {
      this.update({ isOnline: true });
      if (this.shouldAutoSyncOffline() && !this.offlineReady) {
        void this.syncOffline();
      } else if (this.isSwSupported() && !this.offlineReady) {
        void this.inspectExistingRegistration();
      }
    };

    this.onOffline = () => {
      this.update({ isOnline: false });
    };

    // Another tab may have installed and claimed this page. Quietly observe
    // the registration without reloading or disturbing any in-progress draft.
    this.onControllerChange = () => {
      if (this.inFlightSync) {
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

  private shouldAutoSyncOffline(): boolean {
    return (
      this.isSwSupported() &&
      (this.safeRead(() => this.env.isStandalone(), false) ||
        this.safeRead(() => this.env.readOfflineOptIn(), false))
    );
  }

  getSnapshot = (): PwaSnapshot => this.snapshot;

  isOfflineReady(): boolean {
    return this.offlineReady;
  }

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
    container?.addEventListener('controllerchange', this.onControllerChange);

    if (this.shouldAutoSyncOffline()) {
      void this.syncOffline();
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
    this.getSwContainer()?.removeEventListener('controllerchange', this.onControllerChange);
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
        void this.syncOffline();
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

  private syncOffline(): Promise<void> {
    if (!this.isSwSupported()) {
      return Promise.resolve();
    }

    if (this.inFlightSync) {
      return this.inFlightSync;
    }

    this.inFlightSync = this.runSyncOffline().finally(() => {
      this.inFlightSync = null;
    });
    return this.inFlightSync;
  }

  private async inspectExistingRegistration(): Promise<void> {
    const container = this.getSwContainer();
    if (!container) return;

    try {
      const existing = await container.getRegistration('/');
      if (!existing) {
        return;
      }
      this.observeRegistration(existing);
      const active = existing.active ?? container.controller;
      if (!active) {
        return;
      }

      const audit = await this.queryWorker(active, { type: 'GET_OFFLINE_STATUS' });
      this.syncUpdateAvailable(existing);
      if (audit?.ready) {
        this.offlineReady = true;
      } else if (this.safeRead(() => this.env.isOnline(), true)) {
        const repaired = await this.queryWorker(active, { type: 'REPAIR_OFFLINE_CACHE' });
        this.syncUpdateAvailable(existing);
        this.offlineReady = Boolean(repaired?.ready);
      }
    } catch {
      // Ignore restricted storage or SW inspection errors; normal online browsing continues.
    }
  }

  private async runSyncOffline(): Promise<void> {
    const container = this.getSwContainer();
    if (!container) {
      return;
    }

    let reg: SwRegistrationLike;
    try {
      reg = await container.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none',
      });
    } catch {
      this.offlineReady = false;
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
        this.offlineReady = false;
        return;
      }

      const active = reg.active ?? container.controller ?? installingWorker;
      const audit = await this.queryWorker(active, { type: 'GET_OFFLINE_STATUS' });
      this.syncUpdateAvailable(reg);
      this.offlineReady = Boolean(audit?.ready);
      return;
    }

    // Active worker already exists: audit real cache storage, repair silently if missing, and check updates.
    if (reg.active) {
      let audit = await this.queryWorker(reg.active, { type: 'GET_OFFLINE_STATUS' });
      this.syncUpdateAvailable(reg);

      if ((!audit || !audit.ready) && this.safeRead(() => this.env.isOnline(), true)) {
        audit = await this.queryWorker(reg.active, { type: 'REPAIR_OFFLINE_CACHE' });
        this.syncUpdateAvailable(reg);
      }

      this.offlineReady = Boolean(audit?.ready);

      if (this.safeRead(() => this.env.isOnline(), true)) {
        void reg.update().catch(() => {});
      }
    }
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
