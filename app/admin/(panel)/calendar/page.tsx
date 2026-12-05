import Link from "next/link";
import { prisma } from "@/lib/db";
import { addDays, formatPkr, karachiToUtc, todayKarachi, utcToKarachiHhmm } from "@/lib/format";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-gold/25 border-gold",
  CONFIRMED: "bg-emerald/10 border-emerald",
  COMPLETED: "bg-black/5 border-black/20",
  CANCELLED: "bg-red-50 border-red-200",
  NO_SHOW: "bg-black/10 border-black/30",
};

export default async function AdminCalendarPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const sp = await searchParams;
  const date = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : todayKarachi();
  const bookings = await prisma.booking.findMany({
    where: { startAt: { gte: karachiToUtc(date, "00:00"), lt: karachiToUtc(addDays(date, 1), "00:00") } },
    include: { customer: true, therapist: true, room: true },
    orderBy: { startAt: "asc" },
  });
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="font-display text-3xl">Calendar — {date}</h1>
        <span className="flex gap-2">
          <Link href={`/admin/calendar?date=${addDays(date, -1)}`} className="bg-white rounded-full px-4 py-2 text-sm card-shadow min-h-[44px] inline-flex items-center">← Prev day</Link>
          <Link href={`/admin/calendar?date=${todayKarachi()}`} className="bg-white rounded-full px-4 py-2 text-sm card-shadow min-h-[44px] inline-flex items-center">Today</Link>
          <Link href={`/admin/calendar?date=${addDays(date, 1)}`} className="bg-white rounded-full px-4 py-2 text-sm card-shadow min-h-[44px] inline-flex items-center">Next day →</Link>
        </span>
      </div>
      {bookings.length === 0 && <p className="bg-white rounded-2xl card-shadow p-6 text-muted">No bookings on this day.</p>}
      <div className="space-y-3">
        {bookings.map((b) => (
          <div key={b.id} className={`bg-white rounded-2xl border-l-8 card-shadow p-5 flex flex-wrap justify-between gap-3 ${STATUS_STYLE[b.status]}`}>
            <div>
              <p className="font-semibold">{utcToKarachiHhmm(b.startAt)} – {utcToKarachiHhmm(b.endAt)} · {b.customer.name}</p>
              <p className="text-sm text-muted">{b.serviceNameSnapshot} ({b.durationMinutesSnapshot} min) · {b.therapist?.name ?? "Unassigned"} · {b.room?.name ?? "No room"}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold tracking-wide">{b.status}</p>
              <p className="text-gold font-semibold">{formatPkr(b.pricePkrSnapshot)}</p>
              <p className="text-xs text-muted">{b.bookingCode}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
