import { describe, expect, test, vi } from 'vitest';
import {
  MAX_RECENT_TOOLS,
  PREFERENCES_STORAGE_KEY,
  createDefaultPreferences,
  createPreferencesStore,
  loadPreferences,
  parsePreferences,
  recordRecentTool,
  savePreferences,
  setOfflineOptIn,
  toggleFavoriteTool,
  type StorageEventSource,
  type StorageLike,
} from './preferences';

function createMemoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

function createFakeEventSource() {
  const listeners = new Set<(event: StorageEvent) => void>();
  const source: StorageEventSource = {
    addEventListener(_type, listener) {
      listeners.add(listener);
    },
    removeEventListener(_type, listener) {
      listeners.delete(listener);
    },
  };
  return {
    source,
    dispatch(key: string | null, newValue: string | null) {
      const event = { key, newValue } as StorageEvent;
      for (const listener of listeners) {
        listener(event);
      }
    },
  };
}

describe('ID-only local preferences and unified store', () => {
  test('sanitizes unknown tool IDs, duplicates, and malformed storage payloads', () => {
    expect(parsePreferences(null)).toEqual(createDefaultPreferences());
    expect(parsePreferences('not-json')).toEqual(createDefaultPreferences());
    expect(parsePreferences('[]')).toEqual(createDefaultPreferences());

    const parsed = parsePreferences(
      JSON.stringify({
        favorites: ['base64', 'secret-token-leak', 'base64', 'jwt'],
        recents: ['sse', 'invalid', 'data', 'time', 'ids', 'schema', 'trace', 'mcp'],
        offlineOptIn: true,
        ignoredInput: 'should never be read',
      }),
    );

    expect(parsed.favorites).toEqual(['base64', 'jwt']);
    expect(parsed.recents).toHaveLength(MAX_RECENT_TOOLS);
    expect(parsed.recents).toEqual(['sse', 'data', 'time', 'ids', 'schema', 'trace']);
    expect(parsed.offlineOptIn).toBe(true);
  });

  test('toggles favorites, maintains recents order, and persists only allowlisted fields', () => {
    const storage = createMemoryStorage();
    let prefs = loadPreferences(storage);
    prefs = toggleFavoriteTool(prefs, 'jwt');
    prefs = toggleFavoriteTool(prefs, 'base64');
    prefs = toggleFavoriteTool(prefs, 'jwt');
    prefs = recordRecentTool(prefs, 'tokenizer');
    prefs = recordRecentTool(prefs, 'messages');
    prefs = recordRecentTool(prefs, 'tokenizer');
    prefs = setOfflineOptIn(prefs, true);

    expect(savePreferences(prefs, storage)).toBe(true);
    const raw = storage.data.get(PREFERENCES_STORAGE_KEY);
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw!)).toEqual({
      favorites: ['base64'],
      recents: ['tokenizer', 'messages'],
      offlineOptIn: true,
    });
    expect(loadPreferences(storage)).toEqual(prefs);
  });

  test('regression: Prepare offline -> ready -> toggleFavorite keeps offlineOptIn true', () => {
    const storage = createMemoryStorage();
    const events = createFakeEventSource();
    const store = createPreferencesStore({
      getStorage: () => storage,
      eventSource: events.source,
    });
    const onChange = vi.fn();
    store.subscribe(onChange);

    store.setOfflineOptIn(true);
    expect(store.getSnapshot().offlineOptIn).toBe(true);

    store.toggleFavorite('jwt');
    store.recordRecent('base64');

    expect(store.getSnapshot()).toEqual({
      favorites: ['jwt'],
      recents: ['base64'],
      offlineOptIn: true,
    });
    expect(JSON.parse(storage.data.get(PREFERENCES_STORAGE_KEY)!)).toEqual({
      favorites: ['jwt'],
      recents: ['base64'],
      offlineOptIn: true,
    });
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  test('cross-tab writes rebase on latest storage and sync via storage event without clobbering', () => {
    const storage = createMemoryStorage();
    const eventsA = createFakeEventSource();
    const eventsB = createFakeEventSource();
    const tabA = createPreferencesStore({
      getStorage: () => storage,
      eventSource: eventsA.source,
    });
    const tabB = createPreferencesStore({
      getStorage: () => storage,
      eventSource: eventsB.source,
    });
    const stopA = tabA.startSync();
    const stopB = tabB.startSync();

    // Tab B opts in and favorites jwt
    tabB.setOfflineOptIn(true);
    tabB.toggleFavorite('jwt');

    // Even before Tab A receives a storage event, mutating on Tab A rebases onto latest storage.
    tabA.toggleFavorite('base64');
    expect(tabA.getSnapshot()).toEqual({
      favorites: ['jwt', 'base64'],
      recents: [],
      offlineOptIn: true,
    });

    // Storage event brings Tab B immediately up to date.
    eventsB.dispatch(PREFERENCES_STORAGE_KEY, storage.data.get(PREFERENCES_STORAGE_KEY) ?? null);
    expect(tabB.getSnapshot()).toEqual({
      favorites: ['jwt', 'base64'],
      recents: [],
      offlineOptIn: true,
    });

    stopA();
    stopB();
  });

  test('falls back cleanly to memory when storage throws SecurityError or QuotaExceededError', () => {
    const throwingStorage: StorageLike = {
      getItem() {
        return null;
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };
    const store = createPreferencesStore({
      getStorage: () => throwingStorage,
      eventSource: null,
    });

    store.setOfflineOptIn(true);
    store.toggleFavorite('jwt');
    expect(store.getSnapshot()).toEqual({
      favorites: ['jwt'],
      recents: [],
      offlineOptIn: true,
    });

    const securityStore = createPreferencesStore({
      getStorage() {
        throw new Error('SecurityError');
      },
      eventSource: null,
    });
    securityStore.toggleFavorite('base64');
    expect(securityStore.getSnapshot().favorites).toEqual(['base64']);
  });
});
