import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { GUIDES } from "@/lib/guides";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Spa Guides for Women | Haya Ladies Spa Islamabad",
  description:
    "Helpful spa guides for women in Islamabad & Rawalpindi: choosing a massage, preparing for your first ladies spa visit, and home spa services.",
  path: "/guides",
  keywords: ["ladies spa guides", "massage for women Islamabad", "home spa service for ladies"],
});

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }])} />
      <p className="section-label text-center">Guides</p>
      <h1 className="font-display text-4xl sm:text-5xl text-center mt-2">Spa guides for women</h1>
      <p className="text-center text-muted mt-3 max-w-xl mx-auto">
        Honest, helpful reading from Haya Ladies Spa — a ladies-only spa in Islamabad and
        Rawalpindi. Choose a treatment with confidence, prepare for your first visit, or learn
        how our home spa service for ladies works.
      </p>
      <div className="grid gap-5 md:grid-cols-3 mt-10">
        {GUIDES.map((g) => (
          <article key={g.slug} className="bg-white rounded-2xl card-shadow card-hover p-6 flex flex-col">
            <h2 className="font-display text-2xl leading-snug">
              <Link href={`/guides/${g.slug}`} className="hover:text-emerald transition-colors">
                {g.title}
              </Link>
            </h2>
            <p className="text-sm text-muted mt-3 flex-1">{g.metaDescription}</p>
            <Link href={`/guides/${g.slug}`} className="btn-outline mt-5 px-5 py-2.5 text-sm self-start">
              Read guide
            </Link>
          </article>
        ))}
      </div>
      <div className="text-center mt-12">
        <p className="text-muted">Ready for your hour of calm?</p>
        <div className="flex flex-wrap justify-center gap-3 mt-4">
          <Link href="/services" className="btn-outline px-7 py-3">View Services &amp; Prices</Link>
          <Link href="/booking" className="btn-primary px-7 py-3">Book Your Session</Link>
        </div>
      </div>
    </div>
  );
}
