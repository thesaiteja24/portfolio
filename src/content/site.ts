import type { Profile } from "../components/shared/ProfileLinks";
/*
 * Everything on the homepage. Edit here and redeploy.
 * In a diagram, `wide` and `tall` are [column, row] on the dot grid, for wide screens and phones.
 * Wires only name the two cards they join; they find their own way.
 */
import { defineDiagram, type DiagramData } from "../components/diagram/layout.ts";

type SectionKey = "intro" | "stack" | "contact";

export type SiteContent = {
  name: string;
  role: string;
  /** The "Now" line above the headline. Empty hides it. */
  status: string;
  headline: string;
  headlineAccent: string;
  /** A word of the headline shown in a selection box, and the label under it. */
  highlight: string;
  highlightTag: string;
  intro: string;
  /** Short list of focus areas beside the hero buttons, also used on the social image. */
  tagline: string;
  stack: { heading: string; note: string; diagram: DiagramData };
  contact: { heading: string; message: string; email: string; links: Profile[] };
  /** The order here is the order on the page. */
  sections: { key: SectionKey; navLabel: string; visible: boolean }[];
  seo: { title: string; description: string };
};

export type { SectionKey };

export const site: SiteContent = {
  name: "Sai Teja",
  role: "Backend and platform-minded software engineer",
  status: "Going deeper into distributed systems",
  headline: "From the first tap",
  headlineAccent: "to the last query.",
  highlight: "tap",
  highlightTag: "onPress()",
  intro:
    "I’m Sai Teja, a software engineer with a backend and platform mindset. I work across mobile apps, backend APIs, databases and full-stack web, and I’m going deeper into cloud, DevOps, distributed systems and AI engineering.",
  tagline: "Mobile · Backend APIs · Databases",
  stack: {
    heading: "I own the stack, end to end.",
    note: "The apps on one side, the services and data behind them on the other.",
    diagram: defineDiagram({
      id: "stack",
      summary:
        "Web and mobile apps call a gateway. It routes to the API and to a realtime service. The API uses a Redis cache, MongoDB, PostgreSQL and a queue. Workers take jobs from the queue and send notifications through Firebase back to the mobile app. The services run in Docker.",
      cards: {
        web: { label: "Web apps", icon: "browser", device: true, wide: [4, 8], tall: [13, 1] },
        mobile: { label: "Mobile apps", icon: "mobile", device: true, wide: [4, 12], tall: [5, 1] },
        gateway: { label: "Gateway", icon: "gateway", tone: "cyan", wide: [17, 10], tall: [9, 8] },
        realtime: { label: "Realtime", icon: "realtime", tone: "pink", wide: [17, 16], tall: [3, 8] },
        cache: { label: "Cache", icon: "redis", wide: [25, 4], tall: [17, 9] },
        api: { label: "API", icon: "server", tone: "sky", wide: [25, 10], tall: [9, 14] },
        queue: { label: "Queue", icon: "queue", tone: "purple", wide: [25, 16], tall: [9, 19] },
        workers: { label: "Workers", icon: "worker", tone: "gold", wide: [34, 16], tall: [9, 23] },
        mongodb: { label: "MongoDB", icon: "mongodb", wide: [34, 4], tall: [17, 14] },
        postgres: { label: "PostgreSQL", icon: "postgresql", wide: [46, 10], tall: [17, 18] },
        notifications: { label: "Notifications", icon: "firebase", tone: "gold", wide: [46, 16], tall: [9, 28] },
      },
      groups: [{ label: "Docker", icon: "docker", members: ["gateway", "realtime", "api", "queue", "workers"] }],
      wires: [
        { from: "web", to: "gateway", step: 0, tone: "cyan" },
        { from: "mobile", to: "gateway", step: 0, tone: "cyan" },
        { from: "gateway", to: "api", step: 1, tone: "sky" },
        { from: "api", to: "cache", step: 2, tone: "red" },
        { from: "api", to: "postgres", step: 2, tone: "blue" },
        { from: "api", to: "mongodb", step: 2, tone: "green" },
        { from: "api", to: "queue", step: 2, tone: "purple" },
        { from: "queue", to: "workers", step: 3, tone: "gold" },
        { from: "workers", to: "notifications", step: 4, tone: "gold" },
        { from: "realtime", to: "gateway", step: 4, tone: "pink" },
        { from: "notifications", to: "mobile", step: 5, tone: "gold" },
      ],
    }),
  },
  contact: {
    heading: "Say hello",
    message: "Hiring for backend or platform work, or want to talk through something above? I’d like to hear from you.",
    email: "hello@thesaiteja.dev",
    links: [
      { label: "GitHub", url: "https://github.com/thesaiteja24", icon: "github" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/thesaiteja24/", icon: "linkedin" },
    ],
  },
  sections: [
    { key: "intro", navLabel: "Intro", visible: true },
    { key: "stack", navLabel: "Stack", visible: true },
    { key: "contact", navLabel: "Contact", visible: true },
  ],
  seo: {
    title: "Sai Teja, backend and platform engineer",
    description: "Portfolio of Sai Teja: mobile apps, backend APIs, databases and full-stack work, with an interest in cloud, distributed systems and AI engineering.",
  },
};
