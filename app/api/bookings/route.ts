import { z } from "zod";
import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/api";
import { assertSlotBookable } from "@/lib/availability";
import { displayMobile, karachiDateString, karachiToUtc, normaliseMobile } from "@/lib/format";
import { getSettings, waLink } from "@/lib/settings";

const schema = z.object({
  serviceId: z.string().min(1),
  durationMinutes: z.number().int().min(5).max(480),
  therapistId: z.string().nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slot: z.string().regex(/^\d{2}:\d{2}$/),
  name: z.string().trim().min(2).max(80),
  mobile: z.string().trim().min(10).max(16),
  notes: z.string().max(500).optional().default(""),
  serviceLocation: z.enum(["SPA", "HOME"]).default("SPA"),
  homeAddress: z.string().trim().max(300).optional().default(""),
  homeArea: z.string().trim().max(80).optional().default(""),
  idempotencyKey: z.string().max(64).optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return fail("VALIDATION", "Invalid request."); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return fail("VALIDATION", "Please check your details and try again.");
  const input = parsed.data;
  if (input.serviceLocation === "HOME") {
    if (input.durationMinutes !== 60) return fail("VALIDATION", "Home visits are available for 60-minute treatments only.");
    if (!input.homeAddress || !input.homeArea) return fail("VALIDATION", "Home address and area are required.");
  }

  const mobile = normaliseMobile(input.mobile);
  if (!mobile) return fail("VALIDATION", "Please enter a valid Pakistani mobile number (e.g. 0300 1234567).");

  // Never trust client-supplied price/duration: recompute from the DB.
  const duration = await prisma.serviceDuration.findFirst({
    where: { serviceId: input.serviceId, minutes: input.durationMinutes, active: true },
    include: { service: true },
  });
  if (!duration || !duration.service.active) return fail("NOT_FOUND", "That treatment is not available.");
  if (input.serviceLocation === "HOME" && !duration.service.atHome) return fail("NOT_FOUND", "This treatment is not available for home visits.");
  if (input.serviceLocation === "SPA" && !duration.service.atSpa) return fail("NOT_FOUND", "This treatment is not available at the spa.");

  if (input.idempotencyKey) {
    const existing = await prisma.booking.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
    if (existing) return ok({ bookingCode: existing.bookingCode, whatsappUrl: null });
  }

  const settings = await getSettings();
  const buffer = parseInt(settings.buffer_minutes || "10", 10);
  const prefix = settings.booking_code_prefix || "HYA";
  const startAt = karachiToUtc(input.date, input.slot);
  const endAt = new Date(startAt.getTime() + duration.minutes * 60000);
  const year = parseInt(karachiDateString(startAt).slice(0, 4), 10);

  try {
    const assignedTherapistId = await assertSlotBookable(
      prisma, input.date, input.slot, duration.minutes, input.therapistId ?? null, input.serviceLocation
    );
    const customer = await prisma.customer.upsert({
      where: { mobileNormalised: mobile },
      update: { name: input.name },
      create: { name: input.name, mobileNormalised: mobile, mobileDisplay: displayMobile(mobile), source: "WEBSITE" },
    });
    const counter = await prisma.bookingCounter.upsert({
      where: { year },
      update: { lastSeq: { increment: 1 } },
      create: { year, lastSeq: 1 },
    });
    const code = `${prefix}-${year}-${String(counter.lastSeq).padStart(6, "0")}`;
    const booking = await prisma.booking.create({
      data: {
        bookingCode: code,
        customerId: customer.id,
        serviceId: duration.service.id,
        serviceNameSnapshot: duration.service.name,
        durationMinutesSnapshot: duration.minutes,
        pricePkrSnapshot: input.serviceLocation === "HOME" ? 6000 : duration.pricePkr,
        therapistId: assignedTherapistId,
        therapistPreference: input.therapistId ? "SPECIFIC" : "NO_PREFERENCE",
        startAt, endAt, bufferMinutesSnapshot: buffer,
        serviceLocation: input.serviceLocation,
        homeAddress: input.serviceLocation === "HOME" ? input.homeAddress : "",
        homeArea: input.serviceLocation === "HOME" ? input.homeArea : "",
        status: "PENDING", source: "WEBSITE",
        notes: input.notes ?? "",
        idempotencyKey: input.idempotencyKey,
      },
    });
    await prisma.bookingHistory.create({
      data: { bookingId: booking.id, oldStatus: null, newStatus: "PENDING", action: "created", actorLabel: "customer" },
    });

    const locationText = input.serviceLocation === "HOME"
      ? `Home service in ${input.homeArea}: ${input.homeAddress}. Price: Rs 6,000.`
      : "At-spa booking.";
    const waText = `Assalam-o-Alaikum, I just booked at Haya Ladies Spa. Booking ID: ${booking.bookingCode}, ${duration.service.name} (${duration.minutes} min) on ${input.date} at ${input.slot}. ${locationText} My name is ${input.name}.`;
    return ok({ bookingCode: booking.bookingCode, whatsappUrl: waLink(settings.whatsapp_number, waText) }, 201);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Something went wrong.";
    if (msg.includes("just taken")) return fail("SLOT_TAKEN", msg, 409);
    return fail("INTERNAL", "Something went wrong — please try again.", 500);
  }
}
