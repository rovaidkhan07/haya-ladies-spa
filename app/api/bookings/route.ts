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
  idempotencyKey: z.string().max(64).optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return fail("VALIDATION", "Invalid request."); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return fail("VALIDATION", "Please check your details and try again.");
  const input = parsed.data;

  const mobile = normaliseMobile(input.mobile);
  if (!mobile) return fail("VALIDATION", "Please enter a valid Pakistani mobile number (e.g. 0300 1234567).");

  // Never trust client-supplied price/duration: recompute from the DB.
  const duration = await prisma.serviceDuration.findFirst({
    where: { serviceId: input.serviceId, minutes: input.durationMinutes, active: true },
    include: { service: true },
  });
  if (!duration || !duration.service.active) return fail("NOT_FOUND", "That treatment is not available.");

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
    const booking = await prisma.$transaction(async (tx) => {
      const assignedTherapistId = await assertSlotBookable(
        tx as typeof prisma, input.date, input.slot, duration.minutes, input.therapistId ?? null
      );
      const customer = await tx.customer.upsert({
        where: { mobileNormalised: mobile },
        update: { name: input.name },
        create: { name: input.name, mobileNormalised: mobile, mobileDisplay: displayMobile(mobile), source: "WEBSITE" },
      });
      const counter = await tx.bookingCounter.upsert({
        where: { year },
        update: { lastSeq: { increment: 1 } },
        create: { year, lastSeq: 1 },
      });
      const code = `${prefix}-${year}-${String(counter.lastSeq).padStart(6, "0")}`;
      const created = await tx.booking.create({
        data: {
          bookingCode: code,
          customerId: customer.id,
          serviceId: duration.service.id,
          serviceNameSnapshot: duration.service.name,
          durationMinutesSnapshot: duration.minutes,
          pricePkrSnapshot: duration.pricePkr,
          therapistId: assignedTherapistId,
          therapistPreference: input.therapistId ? "SPECIFIC" : "NO_PREFERENCE",
          startAt, endAt, bufferMinutesSnapshot: buffer,
          status: "PENDING", source: "WEBSITE",
          notes: input.notes ?? "",
          idempotencyKey: input.idempotencyKey,
        },
      });
      await tx.bookingHistory.create({
        data: { bookingId: created.id, oldStatus: null, newStatus: "PENDING", action: "created", actorLabel: "customer" },
      });
      return created;
    });

    const waText = `Assalam-o-Alaikum, I just booked at Haya Ladies Spa. Booking ID: ${booking.bookingCode}, ${duration.service.name} (${duration.minutes} min) on ${input.date} at ${input.slot}. My name is ${input.name}.`;
    return ok({ bookingCode: booking.bookingCode, whatsappUrl: waLink(settings.whatsapp_number, waText) }, 201);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Something went wrong.";
    if (msg.includes("just taken")) return fail("SLOT_TAKEN", msg, 409);
    return fail("INTERNAL", "Something went wrong — please try again.", 500);
  }
}
