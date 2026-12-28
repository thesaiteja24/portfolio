import { cn } from "@/lib/utils";
import { Rule } from "./Rule";

type SectionProps = {
  /** Also names the heading that labels the section: `${id}-title`. */
  id: string;
  /** Decoration drawn behind the content. */
  backdrop?: React.ReactNode;
  className?: string;
  ruleClassName?: string;
  /** Spacing and background of the content. */
  bodyClassName?: string;
  children: React.ReactNode;
};

/** One block of the page: a divider across the top, then the content. */
export function Section({ id, backdrop, className, ruleClassName, bodyClassName, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative", className)}>
      {backdrop}
      <Rule className={ruleClassName} />
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
