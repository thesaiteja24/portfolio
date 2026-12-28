import { Button } from "@/components/shared/Button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-32">
      <h1 className="h1">This page isn’t here</h1>
      <p className="mt-4 text-muted">The link may be old or mistyped.</p>
      <p className="mt-8"><Button variant="primary" href="/">Go to the homepage</Button></p>
    </main>
  );
}
