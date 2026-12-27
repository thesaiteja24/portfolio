import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/site/Logo";
import { authConfigured, getSession } from "@/lib/auth";

export default async function LoginPage() {
  const configured = authConfigured();
  if (configured && (await getSession())) redirect("/admin");
  return (
    <main className="a-shell a-center a-dots !grid-cols-1">
      <div className="a-auth">
        <div className="shadow-input rounded-2xl border border-line bg-white p-6 md:p-8 dark:bg-black">
          <Logo size={36} />
          <h1 className="a-title mt-5">Sign in</h1>
          <p className="a-sub">Manage your site content.</p>
          {configured ? (
            <LoginForm />
          ) : (
            <p className="mt-5 text-muted">
              Admin is switched off. Set <code>MONGODB_URI</code>, <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD_HASH</code>, then restart. The README has the steps.
            </p>
          )}
        </div>
        <p className="mt-4 text-center"><Link href="/" className="text-muted hover:text-ink">Back to the site</Link></p>
      </div>
    </main>
  );
}
