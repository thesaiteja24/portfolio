import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Portfolio preview";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#0a0a0a", color: "#fafafb" }}>
        <div style={{ fontSize: 36, color: "#8eadff" }}>{site.name}</div>
        <div style={{ fontSize: 68, lineHeight: 1.15, maxWidth: 960 }}>{[site.headline, site.headlineAccent].filter(Boolean).join(" ")}</div>
        <div style={{ display: "flex", fontSize: 26, color: "#aeb3bd" }}>{site.tagline}</div>
      </div>
    ),
    size,
  );
}
