import { useEffect, useRef, type RefObject } from "react";

/** Calls `onChange` when the element scrolls into or out of view. */
export function useOnScreen(ref: RefObject<Element | null>, onChange: (visible: boolean) => void, rootMargin = "0px") {
  const callback = useRef(onChange);
  useEffect(() => {
    callback.current = onChange;
  });
  useEffect(() => {
    if (!ref.current) return;
    const watch = new IntersectionObserver(([entry]) => callback.current(entry.isIntersecting), { rootMargin });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref, rootMargin]);
}
