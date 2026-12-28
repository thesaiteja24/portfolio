"use client";

import { IconMenu2, IconX } from "@tabler/icons-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useScrolled } from "@/hooks/use-scrolled";
import { cn } from "@/lib/utils";
import { Button } from "../shared/Button";
import { Logo } from "../shared/Logo";
import type { Profile } from "../shared/ProfileLinks";
import { SiteMenu, type NavItem } from "./SiteMenu";
import { ThemeToggle } from "./ThemeToggle";

/*
 * Flat across the top of the page; once scrolled it gathers into a frosted pill.
 * Only movement and opacity animate, so scrolling never re-lays out the page.
 */
export function Header({ name, items, profiles }: { name: string; items: NavItem[]; profiles: Profile[] }) {
  const scrolled = useScrolled();
  const narrow = !useMediaQuery("(min-width: 40rem)");
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef<HTMLUListElement>(null);
  const open = narrow && menuOpen;
  const compact = scrolled || open;
  const close = () => {
    if (menu.current?.matches("[popover]:popover-open")) menu.current.hidePopover();
  };

  // Next leaves the scroll where it is for a link to the page you are on, so go up by hand.
  // With a part named in the address it does scroll up, and also clears the name.
  const toTop = (event: React.MouseEvent) => {
    close();
    if (location.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.scrollTo({ top: 0 });
  };

  return (
    <header className="@container pointer-events-none fixed inset-x-0 top-0 z-[60] px-3">
      <Button variant="primary" href="#main" className="pointer-events-auto fixed left-2 top-2 -translate-y-40 focus:translate-y-0">Skip to content</Button>
      <nav aria-label="Main" data-compact={compact || undefined} className="site-nav pointer-events-auto relative isolate mx-auto flex h-[3.25rem] max-w-[72rem] items-center gap-[24px]">
        <span aria-hidden="true" className={cn("nav-pill glass", compact ? "opacity-100" : "scale-x-[1.04] opacity-0")} />
        <Link href="/" onClick={toTop} className="nav-start -order-2 flex min-w-0 items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.03em]">
          <Logo />
          <span className="truncate">{name}</span>
        </Link>
        {/* The menu button sits just before its list, so focus moves from one into the other. */}
        <div className="nav-end shrink-0 sm:hidden">
          <Button variant="icon" aria-label="Menu" aria-expanded={open} aria-controls="site-menu" popoverTarget="site-menu" className="size-[40px]">
            {open ? <IconX size={22} aria-hidden="true" /> : <IconMenu2 size={22} aria-hidden="true" />}
          </Button>
        </div>
        <SiteMenu ref={menu} items={items} profiles={profiles} popover={narrow} onToggle={setMenuOpen} onNavigate={close} />
        <div className="nav-end shrink-0 max-sm:-order-1 max-sm:ml-auto max-sm:-mr-[20px] sm:-ml-[20px]">
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
