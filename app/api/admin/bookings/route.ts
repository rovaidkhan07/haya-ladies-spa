import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!("user" in auth)) return fail(auth.error.toUpperCase(), "Not authorised.", auth.status);
  const url = new URL(req.url);
  const status = url.searchParams.get("status") || undefined;
  const search = url.searchParams.get("search") || undefined;
  const bookings = await prisma.booking.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { bookingCode: { contains: search } },
              { customer: { name: { contains: search } } },
              { customer: { mobileNormalised: { contains: search.replace(/\D/g, "") } } },
            ],
          }
        : {}),
    },
    include: { customer: true, therapist: true, room: true },
    orderBy: { startAt: "desc" },
    take: 200,
  });
  return ok(bookings);
}
