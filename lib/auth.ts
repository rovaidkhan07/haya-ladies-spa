import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./db";

export const SESSION_COOKIE = "haya_session";
const MAX_AGE = 7 * 24 * 60 * 60; // 7 days

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET is missing or too short (see .env.example)");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Math.floor(Date.now() / 1000) + MAX_AGE })
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!data.uid || typeof data.exp !== "number" || data.exp < Date.now() / 1000) return null;
    return data.uid as string;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export type SessionUser = { id: string; name: string; email: string; role: string };

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const uid = verifySessionToken(store.get(SESSION_COOKIE)?.value);
  if (!uid) return null;
  const user = await prisma.user.findUnique({ where: { id: uid } });
  if (!user || !user.active) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function requireAdmin(
  minRole: "ADMIN" | "RECEPTIONIST" = "RECEPTIONIST"
): Promise<{ user: SessionUser } | { error: "unauthorized" | "forbidden"; status: number }> {
  const user = await getSessionUser();
  if (!user) return { error: "unauthorized" as const, status: 401 };
  if (minRole === "ADMIN" && user.role !== "ADMIN") return { error: "forbidden" as const, status: 403 };
  return { user };
}

export async function hashPassword(pw: string): Promise<string> {
  return bcrypt.hash(pw, 12);
}

export async function verifyPassword(pw: string, hash: string): Promise<boolean> {
  return bcrypt.compare(pw, hash);
}

// Simple in-memory login rate limit: 5 failures / 15 min per email+IP (Section 14).
const failures = new Map<string, { count: number; resetAt: number }>();
export function loginRateLimited(key: string): boolean {
  const rec = failures.get(key);
  return !!rec && rec.resetAt > Date.now() && rec.count >= 5;
}
export function recordLoginFailure(key: string) {
  const now = Date.now();
  const rec = failures.get(key);
  if (!rec || rec.resetAt <= now) failures.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
  else rec.count += 1;
}
export function clearLoginFailures(key: string) {
  failures.delete(key);
}
