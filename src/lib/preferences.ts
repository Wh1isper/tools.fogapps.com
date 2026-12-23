import { TOOL_REGISTRY, type ToolId } from '../tools/registry';

export const PREFERENCES_STORAGE_KEY = 'fogapps:prefs';
export const MAX_RECENT_TOOLS = 6;

export interface UserPreferences {
  favorites: ToolId[];
  recents: ToolId[];
  offlineOptIn: boolean;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface StorageEventSource {
  addEventListener(type: 'storage', listener: (event: StorageEvent) => void): void;
  removeEventListener(type: 'storage', listener: (event: StorageEvent) => void): void;
}

export interface PreferencesStore {
  getSnapshot(): UserPreferences;
  subscribe(listener: () => void): () => void;
  startSync(): () => void;
  toggleFavorite(id: ToolId): UserPreferences;
  recordRecent(id: ToolId): UserPreferences;
  setOfflineOptIn(enabled: boolean): UserPreferences;
}

const VALID_TOOL_IDS = new Set<string>(TOOL_REGISTRY.map((tool) => tool.id));

export function isValidToolId(value: unknown): value is ToolId {
  return typeof value === 'string' && VALID_TOOL_IDS.has(value);
}

function sanitizeToolIdList(value: unknown, maxLength?: number): ToolId[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const seen = new Set<ToolId>();
  const result: ToolId[] = [];
  for (const item of value) {
    if (!isValidToolId(item) || seen.has(item)) {
      continue;
    }
    seen.add(item);
    result.push(item);
    if (maxLength !== undefined && result.length >= maxLength) {
      break;
    }
  }
  return result;
}

function sameIdList(a: readonly ToolId[], b: readonly ToolId[]): boolean {
  return a.length === b.length && a.every((item, idx) => item === b[idx]);
}

function samePreferences(a: UserPreferences, b: UserPreferences): boolean {
  return (
    a.offlineOptIn === b.offlineOptIn &&
    sameIdList(a.favorites, b.favorites) &&
    sameIdList(a.recents, b.recents)
  );
}

export function createDefaultPreferences(): UserPreferences {
  return {
    favorites: [],
    recents: [],
    offlineOptIn: false,
  };
}

export function parsePreferences(raw: string | null | undefined): UserPreferences {
  if (!raw) {
    return createDefaultPreferences();
  }
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createDefaultPreferences();
    }
    return {
      favorites: sanitizeToolIdList(parsed.favorites),
      recents: sanitizeToolIdList(parsed.recents, MAX_RECENT_TOOLS),
      offlineOptIn: parsed.offlineOptIn === true,
    };
  } catch {
    return createDefaultPreferences();
  }
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getDefaultEventSource(): StorageEventSource | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return window;
}

export function loadPreferences(storage: StorageLike | null = getDefaultStorage()): UserPreferences {
  if (!storage) {
    return createDefaultPreferences();
  }
  try {
    return parsePreferences(storage.getItem(PREFERENCES_STORAGE_KEY));
  } catch {
    return createDefaultPreferences();
  }
}

export function savePreferences(
  prefs: UserPreferences,
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) {
    return false;
  }
  const sanitized: UserPreferences = {
    favorites: sanitizeToolIdList(prefs.favorites),
    recents: sanitizeToolIdList(prefs.recents, MAX_RECENT_TOOLS),
    offlineOptIn: Boolean(prefs.offlineOptIn),
  };
  try {
    storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(sanitized));
    return true;
  } catch {
    return false;
  }
}

export function toggleFavoriteTool(prefs: UserPreferences, id: ToolId): UserPreferences {
  if (!isValidToolId(id)) {
    return prefs;
  }
  const exists = prefs.favorites.includes(id);
  const favorites = exists
    ? prefs.favorites.filter((item) => item !== id)
    : [...prefs.favorites, id];
  return { ...prefs, favorites };
}

export function recordRecentTool(prefs: UserPreferences, id: ToolId): UserPreferences {
  if (!isValidToolId(id)) {
    return prefs;
  }
  if (prefs.recents[0] === id) {
    return prefs;
  }
  const recents = [id, ...prefs.recents.filter((item) => item !== id)].slice(0, MAX_RECENT_TOOLS);
  return { ...prefs, recents };
}

export function setOfflineOptIn(prefs: UserPreferences, enabled: boolean): UserPreferences {
  if (prefs.offlineOptIn === enabled) {
    return prefs;
  }
  return { ...prefs, offlineOptIn: enabled };
}

/**
 * Single source of truth for ID-only local preferences.
 * Every mutation rebases on latest persisted storage when accessible, syncs
 * across tabs via the `storage` event, and falls back to memory if storage is
 * blocked or over quota.
 */
export function createPreferencesStore(options?: {
  getStorage?: () => StorageLike | null;
  eventSource?: StorageEventSource | null;
}): PreferencesStore {
  const resolveStorage = options?.getStorage ?? getDefaultStorage;
  const eventSource =
    options && 'eventSource' in options ? options.eventSource : getDefaultEventSource();

  let memoryOnly = false;
  let snapshot = readInitial();
  const listeners = new Set<() => void>();

  function safeReadStorage(): { ok: boolean; value: UserPreferences } {
    try {
      const storage = resolveStorage();
      if (!storage) {
        return { ok: false, value: snapshot };
      }
      const raw = storage.getItem(PREFERENCES_STORAGE_KEY);
      return { ok: true, value: parsePreferences(raw) };
    } catch {
      return { ok: false, value: snapshot };
    }
  }

  function readInitial(): UserPreferences {
    try {
      const storage = resolveStorage();
      if (!storage) {
        memoryOnly = true;
        return createDefaultPreferences();
      }
      return parsePreferences(storage.getItem(PREFERENCES_STORAGE_KEY));
    } catch {
      memoryOnly = true;
      return createDefaultPreferences();
    }
  }

  function notify() {
    for (const listener of listeners) {
      listener();
    }
  }

  function commit(next: UserPreferences): UserPreferences {
    if (!samePreferences(snapshot, next)) {
      snapshot = next;
      notify();
    }
    return snapshot;
  }

  function mutate(updater: (base: UserPreferences) => UserPreferences): UserPreferences {
    let base = snapshot;
    if (!memoryOnly) {
      const fresh = safeReadStorage();
      if (fresh.ok) {
        base = fresh.value;
      } else {
        memoryOnly = true;
      }
    }

    const next = updater(base);
    if (samePreferences(base, next)) {
      return commit(base);
    }

    let wrote = false;
    try {
      const storage = resolveStorage();
      if (storage) {
        wrote = savePreferences(next, storage);
      }
    } catch {
      wrote = false;
    }

    if (!wrote) {
      memoryOnly = true;
    }

    return commit(next);
  }

  function startSync(): () => void {
    if (!eventSource) {
      return () => {};
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== PREFERENCES_STORAGE_KEY) {
        return;
      }
      memoryOnly = false;
      const next =
        event.key === PREFERENCES_STORAGE_KEY
          ? parsePreferences(event.newValue)
          : safeReadStorage().value;
      commit(next);
    };
    eventSource.addEventListener('storage', onStorage);
    return () => {
      eventSource.removeEventListener('storage', onStorage);
    };
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    startSync,
    toggleFavorite: (id) => mutate((base) => toggleFavoriteTool(base, id)),
    recordRecent: (id) => mutate((base) => recordRecentTool(base, id)),
    setOfflineOptIn: (enabled) => mutate((base) => setOfflineOptIn(base, enabled)),
  };
}
