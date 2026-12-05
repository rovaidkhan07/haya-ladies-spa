import { z } from "zod";
import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/api";
import {
  clearLoginFailures, loginRateLimited, recordLoginFailure, setSessionCookie, verifyPassword,
} from "@/lib/auth";

const schema = z.object({ email: z.string().email(), password: z.string().min(1).max(200) });

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return fail("VALIDATION", "Invalid request."); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return fail("VALIDATION", "Enter your email and password.");
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const key = `${parsed.data.email.toLowerCase()}|${ip}`;
  if (loginRateLimited(key)) {
    return fail("RATE_LIMIT", "Too many failed attempts. Please wait 15 minutes and try again.", 429);
  }
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  // Generic error — never reveal whether the email exists.
  if (!user || !user.active || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    recordLoginFailure(key);
    return fail("INVALID", "Email or password is incorrect.", 401);
  }
  clearLoginFailures(key);
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await prisma.auditLog.create({ data: { userId: user.id, action: "login", entityType: "user", entityId: user.id } });
  await setSessionCookie(user.id);
  return ok({ id: user.id, name: user.name, role: user.role });
}
