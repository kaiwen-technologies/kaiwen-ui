import type { PreferenceStorage } from "@kaiwen/ui-core"
import { Storage } from "expo-sqlite/kv-store"

/** Preferences that survive a restart, on phones and on the web. */
export const storage: PreferenceStorage = {
  get: (key) => Storage.getItemSync(key),
  set: (key, value) => Storage.setItemSync(key, value),
}
