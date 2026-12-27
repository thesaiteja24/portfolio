import localFont from "next/font/local";

/* Self-hosted and preloaded, with fallbacks sized to match so text does not jump when they arrive. */
const sans = localFont({ src: "./geist-latin-wght-normal.woff2", weight: "100 900", variable: "--font-geist" });
const mono = localFont({ src: "./geist-mono-latin-wght-normal.woff2", weight: "100 900", variable: "--font-geist-mono", adjustFontFallback: false });
const serif = localFont({ src: "./source-serif-4-latin-wght-normal.woff2", weight: "200 900", variable: "--font-source-serif", adjustFontFallback: "Times New Roman" });

export const fontVariables = `${sans.variable} ${mono.variable} ${serif.variable}`;
