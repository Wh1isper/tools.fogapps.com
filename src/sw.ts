import { createSwController, type SwEnv } from './pwa/sw-core';
import type { SwConfig } from './pwa/types';

declare const __SW_CONFIG__: SwConfig;

interface SwGlobalScope {
  location: { origin: string };
  caches: CacheStorage;
  clients: {
    matchAll(options?: {
      includeUncontrolled?: boolean;
      type?: string;
    }): Promise<readonly { postMessage(message: unknown): void }[]>;
    claim(): Promise<void>;
  };
  fetch: typeof fetch;
  addEventListener(type: 'install', listener: (event: SwExtendableEvent) => void): void;
  addEventListener(type: 'activate', listener: (event: SwExtendableEvent) => void): void;
  addEventListener(type: 'fetch', listener: (event: SwFetchEvent) => void): void;
  addEventListener(type: 'message', listener: (event: SwMessageEvent) => void): void;
}

interface SwExtendableEvent {
  waitUntil(promise: Promise<unknown>): void;
}

interface SwFetchEvent extends SwExtendableEvent {
  readonly request: Request;
  respondWith(response: Promise<Response> | Response): void;
}

interface SwMessageEvent extends SwExtendableEvent {
  readonly data: unknown;
  readonly ports: readonly MessagePort[];
}

const sw = self as unknown as SwGlobalScope;

const env: SwEnv = {
  origin: sw.location.origin,
  caches: sw.caches,
  clients: sw.clients,
  fetch: (input, init) => sw.fetch(input, init),
};

const controller = createSwController(env, __SW_CONFIG__);

sw.addEventListener('install', (event) => {
  event.waitUntil(controller.onInstall());
});

sw.addEventListener('activate', (event) => {
  event.waitUntil(controller.onActivate());
});

sw.addEventListener('fetch', (event) => {
  const response = controller.onFetch(event.request);
  if (response) {
    event.respondWith(response);
  }
});

sw.addEventListener('message', (event) => {
  event.waitUntil(controller.onMessage(event.data, event.ports[0]));
});
