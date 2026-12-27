import { useEffect, useState } from "react";

/** True once the page is scrolled. Two thresholds, so it does not flicker near one. */
export function useScrolled(enter = 40, leave = 12) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled((was) => window.scrollY > (was ? leave : enter));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enter, leave]);
  return scrolled;
}
