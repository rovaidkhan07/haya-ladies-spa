import { prisma } from "@/lib/db";
import Stub from "@/components/admin/Stub";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<{ search?: string }> }) {
  const sp = await searchParams;
  const customers = await prisma.customer.findMany({
    where: sp.search
      ? { OR: [{ name: { contains: sp.search } }, { mobileNormalised: { contains: sp.search.replace(/\D/g, "") } }] }
      : undefined,
    include: { _count: { select: { bookings: true } } },
    orderBy: { firstSeenAt: "desc" },
    take: 100,
  });
  return (
    <Stub title="Customers (CRM)" phase="Phase 4 (full profiles, notes, membership view)">
      <form className="flex gap-3 mb-5" method="get">
        <input name="search" defaultValue={sp.search ?? ""} placeholder="Search name or mobile" className="bg-white border border-black/10 rounded-full px-4 py-2.5 text-sm min-h-[44px]" />
        <button className="bg-emerald text-white rounded-full px-5 py-2.5 text-sm font-semibold min-h-[44px]">Search</button>
      </form>
      <div className="bg-white rounded-2xl card-shadow overflow-x-auto">
        <table className="w-full text-sm min-w-[520px]">
          <thead><tr className="text-left text-muted border-b border-black/5"><th className="p-4">Name</th><th className="p-4">Mobile</th><th className="p-4">Bookings</th><th className="p-4">No-shows</th><th className="p-4">First seen</th></tr></thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="border-b border-black/5 last:border-0">
                <td className="p-4 font-medium">{c.name}</td><td className="p-4">{c.mobileDisplay}</td>
                <td className="p-4">{c._count.bookings}</td><td className="p-4">{c.noShowCount}</td>
                <td className="p-4">{c.firstSeenAt.toLocaleDateString("en-GB")}</td>
              </tr>
            ))}
            {customers.length === 0 && <tr><td colSpan={5} className="p-6 text-muted">No customers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Stub>
  );
}
