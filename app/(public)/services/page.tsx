import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPkr } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Services & Prices | Haya Ladies Spa" };

export default async function ServicesPage() {
  const categories = await prisma.serviceCategory.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: {
      services: {
        where: { active: true },
        orderBy: { sortOrder: "asc" },
        include: { durations: { where: { active: true }, orderBy: { minutes: "asc" } } },
      },
    },
  });
  const visible = categories.filter((c) => c.services.length > 0);
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12">
      <p className="section-label text-center">Services & Prices</p>
      <h1 className="font-display text-4xl sm:text-5xl text-center mt-2">Every price, published</h1>
      <p className="text-center text-muted mt-3 max-w-lg mx-auto">
        All prices published. No hidden charges — ever. The price you see here is the price at the spa.
      </p>
      <div className="flex flex-wrap justify-center gap-2 mt-8">
        {visible.map((c) => (
          <a key={c.id} href={`#${c.slug}`} className="bg-white rounded-full px-4 py-2 text-sm card-shadow min-h-[44px] inline-flex items-center">{c.name}</a>
        ))}
      </div>
      {visible.map((c) => (
        <section key={c.id} id={c.slug} className="mt-14">
          <h2 className="font-display text-3xl mb-6">{c.name}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.services.map((svc) => (
              <div key={svc.id} className="bg-white rounded-2xl card-shadow p-6 flex flex-col">
                <h3 className="font-display text-2xl">{svc.name}</h3>
                <p className="text-sm text-muted mt-2 flex-1">{svc.shortDescription}</p>
                <ul className="mt-4 space-y-2">
                  {svc.durations.map((d) => (
                    <li key={d.id} className="flex items-baseline justify-between text-sm">
                      <span>{d.minutes} min</span>
                      <span>
                        {d.wasPricePkr && <span className="line-through text-muted mr-2">{formatPkr(d.wasPricePkr)}</span>}
                        <span className="text-gold font-semibold">{formatPkr(d.pricePkr)}</span>
                        {d.wasPricePkr && (
                          <span className="ml-2 bg-blush text-rose text-xs font-semibold rounded-full px-2 py-0.5">
                            SAVE {Math.round((1 - d.pricePkr / d.wasPricePkr) * 100)}%
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link href={`/booking?service=${svc.slug}`} className="mt-5 bg-emerald text-white rounded-full px-5 py-2.5 text-sm font-semibold text-center min-h-[44px] inline-flex items-center justify-center">Book this treatment</Link>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
