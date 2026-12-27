import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-32">
      <h1 className="h1">This page isn’t here</h1>
      <p className="mt-4 text-muted">The link may be old, or the case study is not published yet.</p>
      <p className="mt-8"><Link className="cta cta-primary" href="/">Go to the homepage</Link></p>
    </main>
  );
}
