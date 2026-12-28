import type { Metadata, Viewport } from "next";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.seo.title, template: `%s | ${site.name}` },
  description: site.seo.description,
  authors: [{ name: site.name, url: siteUrl }],
  openGraph: { type: "website", siteName: site.name, title: site.seo.title, description: site.seo.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

/*
 * Runs before paint so the page never flashes the wrong color mode. It follows the system until
 * the reader picks a theme, and keeps the browser's own colours in step.
 */
const modeScript = `(function(){
var d=document.documentElement,q=matchMedia("(prefers-color-scheme: dark)");
function read(k){try{return localStorage.getItem(k)}catch(e){return null}}
function system(){var m=read("mode");if(m!=="light"&&m!=="dark")d.dataset.theme=q.matches?"dark":"light"}
function chrome(){var t=d.dataset.theme,c=t==="dark"?"#0a0a0a":"#ffffff";
document.querySelectorAll('meta[name="theme-color"]').forEach(function(x){x.content=c});
var s=document.querySelector('meta[name="color-scheme"]');if(s)s.content=t}
var m=read("mode");if(m==="light"||m==="dark")d.dataset.theme=m;else system();
q.addEventListener("change",system);
new MutationObserver(chrome).observe(d,{attributes:true,attributeFilter:["data-theme"]});
document.addEventListener("DOMContentLoaded",chrome)})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
