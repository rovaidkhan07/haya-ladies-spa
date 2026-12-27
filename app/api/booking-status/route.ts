import { z } from "zod";
import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/api";
import { normaliseMobile } from "@/lib/format";

const schema = z.object({
  bookingCode: z.string().trim().min(4).max(32),
  mobile: z.string().trim().min(10).max(16),
});

// Very small in-memory rate limit per IP (Section 6.9).
const hits = new Map<string, { count: number; resetAt: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const now = Date.now();
  const rec = hits.get(ip);
  if (rec && rec.resetAt > now && rec.count >= 20) {
    return fail("RATE_LIMIT", "Too many attempts — please wait a few minutes.", 429);
  }
  if (!rec || rec.resetAt <= now) hits.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
  else rec.count += 1;

  let body: unknown;
  try { body = await req.json(); } catch { return fail("VALIDATION", "Invalid request."); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return fail("NOT_FOUND", "We could not find a booking with those details.");
  const mobile = normaliseMobile(parsed.data.mobile);
  if (!mobile) return fail("NOT_FOUND", "We could not find a booking with those details.");

  const booking = await prisma.booking.findFirst({
    where: { bookingCode: parsed.data.bookingCode.toUpperCase(), customer: { mobileNormalised: mobile } },
    include: { therapist: true },
  });
  // One generic message — never reveal which field was wrong.
  if (!booking) return fail("NOT_FOUND", "We could not find a booking with those details.");
  return ok({
    bookingCode: booking.bookingCode,
    status: booking.status,
    serviceName: booking.serviceNameSnapshot,
    durationMinutes: booking.durationMinutesSnapshot,
    therapistName: booking.therapist ? booking.therapist.name.split(" ")[0] : null,
    startAt: booking.startAt.toISOString(),
    pricePkr: booking.pricePkrSnapshot,
    serviceLocation: booking.serviceLocation,
    homeAddress: booking.homeAddress,
    homeArea: booking.homeArea,
  });
}
