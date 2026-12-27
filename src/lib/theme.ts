import { z } from "zod";

export const surfaces = { light: "#ffffff", dark: "#0a0a0a" } as const;

export function contrast(a: string, b: string) {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex color");
const accent = (surface: string) =>
  hex.refine((v) => !hex.safeParse(v).success || contrast(v, surface) >= 4.5, `Needs 4.5:1 contrast against ${surface}`);

export const themeSchema = z.object({
  accentLight: accent(surfaces.light),
  accentDark: accent(surfaces.dark),
  headingFont: z.enum(["serif", "sans"]),
  defaultMode: z.enum(["system", "light", "dark"]),
});
export type Theme = z.infer<typeof themeSchema>;

export const defaultTheme: Theme = {
  accentLight: "#2f54c7",
  accentDark: "#8eadff",
  headingFont: "sans",
  defaultMode: "system",
};

/** Inline token overrides. Values are validated above, so they are safe to print into a style tag. */
export function themeCss(input: unknown) {
  const parsed = themeSchema.safeParse(input);
  const t = parsed.success ? parsed.data : defaultTheme;
  const font = t.headingFont === "serif" ? "var(--font-serif)" : "var(--font-sans)";
  return `:root{--accent:${t.accentLight};--font-heading:${font}}:root[data-theme="dark"]{--accent:${t.accentDark}}`;
}
