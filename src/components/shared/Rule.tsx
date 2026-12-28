import { cn } from "@/lib/utils";

/** A full-width hairline with a small ring where it crosses each pair of side rails. */
export function Rule({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 z-30 h-px", className)}>
      <span className="absolute left-1/2 top-0 h-px w-screen -translate-x-1/2 bg-line" />
      <span className="absolute -left-[9px] -top-[4px] size-[9px] rounded-full border border-line bg-paper" />
      <span className="absolute -right-[9px] -top-[4px] size-[9px] rounded-full border border-line bg-paper" />
    </div>
  );
}
