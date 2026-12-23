import { describe, expect, test, vi } from 'vitest';
import {
  PwaController,
  computeProgressPercent,
  type BeforeInstallPromptEvent,
  type PwaRuntimeEnv,
  type SwContainerLike,
  type SwRegistrationLike,
  type SwWorkerLike,
} from './controller';
import type { ClientToSwMessage, SwToClientMessage } from './types';

function createFakeWorker(
  initialState: ServiceWorkerState,
  onMessage?: (msg: ClientToSwMessage, port: MessagePort) => void,
) {
  const listeners = new Set<() => void>();
  const worker: SwWorkerLike & { setState(next: ServiceWorkerState): void } = {
    state: initialState,
    postMessage(message: unknown, transfer?: Transferable[]) {
      const port = transfer?.[0] as MessagePort | undefined;
      if (port && onMessage) {
        onMessage(message as ClientToSwMessage, port);
      }
    },
    addEventListener(_type, listener) {
      listeners.add(listener);
    },
    removeEventListener(_type, listener) {
      listeners.delete(listener);
    },
    setState(next: ServiceWorkerState) {
      worker.state = next;
      for (const listener of Array.from(listeners)) {
        listener();
      }
    },
  };
  return worker;
}

function createFakeRegistration(parts: {
  installing?: SwWorkerLike | null;
  waiting?: SwWorkerLike | null;
  active?: SwWorkerLike | null;
}) {
  const updateListeners = new Set<() => void>();
  const reg = {
    installing: parts.installing ?? null,
    waiting: parts.waiting ?? null,
    active: parts.active ?? null,
    update: vi.fn(async () => {}),
    addEventListener(_type: 'updatefound', listener: () => void) {
      updateListeners.add(listener);
    },
    fireUpdateFound() {
      for (const l of Array.from(updateListeners)) l();
    },
  };
  return reg;
}

function createFakeChannelPair(): MessageChannel {
  const port1 = { onmessage: null as ((event: MessageEvent) => void) | null } as MessagePort;
  const port2 = {
    postMessage(data: unknown) {
      port1.onmessage?.({ data } as MessageEvent);
    },
  } as MessagePort;
  return { port1, port2 } as MessageChannel;
}

function createTestController(overrides: {
  standalone?: boolean;
  ios?: boolean;
  online?: boolean;
  optedIn?: boolean;
  swSupported?: boolean;
  existingRegistration?: SwRegistrationLike;
  onRegister?: () => Promise<SwRegistrationLike>;
} = {}) {
  let optedIn = overrides.optedIn ?? false;
  const windowListeners = new Map<string, Set<EventListener>>();
  const swMessageListeners = new Set<(event: MessageEvent) => void>();
  const controllerChangeListeners = new Set<() => void>();

  const registerSpy = vi.fn(async () => {
    if (overrides.onRegister) return overrides.onRegister();
    return createFakeRegistration({});
  });
  const getRegistrationSpy = vi.fn(async () => overrides.existingRegistration);

  const container: SwContainerLike & { controller: SwWorkerLike | null } = {
    controller: null,
    register: registerSpy,
    getRegistration: getRegistrationSpy,
    addEventListener(type: 'message' | 'controllerchange', listener: unknown) {
      if (type === 'message') {
        swMessageListeners.add(listener as (event: MessageEvent) => void);
      } else {
        controllerChangeListeners.add(listener as () => void);
      }
    },
    removeEventListener(type: 'message' | 'controllerchange', listener: unknown) {
      if (type === 'message') {
        swMessageListeners.delete(listener as (event: MessageEvent) => void);
      } else {
        controllerChangeListeners.delete(listener as () => void);
      }
    },
  };

  const env: PwaRuntimeEnv = {
    isProduction: true,
    isSecureContext: true,
    isStandalone: () => overrides.standalone ?? false,
    isIosDevice: () => overrides.ios ?? false,
    isOnline: () => overrides.online ?? true,
    getServiceWorkerContainer: () => (overrides.swSupported === false ? null : container),
    hasCaches: () => overrides.swSupported !== false,
    addWindowListener(type, listener) {
      let set = windowListeners.get(type);
      if (!set) {
        set = new Set();
        windowListeners.set(type, set);
      }
      set.add(listener);
    },
    removeWindowListener(type, listener) {
      windowListeners.get(type)?.delete(listener);
    },
    createMessageChannel: createFakeChannelPair,
    readOfflineOptIn: () => optedIn,
    persistOfflineOptIn: () => {
      optedIn = true;
    },
    queryTimeoutMs: 50,
    repairTimeoutMs: 50,
  };

  const controller = new PwaController(env);

  return {
    controller,
    container,
    registerSpy,
    getRegistrationSpy,
    isOptedIn: () => optedIn,
    emitWindowEvent(type: string, event: Event) {
      for (const listener of windowListeners.get(type) ?? []) {
        listener(event);
      }
    },
    emitSwMessage(data: SwToClientMessage) {
      for (const listener of swMessageListeners) {
        listener({ data } as MessageEvent);
      }
    },
    emitControllerChange() {
      for (const listener of controllerChangeListeners) {
        listener();
      }
    },
  };
}

