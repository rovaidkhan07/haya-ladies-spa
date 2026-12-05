import { prisma } from "@/lib/db";
import { formatPkr } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const categories = await prisma.serviceCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: { services: { orderBy: { sortOrder: "asc" }, include: { durations: { orderBy: { minutes: "asc" } } } } },
  });
  return (
    <div>
      <h1 className="font-display text-3xl mb-2">Services</h1>
      <p className="text-sm text-muted mb-6">Read-only list in Phase 1 — full create/edit screens arrive in Phase 2. Prices shown here are exactly what the public site displays.</p>
      {categories.map((c) => (
        <section key={c.id} className="mb-8">
          <h2 className="font-display text-2xl mb-3">{c.name} {!c.active && <span className="text-sm text-muted">(inactive)</span>}</h2>
          <div className="bg-white rounded-2xl card-shadow overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="text-left text-muted border-b border-black/5">
                  <th className="p-4">Service</th><th className="p-4">Durations & prices</th><th className="p-4">Featured</th><th className="p-4">Active</th>
                </tr>
              </thead>
              <tbody>
                {c.services.map((s) => (
                  <tr key={s.id} className="border-b border-black/5 last:border-0">
                    <td className="p-4 font-medium">{s.name}<span className="block text-xs text-muted">/{s.slug}</span></td>
                    <td className="p-4">{s.durations.map((d) => `${d.minutes} min — ${formatPkr(d.pricePkr)}`).join(" · ")}</td>
                    <td className="p-4">{s.featured ? "Yes" : "—"}</td>
                    <td className="p-4">{s.active ? "Active" : "Inactive"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
