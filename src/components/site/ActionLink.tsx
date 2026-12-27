import { cn } from "@/lib/utils";

/** A link styled as a button; primary is the lit blue face. */
export function ActionLink({ variant = "secondary", className, ...props }: React.ComponentProps<"a"> & { variant?: "primary" | "secondary" }) {
  return <a className={cn("cta", variant === "primary" ? "cta-primary" : "cta-secondary", className)} {...props} />;
}
