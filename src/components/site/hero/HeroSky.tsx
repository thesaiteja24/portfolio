"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { useOnScreen } from "@/hooks/use-on-screen";

const SkyMotion = dynamic(() => import("./SkyMotion"), { ssr: false });

/** Soft top light and stars across the full window width. Purely decorative. */
export function HeroSky() {
  const ref = useRef<HTMLDivElement>(null);
  // Mounted only while on screen, so it costs nothing while scrolled away.
  const [visible, setVisible] = useState(false);
  useOnScreen(ref, setVisible, "25% 0px");
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 w-screen -translate-x-1/2 overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
      <div className="sky-glow" />
      {visible && <SkyMotion />}
    </div>
  );
}
