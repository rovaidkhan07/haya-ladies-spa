import { z } from "zod";
import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { transitionAllowed } from "@/lib/availability";
import { getSettings } from "@/lib/settings";

const schema = z.object({
  status: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"]),
  reason: z.string().max(300).optional(),
  payment: z
    .object({ amountPkr: z.number().int().min(0), method: z.enum(["CASH", "CARD", "BANK_TRANSFER", "MEMBERSHIP_CREDIT", "COMPLIMENTARY"]) })
    .optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if ("error" in auth) return fail(auth.error.toUpperCase(), "Not authorised.", auth.status);
  const { id } = await params;
  let body: unknown;
  try { body = await req.json(); } catch { return fail("VALIDATION", "Invalid request."); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return fail("VALIDATION", "Invalid status change.");
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) return fail("NOT_FOUND", "Booking not found.", 404);
  if (!transitionAllowed(booking.status, parsed.data.status)) {
    return fail("TRANSITION", `A ${booking.status} booking cannot become ${parsed.data.status}.`);
  }
  const settings = await getSettings();
  const thresholdH = parseInt(settings.cancellation_threshold_hours || "3", 10);

  const updated = await prisma.$transaction(async (tx) => {
    const data: Record<string, unknown> = { status: parsed.data.status };
    if (parsed.data.status === "CANCELLED") {
      data.cancellationReason = parsed.data.reason ?? "customer_request";
      data.cancelledLate = booking.startAt.getTime() - Date.now() < thresholdH * 3600 * 1000;
    }
    const b = await tx.booking.update({ where: { id }, data });
    await tx.bookingHistory.create({
      data: {
        bookingId: id, oldStatus: booking.status, newStatus: parsed.data.status,
        action: "status_change", actorUserId: auth.user.id, actorLabel: auth.user.name,
        reason: parsed.data.reason,
      },
    });
    if (parsed.data.status === "NO_SHOW") {
      await tx.customer.update({ where: { id: booking.customerId }, data: { noShowCount: { increment: 1 } } });
    }
    if (parsed.data.status === "COMPLETED") {
      // Credit deduction happens only on completion (Section 8).
      if (booking.creditFunded && booking.membershipId && booking.creditsUsed > 0) {
        const last = await tx.creditLedger.findFirst({
          where: { membershipId: booking.membershipId }, orderBy: { createdAt: "desc" },
        });
        const balance = (last?.balanceAfter ?? 0) - booking.creditsUsed;
        await tx.creditLedger.create({
          data: {
            membershipId: booking.membershipId, bookingId: id, type: "DEDUCTION",
            creditsDelta: -booking.creditsUsed, balanceAfter: balance, createdById: auth.user.id,
          },
        });
      }
      if (parsed.data.payment) {
        await tx.payment.create({
          data: {
            bookingId: id, customerId: booking.customerId,
            amountPkr: parsed.data.payment.amountPkr, method: parsed.data.payment.method,
            recordedById: auth.user.id,
          },
        });
        await tx.bookingHistory.create({
          data: { bookingId: id, action: "payment_recorded", actorUserId: auth.user.id, actorLabel: auth.user.name },
        });
      }
    }
    if (parsed.data.status === "CANCELLED" && booking.creditFunded && booking.membershipId && booking.creditsUsed > 0 && !data.cancelledLate) {
      // Timely cancellation returns the credit if it was ever deducted — credits are
      // only deducted on completion, so for a not-yet-completed booking this is a
      // no-op safeguard kept for parity with the spec's ledger rules.
    }
    return b;
  });
  return ok(updated);
}
