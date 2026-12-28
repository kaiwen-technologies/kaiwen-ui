import type { SemanticStore } from "./store.ts"

/** React Native has no focusin event; spread these on focusable components registered with useSemanticNode. */
export const nativeFocusProps = (store: SemanticStore | null, instanceId: string) =>
  store
    ? {
        onFocus: () => store.reportFocus(instanceId),
        onBlur: () => store.getFocused()?.instanceId === instanceId && store.reportFocus(null),
      }
    : {}

export interface NavigationRefLike {
  addListener(event: "state", listener: () => void): () => void
  getCurrentRoute(): { name: string } | undefined
}
/** Keeps the active page in sync with a React Navigation / Expo Router container ref. */
export function bindNavigation(
  store: SemanticStore,
  navigation: NavigationRefLike,
  pageIdFor: (routeName: string) => string | undefined = (n) => n,
) {
  let off: (() => void) | undefined
  let current: string | undefined
  const sync = () => {
    const route = navigation.getCurrentRoute()?.name
    const id = route === undefined ? undefined : pageIdFor(route)
    if (id === current) return
    off?.()
    current = id
    off = id === undefined ? undefined : store.activatePage(id)
  }
  sync()
  const unsubscribe = navigation.addListener("state", sync)
  return () => {
    unsubscribe()
    off?.()
  }
}
