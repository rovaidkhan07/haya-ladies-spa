import Link from "next/link";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { formatDateTimeKarachi, formatPkr, karachiDateString, addDays, karachiToUtc } from "@/lib/format";
import { getSettings, waLink } from "@/lib/settings";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-gold/20 text-yellow-900",
  CONFIRMED: "bg-emerald/10 text-emerald",
  COMPLETED: "bg-black/5 text-muted",
  CANCELLED: "bg-red-50 text-red-800",
  NO_SHOW: "bg-black/10 text-ink",
};

export default async function AdminDashboard() {
  const user = await getSessionUser();
  const isAdmin = user?.role === "ADMIN";
  const today = karachiDateString(new Date());
  const dayStart = karachiToUtc(today, "00:00");
  const dayEnd = karachiToUtc(addDays(today, 1), "00:00");
  const monthStart = karachiToUtc(today.slice(0, 8) + "01", "00:00");

  const [todays, pending, paymentsToday, paymentsMonth, newCustomers, activeMembers] = await Promise.all([
    prisma.booking.findMany({
      where: { startAt: { gte: dayStart, lt: dayEnd }, status: { in: ["PENDING", "CONFIRMED"] } },
      include: { customer: true, therapist: true },
      orderBy: { startAt: "asc" },
    }),
    prisma.booking.findMany({
      where: { status: "PENDING" },
      include: { customer: true },
      orderBy: { startAt: "asc" },
      take: 10,
    }),
    isAdmin ? prisma.payment.aggregate({ where: { createdAt: { gte: dayStart, lt: dayEnd } }, _sum: { amountPkr: true } }) : Promise.resolve(null),
    isAdmin ? prisma.payment.aggregate({ where: { createdAt: { gte: monthStart } }, _sum: { amountPkr: true } }) : Promise.resolve(null),
    prisma.customer.count({ where: { firstSeenAt: { gte: monthStart } } }),
    prisma.membership.count({ where: { status: "ACTIVE", expiryDate: { gte: new Date() } } }),
  ]);
  const settings = await getSettings();

  const cards: [string, string][] = [
    ["Today's Bookings", String(todays.length)],
    ...(isAdmin
      ? ([
          ["Today's Revenue", formatPkr(paymentsToday?._sum.amountPkr ?? 0)],
          ["Revenue This Month", formatPkr(paymentsMonth?._sum.amountPkr ?? 0)],
        ] as [string, string][])
      : []),
    ["New Customers This Month", String(newCustomers)],
    ["Active Members", String(activeMembers)],
  ];

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="bg-white rounded-2xl card-shadow p-5">
            <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
            <p className="font-display text-3xl mt-2">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mt-8">
        <section className="bg-white rounded-2xl card-shadow p-6">
          <h2 className="font-display text-2xl mb-4">Today&apos;s schedule</h2>
          {todays.length === 0 && <p className="text-sm text-muted">No bookings today.</p>}
          <ul className="space-y-3">
            {todays.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 text-sm border-b border-black/5 pb-3 last:border-0">
                <div>
                  <p className="font-medium">{b.customer.name} — {b.serviceNameSnapshot}</p>
                  <p className="text-muted">{formatDateTimeKarachi(b.startAt)} · {b.therapist?.name ?? "Unassigned"}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[b.status]}`}>{b.status}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="bg-white rounded-2xl card-shadow p-6">
          <h2 className="font-display text-2xl mb-4">Pending confirmations</h2>
          {pending.length === 0 && <p className="text-sm text-muted">Nothing waiting. </p>}
          <ul className="space-y-3">
            {pending.map((b) => {
              const wa = waLink(settings.whatsapp_number, "");
              const customerWa = `https://wa.me/${b.customer.mobileNormalised}?text=${encodeURIComponent(
                (settings.whatsapp_template_confirmation || "")
                  .replace("{name}", b.customer.name)
                  .replace("{booking_id}", b.bookingCode)
                  .replace("{service}", b.serviceNameSnapshot)
              )}`;
              void wa;
              return (
                <li key={b.id} className="flex items-center justify-between gap-3 text-sm border-b border-black/5 pb-3 last:border-0">
                  <div>
                    <p className="font-medium">{b.bookingCode} — {b.customer.name}</p>
                    <p className="text-muted">{b.serviceNameSnapshot} · {formatDateTimeKarachi(b.startAt)}</p>
                  </div>
                  <span className="flex gap-2">
                    <a href={customerWa} target="_blank" rel="noreferrer" className="bg-[#25D366] text-white rounded-full px-4 py-2 text-xs font-semibold min-h-[44px] inline-flex items-center">WhatsApp</a>
                    <Link href="/admin/bookings" className="bg-emerald text-white rounded-full px-4 py-2 text-xs font-semibold min-h-[44px] inline-flex items-center">Review</Link>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
