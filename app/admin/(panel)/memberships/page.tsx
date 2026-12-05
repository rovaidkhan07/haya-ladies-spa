import { prisma } from "@/lib/db";
import { formatPkr } from "@/lib/format";
import Stub from "@/components/admin/Stub";

export const dynamic = "force-dynamic";

export default async function AdminMembershipsPage() {
  const plans = await prisma.membershipPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <Stub title="Memberships" phase="Phase 4 (selling, credit ledger, expiry views)">
      <div className="grid gap-4 sm:grid-cols-3">
        {plans.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl card-shadow p-5">
            <p className="font-display text-2xl">{p.name}</p>
            <p className="text-gold font-semibold mt-1">{formatPkr(p.pricePkr)}</p>
            <p className="text-sm text-muted mt-1">{p.credits} credits · {p.validityMonths} months · {p.freeFacials} free facials</p>
          </div>
        ))}
      </div>
    </Stub>
  );
}
