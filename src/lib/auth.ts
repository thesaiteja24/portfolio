import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, hasDatabase } from "./db";
import { verifyPassword } from "./password";

const COOKIE = process.env.NODE_ENV === "production" ? "__Host-admin" : "admin";
const SESSION_HOURS = 12;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_TOTAL = 50;

type Session = { _id: string; email: string; expiresAt: Date };
type Attempt = { key: string; expiresAt: Date };

/** The admin credentials, or null when sign-in is switched off. */
function credentials() {
  const email = process.env.ADMIN_EMAIL, passwordHash = process.env.ADMIN_PASSWORD_HASH;
  return hasDatabase() && email && passwordHash ? { email, passwordHash } : null;
}

export const authConfigured = () => credentials() !== null;

const digest = (value: string) => createHash("sha256").update(value).digest("hex");

async function collections() {
  const db = await getDb();
  return { sessions: db.collection<Session>("sessions"), attempts: db.collection<Attempt>("loginAttempts") };
}

export async function signIn(email: string, password: string): Promise<{ error: string } | null> {
  const admin = credentials();
  if (!admin) return { error: "Admin sign-in is not configured." };
  const { sessions, attempts } = await collections();
  await Promise.all([
    attempts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);

  // Vercel sets x-forwarded-for itself; elsewhere a client could spoof it, which MAX_TOTAL covers.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = digest(ip);
  const active = { expiresAt: { $gt: new Date() } };
  // Record first, then count, so parallel requests cannot slip under the limit.
  await attempts.insertOne({ key, expiresAt: new Date(Date.now() + WINDOW_MS) });
  const [mine, total] = await Promise.all([attempts.countDocuments({ key, ...active }), attempts.countDocuments(active)]);
  if (mine > MAX_PER_IP || total > MAX_TOTAL) return { error: "Too many attempts. Try again in 15 minutes." };

  const expectedEmail = Buffer.from(digest(admin.email.trim().toLowerCase()));
  const emailOk = timingSafeEqual(expectedEmail, Buffer.from(digest(email.trim().toLowerCase())));
  const passwordOk = await verifyPassword(password, admin.passwordHash);
  if (!emailOk || !passwordOk) return { error: "Email or password is incorrect." };

  await attempts.deleteMany({ key });
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600_000);
  // The password hash is part of the id, so changing the password ends every session.
  await sessions.insertOne({ _id: digest(token + admin.passwordHash), email: admin.email, expiresAt });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return null;
}

export async function getSession() {
  const token = (await cookies()).get(COOKIE)?.value;
  const admin = credentials();
  if (!token || !admin) return null;
  const { sessions } = await collections();
  return sessions.findOne({ _id: digest(token + admin.passwordHash), expiresAt: { $gt: new Date() } });
}

/** Call at the top of every admin page and every server action. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token && hasDatabase()) {
    await (await collections()).sessions.deleteOne({ _id: digest(token + process.env.ADMIN_PASSWORD_HASH) });
  }
  jar.delete(COOKIE);
}
