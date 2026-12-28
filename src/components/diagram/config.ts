/* The one place for what every diagram can use: colours, icons and timing. */
import { IconArrowsSplit2, IconBroadcast, IconBrowser, IconDeviceMobile, IconInbox, IconServer2, IconSettings } from "@tabler/icons-react";
import { brands } from "./brands.ts";

/** A wire's light and a box's icon take one of these. */
export const tones = {
  red: "#ff4438",
  green: "#2fb457",
  blue: "#2f54d1",
  gold: "#e9b41c",
  pink: "#f0609e",
  purple: "#9b6bff",
  cyan: "#19c3dc",
  sky: "#6ea8fe",
} as const;
export type Tone = keyof typeof tones;

/** Line icons (Tabler) and product logos (Simple Icons). Add an entry to offer a new one. */
export const icons = {
  server: { line: IconServer2 }, mobile: { line: IconDeviceMobile }, browser: { line: IconBrowser }, gateway: { line: IconArrowsSplit2 },
  realtime: { line: IconBroadcast }, queue: { line: IconInbox }, worker: { line: IconSettings },
  postgresql: { brand: brands.postgresql }, mongodb: { brand: brands.mongodb }, redis: { brand: brands.redis }, firebase: { brand: brands.firebase }, docker: { brand: brands.docker },
};
export type IconName = keyof typeof icons;

/** Seconds a light takes to cross a wire, and the gap between one step and the next. */
export const timing = { hop: 1.2, gap: 0.6 };
export const loopFor = (steps: number[]) => Math.round((Math.max(0, ...steps) * timing.gap + timing.hop + timing.gap) * 100) / 100;
