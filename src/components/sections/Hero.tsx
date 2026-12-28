import { Button } from "../shared/Button";
import { Section } from "../shared/Section";
import { selectWord } from "../shared/Selected";
import { HeroSky } from "../effects/HeroSky";
import type { SectionProps } from "./types";

export function Hero({ site }: SectionProps) {
  return (
    <Section id="intro" backdrop={<HeroSky />} className="isolate pt-16" ruleClassName="top-16" bodyClassName="relative z-10 px-5 pb-16 pt-16 md:px-10 md:pb-24 md:pt-22">
      {site.status && (
        <p className="flex w-fit flex-wrap items-center gap-2.5">
          <span className="rounded-md bg-brand px-2 py-0.5 font-mono meta text-white">Now</span>
          <span className="text-muted">{site.status}</span>
        </p>
      )}
      <h1 id="intro-title" className="h1 mt-7 max-w-4xl">
        {selectWord(site.headline, site.highlight, site.highlightTag)}{" "}
        <span className="serif">{site.headlineAccent}</span>
      </h1>
      <p className="mt-8 max-w-xl text-[1.03125rem] leading-relaxed text-muted">{site.intro}</p>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        <Button variant="primary" href="#contact">Get in touch</Button>
        {site.tagline && <span className="meta ml-1 font-mono text-faint">{site.tagline}</span>}
      </div>
    </Section>
  );
}
