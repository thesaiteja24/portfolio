import Link from "next/link";
import { profileIcons, type Profile } from "../shared/ProfileLinks";

export type NavItem = { key: string; label: string };

const link = "rounded-full px-2.5 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-wash max-sm:block max-sm:py-2.5";

type Props = {
  ref: React.Ref<HTMLUListElement>;
  items: NavItem[];
  profiles: Profile[];
  /** On narrow screens the list is a popover opened by the menu button. */
  popover: boolean;
  onToggle: (open: boolean) => void;
  onNavigate: () => void;
};

/**
 * The one list of links. In a row on wide screens, with the profiles as icons at its end;
 * a popover with one link per line on narrow ones.
 */
export function SiteMenu({ ref, items, profiles, popover, onToggle, onNavigate }: Props) {
  return (
    <ul ref={ref} id="site-menu" popover={popover ? "auto" : undefined} onToggle={(e) => onToggle(e.newState === "open")} className="site-menu glass">
      {items.map((i) => (
        <li key={i.key} className="nav-start">
          <Link href={`/#${i.key}`} onClick={onNavigate} className={link}>{i.label}</Link>
        </li>
      ))}
      {profiles.map((p, n) => {
        const Icon = profileIcons[p.icon];
        return (
          <li key={p.url} className={n ? "nav-end" : "nav-end sm:ml-auto"}>
            <a href={p.url} rel="me noopener" title={p.label} onClick={onNavigate} className={`${link} sm:grid sm:size-[36px] sm:place-items-center sm:p-0`}>
              <span className="sm:sr-only">{p.label}</span>
              <Icon size={20} stroke={1.7} aria-hidden="true" className="max-sm:hidden" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
