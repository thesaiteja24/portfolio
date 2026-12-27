import type { Metadata, Viewport } from "next";
import { getSite } from "@/lib/content/repo";
import { siteUrl } from "@/lib/site-url";
import { themeCss } from "@/lib/theme";
import { fontVariables } from "./fonts";
import "./globals.css";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getSite();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: content.seo.title, template: `%s | ${content.name}` },
    description: content.seo.description,
    authors: [{ name: content.name, url: siteUrl }],
    openGraph: { type: "website", siteName: content.name, title: content.seo.title, description: content.seo.description },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { theme } = await getSite();
  // Runs before paint so the page never flashes the wrong color mode.
  const modeScript = `(function(){var m;try{m=localStorage.getItem("mode")}catch(e){}m=m||${JSON.stringify(theme.defaultMode)};if(m==="system")m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=m})()`;
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
        <style dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
