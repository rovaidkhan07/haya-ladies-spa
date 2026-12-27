import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { serviceImage } from "@/lib/images";
import { prisma } from "@/lib/db";
import { formatPkr } from "@/lib/format";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata, servicesJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Spa Services & Prices in Islamabad | Haya",
  description:
    "Massage for women, Moroccan hammam, facials and more at Haya ladies-only spa, Islamabad & Rawalpindi. Every price published — no hidden charges.",
  path: "/services",
  keywords: ["massage for women Islamabad", "ladies spa prices Islamabad", "Moroccan hammam Islamabad", "home spa service for ladies"],
});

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
  }).catch(() => []);
  const visible = categories.filter((c) => c.services.length > 0);
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12">
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services & Prices", path: "/services" }]),
          servicesJsonLd(visible.flatMap((c) => c.services)),
        ]}
      />
      <p className="section-label text-center">Services & Prices</p>
      <h1 className="font-display text-4xl sm:text-5xl text-center mt-2">Spa services &amp; prices for women</h1>
      <p className="text-center text-muted mt-3 max-w-2xl mx-auto leading-relaxed">
        Massage for women, Moroccan hammam rituals, facials, manicures and pedicures at Haya —
        a ladies-only spa in Islamabad and Rawalpindi, with home spa services for ladies too.
        All prices published. No hidden charges — ever. The price you see here is the price at the spa.
      </p>
      <p className="text-center text-sm text-muted mt-3">
        Not sure which massage to choose? Read{" "}
        <Link href="/guides/swedish-vs-deep-tissue-massage" className="text-emerald font-medium hover:underline">
          Swedish vs deep tissue massage
        </Link>{" "}
        or learn how{" "}
        <Link href="/guides/home-spa-service-for-ladies" className="text-emerald font-medium hover:underline">
          home spa visits
        </Link>{" "}
        work.
      </p>
      <div className="flex flex-wrap justify-center gap-2 mt-8">
        {visible.map((c) => (
          <a key={c.id} href={`#${c.slug}`} className="bg-white rounded-full px-4 py-2 text-sm card-shadow min-h-[44px] inline-flex items-center transition-all hover:bg-emerald hover:text-white hover:-translate-y-0.5">{c.name}</a>
        ))}
      </div>
      {visible.map((c) => (
        <section key={c.id} id={c.slug} className="mt-14">
          <h2 className="font-display text-3xl mb-6">{c.name}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.services.map((svc, i) => {
              const img = svc.imageUrl ? { src: svc.imageUrl, alt: `${svc.name} at Haya Ladies Spa, Islamabad` } : serviceImage(svc.slug, svc.name);
              return (
              <Reveal key={svc.id} delay={(i % 3) * 90}>
              <div className="bg-white rounded-2xl card-shadow card-hover overflow-hidden flex flex-col h-full">
                <div className="relative h-44 overflow-hidden">
                  <Image src={img.src} alt={img.alt} fill loading="lazy" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                </div>
                <div className="p-6 flex flex-col flex-1">
                <h3 className="font-display text-2xl">{svc.name}</h3>
                <p className="text-sm text-muted mt-2 flex-1">{svc.shortDescription}</p>
                <p className="text-xs font-semibold text-emerald mt-3">
                  {svc.atSpa ? "At Spa" : ""}{svc.atSpa && svc.atHome ? " · " : ""}{svc.atHome ? "At Home · 60 min · Rs 6,000" : ""}
                </p>
                <ul className="mt-4 space-y-2">
                  {svc.durations.map((d) => (
                    <li key={d.id} className="flex items-baseline justify-between text-sm">
                      <span>{d.minutes} min</span>
                      <span>
                        {d.wasPricePkr && <span className="line-through text-muted mr-2">{formatPkr(d.wasPricePkr)}</span>}
                        <span className="text-gold-dark font-semibold">{formatPkr(d.pricePkr)}</span>
                        {d.wasPricePkr && (
                          <span className="ml-2 bg-blush text-rose text-xs font-semibold rounded-full px-2 py-0.5">
                            SAVE {Math.round((1 - d.pricePkr / d.wasPricePkr) * 100)}%
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link href={`/booking?service=${svc.slug}`} className="btn-primary mt-5 px-5 py-2.5 text-sm">Book this treatment</Link>
                </div>
              </div>
              </Reveal>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
