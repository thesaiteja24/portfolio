import Link from "next/link";
import { cn } from "@/lib/utils";

const variants = {
  primary: "cta cta-primary",
  secondary: "cta cta-secondary",
  /** A bare round control around an icon; give it a size. */
  icon: "grid cursor-pointer place-items-center rounded-full",
};

type Shared = { variant?: keyof typeof variants };
type ButtonProps = Shared & (({ href: string } & Omit<React.ComponentProps<"a">, "href">) | ({ href?: undefined } & React.ComponentProps<"button">));

/** Every button on the site. With an href it is a link, without one a button. */
export function Button({ variant = "secondary", className, ...props }: ButtonProps) {
  const classes = cn(variants[variant], className);
  if (props.href === undefined) return <button type="button" className={classes} {...props} />;
  // Paths within the site go through the router; anchors and outside addresses stay plain links.
  const Anchor = props.href.startsWith("/") ? Link : "a";
  return <Anchor className={classes} {...props} />;
}
