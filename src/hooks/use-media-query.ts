import { useCallback, useSyncExternalStore } from "react";

/** Whether the media query matches. `server` is the answer before the browser is known. */
export function useMediaQuery(query: string, server = false) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => server);
}
