"use client";

import { useState } from "react";

export function CopyLink({ anchor, title }: { anchor: string; title: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  async function copy() {
    const url = `${location.origin}${location.pathname}#${anchor}`;
    history.replaceState(null, "", `#${anchor}`);
    try {
      await navigator.clipboard.writeText(url);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  }
  return (
    <button type="button" onClick={copy} className="no-print min-h-9 cursor-pointer text-sm text-muted hover:text-accent">
      <span aria-live="polite">{state === "done" ? "Link copied" : state === "failed" ? "Copy from the address bar" : "Copy link"}</span>
      <span className="sr-only"> to {title}</span>
    </button>
  );
}
