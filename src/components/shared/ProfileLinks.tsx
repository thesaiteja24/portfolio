import { IconBrandGithub, IconBrandLinkedin } from "@tabler/icons-react";
import { Button } from "./Button";

export type Profile = { label: string; url: string; icon: "github" | "linkedin" };

export const profileIcons = { github: IconBrandGithub, linkedin: IconBrandLinkedin };

/** The outside profiles as icon-only buttons, each named for screen readers and on hover. */
export function ProfileLinks({ profiles }: { profiles: Profile[] }) {
  return profiles.map((p) => {
    const Icon = profileIcons[p.icon];
    return (
      <Button key={p.url} href={p.url} rel="me noopener" aria-label={p.label} title={p.label} className="size-9 justify-center px-0">
        <Icon size={18} stroke={1.7} aria-hidden="true" />
      </Button>
    );
  });
}
