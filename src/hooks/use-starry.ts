import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const theme = new MutationObserver(onChange);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const motion = window.matchMedia(query);
  motion.addEventListener("change", onChange);
  return () => {
    theme.disconnect();
    motion.removeEventListener("change", onChange);
  };
}

/** Stars show on the dark theme only, and not when less motion is asked for. */
export const useStarry = () =>
  useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark" && !window.matchMedia(query).matches, () => false);
