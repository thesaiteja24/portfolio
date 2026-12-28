"use client";

import { IconChevronUp } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

/** How far down the page (0 to 1) the reader is before the arrow appears. */
const SHOW_AFTER = 0.25;

/** A quiet way back up, in the bottom right corner. */
export function BackToTop() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const update = () => {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      setShown(distance > 0 && window.scrollY / distance >= SHOW_AFTER);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <Button
      variant="icon"
      href="#main"
      aria-label="Back to top"
      title="Back to top"
      className={cn(
        "glass fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 size-[44px] text-muted transition-[opacity,visibility,color] duration-300 hover:text-ink print:hidden",
        shown ? "visible opacity-80 hover:opacity-100" : "invisible opacity-0",
      )}
    >
      <IconChevronUp size={22} stroke={1.8} aria-hidden="true" />
    </Button>
  );
}