describe('PwaController lifecycle, lazy registration, updates, and retries', () => {
  test('computeProgressPercent weights by bytes and falls back to file count', () => {
    expect(computeProgressPercent(null)).toBe(0);
    expect(
      computeProgressPercent({
        completedFiles: 11,
        totalFiles: 12,
        completedBytes: 200_000,
        totalBytes: 2_000_000,
      }),
    ).toBe(10);
    expect(
      computeProgressPercent({
        completedFiles: 3,
        totalFiles: 4,
        completedBytes: 0,
        totalBytes: 0,
      }),
    ).toBe(75);
  });

  test('normal visit does not register SW and keeps lazy loading intact', async () => {
    const harness = createTestController();
    harness.controller.init();
    harness.controller.init(); // duplicate init is idempotent
    await Promise.resolve();

    expect(harness.registerSpy).not.toHaveBeenCalled();
    expect(harness.controller.getSnapshot().offlineState).toBe('idle');
    expect(harness.controller.getSnapshot().updateAvailable).toBe(false);
    harness.controller.dispose();
  });

  test('existing registration with already-waiting worker surfaces updateAvailable immediately', async () => {
    const active = createFakeWorker('activated', (msg, port) => {
      if (msg.type === 'GET_OFFLINE_STATUS') {
        port.postMessage({
          type: 'OFFLINE_STATUS',
          version: 'v1',
          ready: true,
          cachedFiles: 10,
          totalFiles: 10,
          cachedBytes: 1000,
          totalBytes: 1000,
          missingCount: 0,
        } satisfies SwToClientMessage);
      }
    });
    const waiting = createFakeWorker('installed');
    const reg = createFakeRegistration({ active, waiting });

    const harness = createTestController({ existingRegistration: reg });
    harness.controller.init();
    await new Promise((r) => setTimeout(r, 10));

    expect(harness.registerSpy).not.toHaveBeenCalled();
    expect(harness.controller.getSnapshot().updateAvailable).toBe(true);
    expect(harness.controller.getSnapshot().offlineState).toBe('ready');
    harness.controller.dispose();
  });

  test('standalone launch automatically registers SW and marks ready only after real cache audit', async () => {
    const worker = createFakeWorker('installing', (msg, port) => {
      if (msg.type === 'GET_OFFLINE_STATUS') {
        port.postMessage({
          type: 'OFFLINE_STATUS',
          version: 'v1',
          ready: true,
          cachedFiles: 20,
          totalFiles: 20,
          cachedBytes: 2_000_000,
          totalBytes: 2_000_000,
          missingCount: 0,
        } satisfies SwToClientMessage);
      }
    });
    const reg = createFakeRegistration({ installing: worker });

    const harness = createTestController({
      standalone: true,
      onRegister: async () => reg,
    });
    harness.controller.init();
    await Promise.resolve();

    expect(harness.registerSpy).toHaveBeenCalledTimes(1);
    expect(harness.controller.getSnapshot().installState).toBe('standalone');
    expect(harness.controller.getSnapshot().offlineState).toBe('preparing');

    harness.emitSwMessage({
      type: 'OFFLINE_PROGRESS',
      version: 'v1',
      completedFiles: 10,
      totalFiles: 20,
      completedBytes: 1_000_000,
      totalBytes: 2_000_000,
    });
    expect(computeProgressPercent(harness.controller.getSnapshot().progress)).toBe(50);

    reg.installing = null;
    reg.active = worker;
    worker.setState('activated');
    await new Promise((r) => setTimeout(r, 10));

    expect(harness.controller.getSnapshot().offlineState).toBe('ready');
    expect(harness.controller.getSnapshot().activeVersion).toBe('v1');
    harness.controller.dispose();
  });

  test('failed install never reports ready and retry recovers cleanly', async () => {
    let attempt = 0;
    const harness = createTestController({
      onRegister: async () => {
        attempt += 1;
        if (attempt === 1) {
          const failing = createFakeWorker('installing');
          const reg = createFakeRegistration({ installing: failing });
          queueMicrotask(() => {
            harness.emitSwMessage({
              type: 'OFFLINE_ERROR',
              version: 'v1',
              reason: 'network',
              message: 'offline mid-download',
              completedFiles: 4,
              totalFiles: 20,
              completedBytes: 200_000,
              totalBytes: 2_000_000,
            });
            failing.setState('redundant');
          });
          return reg;
        }
        const active = createFakeWorker('activated', (msg, port) => {
          if (msg.type === 'GET_OFFLINE_STATUS') {
            port.postMessage({
              type: 'OFFLINE_STATUS',
              version: 'v1',
              ready: true,
              cachedFiles: 20,
              totalFiles: 20,
              cachedBytes: 2_000_000,
              totalBytes: 2_000_000,
              missingCount: 0,
            } satisfies SwToClientMessage);
          }
        });
        return createFakeRegistration({ active });
      },
    });
    harness.controller.init();

    // Concurrent prepareOffline calls deduplicate into a single registration.
    await Promise.all([harness.controller.prepareOffline(), harness.controller.prepareOffline()]);
    expect(harness.registerSpy).toHaveBeenCalledTimes(1);
    expect(harness.controller.getSnapshot().offlineState).toBe('error');
    expect(harness.controller.getSnapshot().errorReason).toBe('network');

    // Retry succeeds
    await harness.controller.prepareOffline();
    expect(harness.controller.getSnapshot().offlineState).toBe('ready');
    harness.controller.dispose();
  });

  test('beforeinstallprompt and appinstalled separate install state from offline readiness', async () => {
    const active = createFakeWorker('activated', (msg, port) => {
      if (msg.type === 'GET_OFFLINE_STATUS') {
        port.postMessage({
          type: 'OFFLINE_STATUS',
          version: 'v1',
          ready: true,
          cachedFiles: 12,
          totalFiles: 12,
          cachedBytes: 1_000_000,
          totalBytes: 1_000_000,
          missingCount: 0,
        } satisfies SwToClientMessage);
      }
    });
    const harness = createTestController({
      onRegister: async () => createFakeRegistration({ active }),
    });
    harness.controller.init();

    const promptMock = vi.fn(async () => {});
    const fakeEvent = {
      preventDefault: vi.fn(),
      prompt: promptMock,
      userChoice: Promise.resolve({ outcome: 'accepted' as const, platform: 'web' }),
    } as unknown as BeforeInstallPromptEvent;

    harness.emitWindowEvent('beforeinstallprompt', fakeEvent);
    expect(harness.controller.getSnapshot().installState).toBe('prompt-available');
    expect(harness.controller.getSnapshot().offlineState).toBe('idle');

    const outcome = await harness.controller.promptInstall();
    expect(outcome).toBe('accepted');
    expect(promptMock).toHaveBeenCalledOnce();
    expect(harness.isOptedIn()).toBe(true);
    await new Promise((r) => setTimeout(r, 10));
    expect(harness.controller.getSnapshot().installState).toBe('standalone');
    expect(harness.controller.getSnapshot().offlineState).toBe('ready');
    harness.controller.dispose();
  });

  test('background update sets updateAvailable without breaking active ready state', async () => {
    const active = createFakeWorker('activated', (msg, port) => {
      if (msg.type === 'GET_OFFLINE_STATUS') {
        port.postMessage({
          type: 'OFFLINE_STATUS',
          version: 'v1',
          ready: true,
          cachedFiles: 12,
          totalFiles: 12,
          cachedBytes: 1_000_000,
          totalBytes: 1_000_000,
          missingCount: 0,
        } satisfies SwToClientMessage);
      }
    });
    const reg = createFakeRegistration({ active });
    const harness = createTestController({ onRegister: async () => reg });
    harness.controller.init();

    await harness.controller.prepareOffline();
    expect(harness.controller.getSnapshot().offlineState).toBe('ready');

    const v2 = createFakeWorker('installing');
    reg.installing = v2;
    reg.fireUpdateFound();
    reg.waiting = v2;
    v2.setState('installed');

    expect(harness.controller.getSnapshot().updateAvailable).toBe(true);
    expect(harness.controller.getSnapshot().offlineState).toBe('ready');
    harness.controller.dispose();
  });

  test('unsupported browser degrades cleanly to online-only', async () => {
    const harness = createTestController({ swSupported: false, ios: true });
    harness.controller.init();
    await harness.controller.prepareOffline();

    expect(harness.controller.getSnapshot().offlineState).toBe('unsupported');
    expect(harness.controller.getSnapshot().installState).toBe('ios-guide');
    harness.controller.dispose();
  });

  test('first install transitioning through installed/waiting without active worker does not falsely report updateAvailable', async () => {
    const worker = createFakeWorker('installing', (msg, port) => {
      if (msg.type === 'GET_OFFLINE_STATUS') {
        port.postMessage({
          type: 'OFFLINE_STATUS',
          version: 'v1',
          ready: true,
          cachedFiles: 10,
          totalFiles: 10,
          cachedBytes: 1000,
          totalBytes: 1000,
          missingCount: 0,
        } satisfies SwToClientMessage);
      }
    });
    const reg = createFakeRegistration({ installing: worker });
    const harness = createTestController({ onRegister: async () => reg });
    harness.controller.init();

    const pending = harness.controller.prepareOffline();
    await Promise.resolve();

    // Simulate browser temporarily placing the first-install worker in `waiting` while `active` is still null.
    reg.fireUpdateFound();
    reg.installing = null;
    reg.waiting = worker;
    worker.setState('installed');
    expect(harness.controller.getSnapshot().updateAvailable).toBe(false);

    reg.waiting = null;
    reg.active = worker;
    worker.setState('activated');
    await pending;

    expect(harness.controller.getSnapshot().updateAvailable).toBe(false);
    expect(harness.controller.getSnapshot().offlineState).toBe('ready');
    harness.controller.dispose();
  });

  test('detects installing worker that moves to waiting while active audit is awaiting', async () => {
    const auditDeferred: { resolve?: () => void } = {};
    let markAuditStarted!: () => void;
    const auditStarted = new Promise<void>((resolve) => {
      markAuditStarted = resolve;
    });
    const active = createFakeWorker('activated', (msg, port) => {
      if (msg.type === 'GET_OFFLINE_STATUS') {
        auditDeferred.resolve = () =>
          port.postMessage({
            type: 'OFFLINE_STATUS',
            version: 'v1',
            ready: true,
            cachedFiles: 10,
            totalFiles: 10,
            cachedBytes: 1000,
            totalBytes: 1000,
            missingCount: 0,
          } satisfies SwToClientMessage);
        markAuditStarted();
      }
    });
    const v2 = createFakeWorker('installing');
    const reg = createFakeRegistration({ active, installing: v2 });
    const harness = createTestController({ onRegister: async () => reg });
    harness.controller.init();

    const pending = harness.controller.prepareOffline();
    await auditStarted;

    // While GET_OFFLINE_STATUS is still pending, v2 finishes installing and becomes waiting.
    reg.installing = null;
    reg.waiting = v2;
    v2.setState('installed');

    auditDeferred.resolve?.();
    await pending;

    expect(harness.controller.getSnapshot().offlineState).toBe('ready');
    expect(harness.controller.getSnapshot().updateAvailable).toBe(true);
    harness.controller.dispose();
  });

  test('unsubscribed open tab claimed via controllerchange audits active SW and leaves idle', async () => {
    const active = createFakeWorker('activated', (msg, port) => {
      if (msg.type === 'GET_OFFLINE_STATUS') {
        port.postMessage({
          type: 'OFFLINE_STATUS',
          version: 'v1',
          ready: true,
          cachedFiles: 10,
          totalFiles: 10,
          cachedBytes: 1000,
          totalBytes: 1000,
          missingCount: 0,
        } satisfies SwToClientMessage);
      }
    });
    const reg = createFakeRegistration({ active });
    const harness = createTestController();
    harness.controller.init();
    await Promise.resolve();

    expect(harness.controller.getSnapshot().offlineState).toBe('idle');

    // Another tab installs SW and claims this tab
    harness.getRegistrationSpy.mockResolvedValue(reg);
    harness.container.controller = active;
    harness.emitControllerChange();
    await new Promise((r) => setTimeout(r, 10));

    expect(harness.controller.getSnapshot().offlineState).toBe('ready');
    expect(harness.controller.getSnapshot().activeVersion).toBe('v1');
    harness.controller.dispose();
  });

  test('SecurityError from serviceWorker or caches getter degrades cleanly without crashing', () => {
    const throwingEnv: PwaRuntimeEnv = {
      isProduction: true,
      isSecureContext: true,
      isStandalone: () => false,
      isIosDevice: () => false,
      isOnline: () => true,
      getServiceWorkerContainer() {
        throw new Error('SecurityError');
      },
      hasCaches() {
        throw new Error('SecurityError');
      },
      addWindowListener: () => {},
      removeWindowListener: () => {},
      createMessageChannel: createFakeChannelPair,
      readOfflineOptIn: () => false,
      persistOfflineOptIn: () => {},
    };

    const ctrl = new PwaController(throwingEnv);
    expect(() => ctrl.init()).not.toThrow();
    expect(ctrl.getSnapshot().offlineState).toBe('unsupported');
    expect(() => ctrl.dispose()).not.toThrow();
  });
});
