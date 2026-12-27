import { useEffect } from "react";

/** Calls `onEscape` when the Escape key is pressed, while `active`. */
export function useEscape(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && onEscape();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [active, onEscape]);
}
