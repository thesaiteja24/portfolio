import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const required = (max: number) => text(max).min(1, "Required");

/** http(s), mailto, or a path on this site. Blocks javascript: and protocol-relative URLs. */
export const isSafeUrl = (value: string) => /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(value);
const url = text(500).refine((v) => v === "" || isSafeUrl(v), "Use https://, mailto: or a path starting with /");

export const slugSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens").max(60);

const linkSchema = z.object({ label: required(60), url: url.min(1, "Required") });

const caseSectionSchema = z.object({
  id: slugSchema,
  title: required(80),
  body: text(8000),
  image: url.default(""),
  imageAlt: text(200).default(""),
  visible: z.boolean(),
});

export const projectContentSchema = z.object({
  title: required(80),
  summary: required(280),
  status: z.enum(["shipped", "in-progress", "planned"]),
  role: text(120),
  period: text(60),
  stack: z.array(required(40)).max(20),
  flow: z.array(z.object({ label: required(30), note: text(90) })).max(6),
  links: z.array(linkSchema).max(8),
  sections: z.array(caseSectionSchema).max(12),
}).superRefine((value, ctx) => {
  const ids = value.sections.map((s) => s.id);
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", path: ["sections"], message: "Section anchors must be unique" });
  value.sections.forEach((s, i) => {
    if (s.image && !s.imageAlt) ctx.addIssue({ code: "custom", path: ["sections", i, "imageAlt"], message: "Describe the image" });
  });
});

/** The three blocks of the homepage. Content controls their order and visibility. */
const homeSectionKeys = ["intro", "stack", "contact"] as const;

export const siteContentSchema = z.object({
  name: required(60),
  role: required(100),
  /** The "Now" line above the headline. Empty hides it. */
  status: text(90),
  headline: required(160),
  headlineAccent: text(80).default(""),
  /** A word of the headline shown in a selection box, and the label under it. */
  highlight: text(30).default("tap"),
  highlightTag: text(24).default("onPress()"),
  intro: required(500),
  /** Short list of focus areas beside the hero buttons, also used on the social image. */
  tagline: text(80),
  stack: z.object({ heading: required(80), note: text(160) }),
  contact: z.object({ heading: required(60), message: required(400), email: z.union([z.literal(""), z.email()]), links: z.array(linkSchema).max(8) }),
  sections: z.array(z.object({ key: z.enum(homeSectionKeys), navLabel: required(30), visible: z.boolean() }))
    .length(homeSectionKeys.length)
    .refine((s) => new Set(s.map((x) => x.key)).size === s.length, "Each section appears once"),
  seo: z.object({ title: required(70), description: required(170) }),
});

export type CaseSection = z.infer<typeof caseSectionSchema>;
export type ProjectContent = z.infer<typeof projectContentSchema>;
export type SiteContent = z.infer<typeof siteContentSchema>;
export type SectionKey = (typeof homeSectionKeys)[number];

export type ProjectRecord = {
  slug: string;
  order: number;
  visible: boolean;
  draft: ProjectContent;
  published: ProjectContent | null;
  updatedAt: string;
  publishedAt: string | null;
};

export type Project = ProjectContent & { slug: string; updatedAt: string };

/** A project gets a public page only once it has at least one of these. */
export const visibleSections = (project: Pick<ProjectContent, "sections">) => project.sections.filter((s) => s.visible && s.body.trim());

export const publication = ({ draft, published }: Pick<ProjectRecord, "draft" | "published">) =>
  !published ? "draft" : JSON.stringify(draft) !== JSON.stringify(published) ? "changes" : visibleSections(published).length ? "live" : "nopage";

/** Text left for the owner to fill in. Publishing is refused while any remains. */
export const hasTodo = (value: unknown) => JSON.stringify(value).includes("[TODO");
