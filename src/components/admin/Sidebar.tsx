"use client";

import { IconExternalLink, IconEye, IconFileText, IconHome, IconLogout, IconPalette } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/admin/actions";
import { ThemeToggle } from "@/components/site/header/ThemeToggle";
import { Logo } from "@/components/site/Logo";

const pages = [
  { href: "/admin", label: "Case studies", icon: IconFileText, also: "/admin/projects" },
  { href: "/admin/site", label: "Homepage", icon: IconHome },
  { href: "/admin/theme", label: "Appearance", icon: IconPalette },
];

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="a-side">
      <Link href="/admin" className="a-brand"><Logo size={26} />Admin</Link>
      <nav aria-label="Admin" className="a-nav">
        {pages.map(({ href, label, icon: Icon, also }) => (
          <Link key={href} href={href} className="a-link" aria-current={path === href || (also && path.startsWith(also)) ? "page" : undefined}>
            <Icon size={18} stroke={1.7} aria-hidden="true" />{label}
          </Link>
        ))}
      </nav>
      <div className="a-tools">
        <a href="/admin/preview" className="a-link" aria-label="Preview draft"><IconEye size={18} stroke={1.7} aria-hidden="true" /><span className="hidden min-[900px]:inline">Preview draft</span></a>
        <Link href="/" className="a-link" aria-label="View site"><IconExternalLink size={18} stroke={1.7} aria-hidden="true" /><span className="hidden min-[900px]:inline">View site</span></Link>
        <form action={logoutAction}>
          <button className="a-link w-full cursor-pointer" aria-label="Sign out"><IconLogout size={18} stroke={1.7} aria-hidden="true" /><span className="hidden min-[900px]:inline">Sign out</span></button>
        </form>
        <ThemeToggle />
      </div>
    </aside>
  );
}
