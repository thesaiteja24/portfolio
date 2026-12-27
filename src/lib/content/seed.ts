/**
 * Starter content. Case studies ship as drafts, and a project appears nowhere public
 * until its case study has been reviewed and published in /admin.
 * Replace every [TODO ...] before publishing.
 */
import type { CaseSection, ProjectContent, SiteContent } from "./schema.ts";

export const seedSite: SiteContent = {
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
  stack: { heading: "I own the stack, end to end.", note: "The apps on one side, the services and data behind them on the other." },
  contact: {
    heading: "Say hello",
    message: "Hiring for backend or platform work, or want to talk through something above? I’d like to hear from you.",
    email: "",
    links: [
      { label: "GitHub", url: "https://github.com/thesaiteja24" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/thesaiteja24/" },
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

const section = (id: string, title: string, body: string): CaseSection => ({ id, title, body, image: "", imageAlt: "", visible: true });

type Seed = { slug: string; published: ProjectContent; draft: ProjectContent };

function caseStudy(slug: string, card: Omit<ProjectContent, "sections">, sections: CaseSection[]): Seed {
  return { slug, published: { ...card, sections: [] }, draft: { ...card, sections } };
}

function planned(slug: string, title: string, summary: string, flow: ProjectContent["flow"]): Seed {
  const content: ProjectContent = { title, summary, status: "planned", role: "", period: "", stack: [], flow, links: [], sections: [] };
  return { slug, published: content, draft: content };
}

export const seedProjects: Seed[] = [
  caseStudy(
    "codegnan-student-app",
    {
      title: "Codegnan Student App",
      summary: "A mobile app where students follow attendance, coursework, job applications and support requests in one place.",
      status: "shipped",
      role: "Mobile engineer",
      period: "2026",
      stack: ["React Native", "Expo", "TypeScript", "TanStack Query", "Zustand", "MMKV"],
      flow: [
        { label: "Screens", note: "Expo Router" },
        { label: "Query cache", note: "Persisted on device" },
        { label: "API client", note: "Shared token refresh" },
        { label: "Services", note: "Backend APIs" },
        { label: "Push", note: "Expo notifications" },
      ],
      links: [],
    },
    [
      section("problem", "Problem", "Students needed attendance, academics, placements and help requests on their phones, on connections that are not always good, without losing their place or their session."),
      section("contribution", "Contribution", "I wrote the large majority of the commits in the mobile codebase. That work included a redesign from Figma, job applications with a resume check, a helpdesk with live comment updates, Expo SDK upgrades and moving push notifications from OneSignal to Expo."),
      section("architecture", "Architecture", "Expo Router screens read through TanStack Query, whose cache is persisted with MMKV. Session tokens live separately in the device’s secure store. One API client attaches tokens, refreshes them and records breadcrumbs for error reports."),
      section("decisions", "Decisions", "- **Secrets stay out of the cache.** Token and password fields are stripped before query data is written to disk.\n- **One refresh at a time.** Concurrent requests that receive a 401 wait on a single refresh instead of starting several.\n- **Refresh on return.** The app refetches stale data when it comes back to the foreground.\n- **Own the push path.** Each installation registers its own push token."),
      section("trade-offs", "Trade-offs", "Moving to Expo push simplified the stack but gave up custom notification buttons, iOS images and server-side click reporting. Open events are tracked in product analytics instead.\n\nA persisted cache makes the app usable sooner, at the cost of having to reason about stale data."),
      section("outcomes", "Outcomes", "[TODO Add outcomes you can verify and are allowed to share, for example where the app is released and who uses it.]"),
    ],
  ),
  caseStudy(
    "convolyst",
    {
      title: "Convolyst",
      summary: "An Android app that syncs work-phone call history and recordings reliably, even when the system restricts background work.",
      status: "in-progress",
      role: "Mobile engineer",
      period: "2026",
      stack: ["React Native", "Expo", "Kotlin", "SQLite", "WorkManager"],
      flow: [
        { label: "Call log", note: "Newest first" },
        { label: "SQLite", note: "Durable queue" },
        { label: "Matcher", note: "Recording to call" },
        { label: "Worker", note: "Android WorkManager" },
        { label: "API", note: "Resumable upload" },
      ],
      links: [],
    },
    [
      section("problem", "Problem", "Android pauses and kills background work, dialer apps save recordings in different places, and the network drops mid-upload. The app has to get each call and its recording to the server anyway, without duplicates and without asking the user to sort them."),
      section("contribution", "Contribution", "I wrote the mobile codebase: device pairing, permissions, the local database, a native Android module, recording discovery and matching, uploads and the analytics screens."),
      section("architecture", "Architecture", "A native worker reads the call log in bounded pages and commits progress to SQLite. Recordings come only from folders the user has authorised. A matcher links files to calls, and an upload queue sends them in resumable parts with stable idempotency keys."),
      section("decisions", "Decisions", "- **Sync belongs to the native worker.** The interface observes the database instead of running the heavy work.\n- **Newest first.** Recent calls are never stuck behind old history.\n- **Every page is committed.** A killed worker resumes where it stopped.\n- **Do not guess.** A recording is matched only inside a narrow time window with supporting evidence; otherwise it stays unmatched."),
      section("trade-offs", "Trade-offs", "WorkManager timing is inexact and some manufacturers delay it further. The app accepts that and does not ask for a battery exemption by default.\n\nStrict matching leaves some recordings unmatched, which is better than attaching one to the wrong call."),
      section("outcomes", "Outcomes", "[TODO Add rollout status and results you can verify and are allowed to share.]"),
    ],
  ),
  caseStudy(
    "english-coach",
    {
      title: "English Coach",
      summary: "A mobile app for practising spoken English, with live voice conversations with an AI coach, lessons and social practice.",
      status: "in-progress",
      role: "Mobile engineer",
      period: "2026",
      stack: ["React Native", "Expo", "TypeScript", "Kotlin", "WebSocket"],
      flow: [
        { label: "Microphone", note: "Speech detection" },
        { label: "Realtime client", note: "Ordered events" },
        { label: "Voice service", note: "AI turn" },
        { label: "Audio queue", note: "Chunked playback" },
      ],
      links: [],
    },
    [
      section("problem", "Problem", "Speaking practice only feels like a conversation if the app knows when you have finished, answers quickly, can be interrupted and recovers when the connection drops."),
      section("contribution", "Contribution", "I wrote most of the commits in the mobile app, working alongside three other contributors. My work covered the baseline introduction flow, curriculum and lesson flows, live rooms, the social feed and media uploads, friends and streaks, and analytics views."),
      section("architecture", "Architecture", "Voice activity is detected on the device from recorder levels. A WebSocket client exchanges sequenced events with the server, watches a heartbeat and reconnects within a fixed window. Reply audio arrives in chunks and is queued for playback. A native Android module handles incoming calls."),
      section("decisions", "Decisions", "- **Explicit call states.** Listening, processing, speaking, interrupted and reconnecting are separate states.\n- **Raise the bar during playback.** The speech threshold goes up while the coach talks, so it is less likely to hear itself.\n- **Resumable media uploads.** Large posts upload in parts and survive interruption."),
      section("trade-offs", "Trade-offs", "Level-based speech detection is small and predictable, but noisy rooms are hard for it. Sending audio as chunks over a WebSocket is simple to reason about, and carries more overhead than a dedicated media transport."),
      section("outcomes", "Outcomes", "[TODO Confirm your share of the work, then add release status and results you can verify.]"),
    ],
  ),
  planned("notification-gateway", "Notification Gateway", "A multi-tenant service that accepts notification requests from several applications and tracks each delivery through retries and failures.", [
    { label: "Tenants", note: "Isolated" },
    { label: "Ingest API", note: "Idempotent" },
    { label: "Queue", note: "Retries" },
    { label: "Providers", note: "Push, email" },
  ]),
  planned("photo-backup", "Photo Backup Platform", "A backup service with its own mobile app, built around resumable uploads, deduplication and safe restores.", [
    { label: "Mobile app", note: "Background upload" },
    { label: "Upload API", note: "Resumable" },
    { label: "Object storage", note: "Deduplicated" },
    { label: "Metadata", note: "Searchable" },
  ]),
  planned("postgres-pitr", "Resilient PostgreSQL", "A database setup with automated backups and point-in-time recovery, proven by rehearsed restores.", [
    { label: "Primary", note: "PostgreSQL" },
    { label: "WAL archive", note: "Continuous" },
    { label: "Base backups", note: "Scheduled" },
    { label: "Restore drill", note: "To a timestamp" },
  ]),
];
