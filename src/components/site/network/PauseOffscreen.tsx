"use client";

import { useCallback, useRef } from "react";
import { useOnScreen } from "@/hooks/use-on-screen";

/** Stops the SVG animations inside while they are scrolled out of view. */
export function PauseOffscreen({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const toggle = useCallback((visible: boolean) => {
    ref.current?.querySelectorAll<SVGSVGElement>("svg.net").forEach((svg) => (visible ? svg.unpauseAnimations() : svg.pauseAnimations()));
  }, []);
  useOnScreen(ref, toggle);
  return <div ref={ref}>{children}</div>;
}
