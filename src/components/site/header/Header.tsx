"use client";

import { IconMenu2, IconX } from "@tabler/icons-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { useEscape } from "@/hooks/use-escape";
import { useScrolled } from "@/hooks/use-scrolled";
import { cn } from "@/lib/utils";
import { Logo } from "../Logo";
import { ThemeToggle } from "./ThemeToggle";

type Item = { key: string; label: string };

const link = "rounded-full px-2.5 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-wash";

/*
 * Flat across the top of the page; once scrolled it gathers into a frosted pill
 * and the call to action slides in on the right.
 */
export function Header({ name, items, profile }: { name: string; items: Item[]; profile?: { label: string; url: string } }) {
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useEscape(open, close);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[60] px-3">
      <a href="#main" className="cta cta-primary pointer-events-auto fixed left-2 top-2 -translate-y-40 focus:translate-y-0">Skip to content</a>
      <nav
        aria-label="Main"
        className={cn(
          "pointer-events-auto mx-auto flex items-center gap-6 rounded-full transition-[max-width,height,translate,padding,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] motion-reduce:transition-none",
          scrolled || open ? "glass h-[3.25rem] max-w-[60rem] translate-y-3 pl-5 pr-2.5" : "h-16 max-w-[72rem] pl-2 pr-2 md:px-7",
        )}
      >
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.03em]">
          <Logo />
          {name}
        </Link>
        <ul className="hidden items-center gap-1 sm:flex">
          {items.map((i) => (
            <li key={i.key}><Link href={`/#${i.key}`} className={link}>{i.label}</Link></li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          {profile && <a href={profile.url} rel="me noopener" className={cn(link, "hidden sm:inline-block")}>{profile.label}</a>}
          {/* Grows from nothing, so the links beside it glide rather than jump. */}
          <div className={cn("hidden overflow-hidden transition-[max-width,opacity,visibility] duration-500 motion-reduce:transition-none sm:block", scrolled ? "visible max-w-40 opacity-100" : "invisible max-w-0 opacity-0")}>
            <div className="p-0.5 pl-1.5">
              <Link href="/#contact" className="cta cta-primary cta-round">Get in touch</Link>
            </div>
          </div>
          <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="grid size-10 cursor-pointer place-items-center rounded-full sm:hidden">
            {open ? <IconX size={22} aria-hidden="true" /> : <IconMenu2 size={22} aria-hidden="true" />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="glass pointer-events-auto mx-auto mt-5 flex max-w-[60rem] flex-col gap-1 rounded-3xl p-3 sm:hidden">
          {items.map((i) => (
            <Link key={i.key} href={`/#${i.key}`} onClick={close} className={cn(link, "py-2.5")}>{i.label}</Link>
          ))}
          {profile && <a href={profile.url} rel="me noopener" className={cn(link, "py-2.5")}>{profile.label}</a>}
        </div>
      )}
    </header>
  );
}
