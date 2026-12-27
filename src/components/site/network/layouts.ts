/*
 * The stack diagram as data: apps on one side, the backend on the other, wired the
 * way a request really travels. One layout for wide screens and one for narrow.
 */
import { IconArrowsSplit2, IconBroadcast, IconBrowser, IconDeviceMobile, IconInbox, IconServer2, IconSettings } from "@tabler/icons-react";
import type { brands } from "./brands";

type Client = { label: string; icon: typeof IconInbox; x: number; y: number; stacked?: boolean };
/** tint colours the icon or brand mark. */
type Service = { label: string; x: number; y: number; icon?: typeof IconInbox; brand?: keyof typeof brands; tint?: string };
/**
 * d runs in the direction data travels; step orders the hops within one loop. Level wires light up
 * as a line and turning ones carry a dot; `line` makes a turning wire light up as a line too.
 */
export type Hop = { d: string; step: number; color?: string; line?: boolean };
export type Layout = { id: string; viewBox: string; frame: [number, number, number, number]; clients: Client[]; services: Service[]; hops: Hop[] };

/* A light takes the colour of the part it serves. Gold is the worker and notification path; the rest is plain. */
export const PLAIN = "var(--lit)", REDIS = "#ff4438", MONGO = "#2fb457", POSTGRES = "#2f54d1", GOLD = "#e9b41c", PINK = "#f0609e", PURPLE = "#9b6bff", CYAN = "#19c3dc", SKY = "#6ea8fe";
export const COLORS = [PLAIN, REDIS, MONGO, POSTGRES, GOLD, PINK, PURPLE, CYAN, SKY];
export const W = 88, H = 66;
export const LOOP = 4.8;

export const wide: Layout = {
  id: "w", viewBox: "0 0 960 400", frame: [270, 148, 480, 222],
  clients: [
    { label: "Web apps", icon: IconBrowser, x: 16, y: 165 },
    { label: "Mobile apps", icon: IconDeviceMobile, x: 16, y: 235 },
  ],
  services: [
    { label: "Gateway", icon: IconArrowsSplit2, x: 340, y: 200, tint: CYAN },
    { label: "Realtime", icon: IconBroadcast, x: 340, y: 320, tint: PINK },
    { label: "Cache", brand: "redis", x: 500, y: 80 },
    { label: "API", icon: IconServer2, x: 500, y: 200, tint: SKY },
    { label: "Queue", icon: IconInbox, x: 500, y: 320, tint: PURPLE },
    { label: "Workers", icon: IconSettings, x: 670, y: 320, tint: GOLD },
    { label: "MongoDB", brand: "mongodb", x: 870, y: 80 },
    { label: "PostgreSQL", brand: "postgresql", x: 870, y: 200 },
    { label: "Notifications", brand: "firebase", x: 870, y: 320, tint: GOLD },
  ],
  hops: [
    { d: "M132 165H228V200H296", step: 0, color: CYAN },
    { d: "M132 235H228V200H296", step: 0, color: CYAN },
    { d: "M384 200H456", step: 1, color: SKY },
    { d: "M500 167V113", step: 2, color: REDIS },
    { d: "M544 200H826", step: 2, color: POSTGRES },
    { d: "M544 200H620V80H826", step: 2, color: MONGO, line: true },
    { d: "M500 233V287", step: 2, color: PURPLE },
    { d: "M544 320H626", step: 3, color: GOLD },
    { d: "M714 320H826", step: 4, color: GOLD },
    { d: "M340 287V233", step: 4, color: PINK },
    { d: "M870 353V386H70V252", step: 5, color: GOLD },
  ],
};

export const tall: Layout = {
  id: "t", viewBox: "-10 0 350 600", frame: [4, 100, 226, 402],
  clients: [
    { label: "Mobile apps", icon: IconDeviceMobile, x: 90, y: 24, stacked: true },
    { label: "Web apps", icon: IconBrowser, x: 250, y: 24, stacked: true },
  ],
  services: [
    { label: "Realtime", icon: IconBroadcast, x: 58, y: 160, tint: PINK },
    { label: "Gateway", icon: IconArrowsSplit2, x: 170, y: 160, tint: CYAN },
    { label: "Cache", brand: "redis", x: 290, y: 175 },
    { label: "API", icon: IconServer2, x: 170, y: 270, tint: SKY },
    { label: "MongoDB", brand: "mongodb", x: 290, y: 270 },
    { label: "Queue", icon: IconInbox, x: 170, y: 365, tint: PURPLE },
    { label: "PostgreSQL", brand: "postgresql", x: 290, y: 365 },
    { label: "Workers", icon: IconSettings, x: 170, y: 460, tint: GOLD },
    { label: "Notifications", brand: "firebase", x: 170, y: 560, tint: GOLD },
  ],
  hops: [
    { d: "M90 56V84H170V127", step: 0, color: CYAN },
    { d: "M250 56V84H170V127", step: 0, color: CYAN },
    { d: "M170 193V237", step: 1, color: SKY },
    { d: "M214 270H230V175H246", step: 2, color: REDIS },
    { d: "M214 270H246", step: 2, color: MONGO },
    { d: "M214 270H230V365H246", step: 2, color: POSTGRES, line: true },
    { d: "M170 303V332", step: 2, color: PURPLE },
    { d: "M170 398V427", step: 3, color: GOLD },
    { d: "M170 493V527", step: 4, color: GOLD },
    { d: "M102 160H126", step: 4, color: PINK },
    { d: "M126 560H-6V24H52", step: 5, color: GOLD },
  ],
};

export const summary =
  "Web and mobile apps call a gateway. It routes to the API and to a realtime service. The API uses a Redis cache, MongoDB, PostgreSQL and a queue. Workers take jobs from the queue and send notifications through Firebase back to the mobile app. The services run in Docker.";
