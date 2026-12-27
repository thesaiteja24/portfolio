import "server-only";
import { cache } from "react";
import { getDb, hasDatabase } from "../db";
import { defaultTheme, themeSchema, type Theme } from "../theme";
import { siteContentSchema, visibleSections, type Project, type ProjectRecord, type SiteContent } from "./schema";
import { seedProjects, seedSite } from "./seed";

export type SiteDoc = {
  _id: "site";
  draft: SiteContent;
  published: SiteContent;
  theme: Theme;
  updatedAt: string;
};

export const siteCollection = async () => (await getDb()).collection<SiteDoc>("site");
export const projectCollection = async () => (await getDb()).collection<ProjectRecord>("projects");

function seedRecords(): ProjectRecord[] {
  const now = "2026-12-27T00:00:00.000Z";
  return seedProjects.map((p, order) => ({ ...p, order, visible: true, updatedAt: now, publishedAt: now }));
}

/** Writes starter content once. Existing documents are never overwritten. */
export async function initializeContent() {
  const projects = await projectCollection();
  await projects.createIndex({ slug: 1 }, { unique: true });
  for (const record of seedRecords()) {
    await projects.updateOne({ slug: record.slug }, { $setOnInsert: record }, { upsert: true });
  }
  // Written last: its presence marks the database as the source of truth.
  await (await siteCollection()).updateOne(
    { _id: "site" },
    { $setOnInsert: { draft: seedSite, published: seedSite, theme: defaultTheme, updatedAt: new Date().toISOString() } },
    { upsert: true },
  );
}

/*
 * A database error is deliberately not caught: during revalidation Next keeps
 * serving the last good page, which is better than silently showing seed data.
 */
export const getSiteDoc = cache(async (): Promise<SiteDoc | null> => {
  if (!hasDatabase()) return null;
  return (await siteCollection()).findOne({ _id: "site" });
});

export const getRecords = cache(async (): Promise<ProjectRecord[]> => {
  if (!(await getSiteDoc())) return seedRecords();
  return (await projectCollection()).find({}, { projection: { _id: 0 } }).sort({ order: 1 }).toArray();
});

export async function getSite(mode: "published" | "draft" = "published") {
  const doc = await getSiteDoc();
  const content = siteContentSchema.catch(seedSite).parse(doc?.[mode] ?? seedSite);
  const theme = themeSchema.catch(defaultTheme).parse(doc?.theme ?? defaultTheme);
  return { content, theme };
}

/** Projects that have a case study page to show. */
export const getCaseStudies = async (mode: "published" | "draft" = "published") => (await getProjects(mode)).filter((p) => visibleSections(p).length > 0);

/** Visible projects only. Draft mode is for the signed-in preview. */
async function getProjects(mode: "published" | "draft" = "published"): Promise<Project[]> {
  const records = await getRecords();
  return records.flatMap((r) => {
    const content = r[mode];
    return r.visible && content ? [{ ...content, slug: r.slug, updatedAt: r.publishedAt ?? r.updatedAt }] : [];
  });
}
