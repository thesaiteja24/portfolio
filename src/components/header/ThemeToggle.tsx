"use client";

import { Button } from "../shared/Button";

export function ThemeToggle() {
  /* Circular reveal: the new theme spreads out from the button (View Transitions API). */
  function toggle(event: React.MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      try {
        localStorage.setItem("mode", next);
      } catch {}
    };
    // Older browsers, and people who ask for less motion, get an instant switch.
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();

    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    document
      .startViewTransition(apply)
      .ready.then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {}); // A skipped transition still applies the theme.
  }
  return (
    <Button variant="icon" onClick={toggle} aria-label="Switch between light and dark" className="size-[44px] hover:text-accent">
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="transition-transform duration-300 motion-reduce:transition-none [[data-theme=dark]_&]:rotate-180">
        <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 3a7 7 0 0 1 0 14Z" fill="currentColor" />
      </svg>
    </Button>
  );
}
