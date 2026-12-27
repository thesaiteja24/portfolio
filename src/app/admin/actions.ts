"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, signIn, signOut } from "@/lib/auth";
import { hasTodo, projectContentSchema, siteContentSchema, slugSchema, type ProjectContent } from "@/lib/content/schema";
import { mdxProblem } from "@/lib/mdx";
import { initializeContent, projectCollection, siteCollection } from "@/lib/content/repo";
import { themeSchema } from "@/lib/theme";

export type Result = { ok: boolean; message: string; errors?: string[] };

const invalid = (error: z.ZodError): Result => ({
  ok: false,
  message: "Nothing was saved. Fix these first:",
  errors: error.issues.map((i) => `${i.path.join(" › ") || "value"}: ${i.message}`),
});
const todoBlock: Result = { ok: false, message: "Not published: replace or remove every [TODO …] note first. Save draft keeps your work." };
const refresh = () => revalidatePath("/", "layout");
const now = () => new Date().toISOString();

export async function loginAction(_previous: { error: string } | null, form: FormData) {
  const result = await signIn(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (result) return result;
  redirect("/admin");
}

export async function logoutAction() {
  await signOut();
  redirect("/admin/login");
}

export async function initializeAction() {
  await requireAdmin();
  await initializeContent();
  refresh();
}

export async function createProjectAction(_previous: Result | null, form: FormData): Promise<Result> {
  await requireAdmin();
  const title = String(form.get("title") ?? "").trim();
  const slug = slugSchema.safeParse(title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60));
  if (!title || title.length > 80 || !slug.success) return { ok: false, message: "Enter a title of up to 80 characters." };
  const projects = await projectCollection();
  if (await projects.findOne({ slug: slug.data })) return { ok: false, message: "A project with that address already exists." };
  const last = await projects.find().sort({ order: -1 }).limit(1).next();
  const draft: ProjectContent = { title, summary: "[TODO One sentence about this project]", status: "planned", role: "", period: "", stack: [], flow: [], links: [], sections: [] };
  await projects.insertOne({ slug: slug.data, order: (last?.order ?? -1) + 1, visible: true, draft, published: null, updatedAt: now(), publishedAt: null });
  redirect(`/admin/projects/${slug.data}`);
}

export async function saveProjectAction(slug: string, input: unknown, publish: boolean): Promise<Result> {
  await requireAdmin();
  const id = slugSchema.safeParse(slug);
  const parsed = projectContentSchema.safeParse(input);
  if (!id.success) return { ok: false, message: "Unknown project." };
  if (!parsed.success) return invalid(parsed.error);
  const errors = parsed.data.sections.flatMap((s) => {
    const problem = mdxProblem(s.body);
    return problem ? [`${s.title}: ${problem}`] : [];
  });
  if (errors.length) return { ok: false, message: "Nothing was saved. Fix the MDX first:", errors };
  if (publish && hasTodo(parsed.data)) return todoBlock;
  const result = await (await projectCollection()).updateOne(
    { slug: id.data },
    { $set: { draft: parsed.data, updatedAt: now(), ...(publish && { published: parsed.data, publishedAt: now() }) } },
  );
  if (!result.matchedCount) return { ok: false, message: "That project no longer exists." };
  if (publish) refresh();
  return { ok: true, message: publish ? "Published." : "Draft saved. The public site has not changed." };
}

export async function unpublishProjectAction(slug: string) {
  await requireAdmin();
  await (await projectCollection()).updateOne({ slug: slugSchema.parse(slug) }, { $set: { published: null, publishedAt: null } });
  refresh();
}

export async function deleteProjectAction(slug: string) {
  await requireAdmin();
  await (await projectCollection()).deleteOne({ slug: slugSchema.parse(slug) });
  refresh();
  redirect("/admin");
}

export async function setVisibilityAction(slug: string, visible: boolean) {
  await requireAdmin();
  await (await projectCollection()).updateOne({ slug: slugSchema.parse(slug) }, { $set: { visible: Boolean(visible) } });
  refresh();
}

export async function moveProjectAction(slug: string, direction: -1 | 1) {
  await requireAdmin();
  const projects = await projectCollection();
  const all = await projects.find().sort({ order: 1 }).toArray();
  const from = all.findIndex((p) => p.slug === slug);
  if (from < 0) return;
  const to = from + (direction === 1 ? 1 : -1);
  if (!all[to]) return;
  [all[from], all[to]] = [all[to], all[from]];
  await projects.bulkWrite(all.map((p, order) => ({ updateOne: { filter: { slug: p.slug }, update: { $set: { order } } } })));
  refresh();
}

export async function saveSiteAction(input: unknown, publish: boolean): Promise<Result> {
  await requireAdmin();
  const parsed = siteContentSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  if (publish && hasTodo(parsed.data)) return todoBlock;
  const result = await (await siteCollection()).updateOne(
    { _id: "site" },
    { $set: { draft: parsed.data, updatedAt: now(), ...(publish && { published: parsed.data }) } },
  );
  if (!result.matchedCount) return { ok: false, message: "Import the starter content from the Case studies page first." };
  if (publish) refresh();
  return { ok: true, message: publish ? "Published." : "Draft saved. The public site has not changed." };
}

export async function saveThemeAction(input: unknown): Promise<Result> {
  await requireAdmin();
  const parsed = themeSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const result = await (await siteCollection()).updateOne({ _id: "site" }, { $set: { theme: parsed.data } });
  if (!result.matchedCount) return { ok: false, message: "Import the starter content from the Case studies page first." };
  refresh();
  return { ok: true, message: "Theme applied to the public site." };
}
