/** Persistence contract. Consumers can back it with localStorage, AsyncStorage, a file or a server. */
export interface PreferenceStorage {
  get(key: string): string | null
  set(key: string, value: string): void
}

export function createMemoryStorage(initial: Record<string, string> = {}): PreferenceStorage {
  const map = new Map(Object.entries(initial))
  return { get: (k) => map.get(k) ?? null, set: (k, v) => void map.set(k, v) }
}
