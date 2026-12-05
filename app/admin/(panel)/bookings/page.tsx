import { prisma } from "@/lib/db";
import { formatDateTimeKarachi, formatPkr } from "@/lib/format";
import BookingStatusActions from "@/components/admin/BookingStatusActions";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-gold/20 text-yellow-900",
  CONFIRMED: "bg-emerald/10 text-emerald",
  COMPLETED: "bg-black/5 text-muted",
  CANCELLED: "bg-red-50 text-red-800",
  NO_SHOW: "bg-black/10 text-ink",
};

export default async function AdminBookingsPage({ searchParams }: { searchParams: Promise<{ status?: string; search?: string }> }) {
  const sp = await searchParams;
  const bookings = await prisma.booking.findMany({
    where: {
      ...(sp.status ? { status: sp.status } : {}),
      ...(sp.search
        ? { OR: [{ bookingCode: { contains: sp.search } }, { customer: { name: { contains: sp.search } } }] }
        : {}),
    },
    include: { customer: true, therapist: true, room: true, history: { orderBy: { createdAt: "asc" } } },
    orderBy: { startAt: "desc" },
    take: 200,
  });
  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Bookings</h1>
      <form className="flex flex-wrap gap-3 mb-6" method="get">
        <input name="search" defaultValue={sp.search ?? ""} placeholder="Search Booking ID or name" className="bg-white border border-black/10 rounded-full px-4 py-2.5 text-sm min-h-[44px]" />
        <select name="status" defaultValue={sp.status ?? ""} className="bg-white border border-black/10 rounded-full px-4 py-2.5 text-sm min-h-[44px]">
          <option value="">All statuses</option>
          {["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button className="bg-emerald text-white rounded-full px-5 py-2.5 text-sm font-semibold min-h-[44px]">Filter</button>
      </form>
      <div className="bg-white rounded-2xl card-shadow overflow-x-auto">
        <table className="w-full text-sm min-w-[820px]">
          <thead>
            <tr className="text-left text-muted border-b border-black/5">
              <th className="p-4">Booking</th><th className="p-4">Customer</th><th className="p-4">Treatment</th>
              <th className="p-4">When</th><th className="p-4">Therapist / Room</th><th className="p-4">Price</th>
              <th className="p-4">Status</th><th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-b border-black/5 last:border-0 align-top">
                <td className="p-4 font-medium">{b.bookingCode}<span className="block text-xs text-muted">{b.source}</span></td>
                <td className="p-4">{b.customer.name}<span className="block text-xs text-muted">{b.customer.mobileDisplay}</span></td>
                <td className="p-4">{b.serviceNameSnapshot}<span className="block text-xs text-muted">{b.durationMinutesSnapshot} min</span></td>
                <td className="p-4">{formatDateTimeKarachi(b.startAt)}</td>
                <td className="p-4">{b.therapist?.name ?? "—"}<span className="block text-xs text-muted">{b.room?.name ?? "Unassigned"}</span></td>
                <td className="p-4 text-gold font-semibold">{formatPkr(b.pricePkrSnapshot)}</td>
                <td className="p-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[b.status]}`}>{b.status}</span>
                  <span className="block text-xs text-muted mt-1">{b.history.length} history entries</span></td>
                <td className="p-4"><BookingStatusActions bookingId={b.id} status={b.status} pricePkr={b.pricePkrSnapshot} /></td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr><td colSpan={8} className="p-6 text-muted">No bookings found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
