import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { Promises } from "@/components/SiteChrome";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Our Promise | Ladies-Only Spa Islamabad — Haya",
  description:
    "Haya is a ladies-only spa for Islamabad & Rawalpindi: female staff only, private lockable rooms, sealed fresh linen and published prices. Our promise.",
  path: "/about",
  keywords: ["ladies only spa Rawalpindi", "ladies spa Islamabad", "women only spa Pakistan"],
});

export default async function AboutPage() {
  const [therapists, hygiene] = await Promise.all([
    prisma.therapist.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }).catch(() => []),
    prisma.contentBlock.findUnique({ where: { key: "hygiene" } }).catch(() => null),
  ]);
  return (
    <div className="py-12">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Our Promise", path: "/about" }])} />
      <div className="mx-auto max-w-[800px] px-4 text-center">
        <p className="section-label">Our Promise</p>
        <h1 className="font-display text-4xl sm:text-5xl mt-2">Built around her privacy</h1>
        <p className="text-muted mt-4 leading-relaxed">
          Haya means modesty — and it shapes everything we do. We started Haya because the twin cities
          had salons with massage as a side menu, mixed centres, and hotel spas — but no true,
          standalone ladies-only spa. Haya is that place: women only, in every role, in every room.
        </p>
        <p className="text-muted mt-4 leading-relaxed">
          Whether you visit us or choose a{" "}
          <Link href="/guides/home-spa-service-for-ladies" className="text-emerald font-medium hover:underline">
            home spa service for ladies
          </Link>
          , the promise is the same: female therapists only, complete privacy, sealed fresh
          linen, your full booked treatment time, and{" "}
          <Link href="/services" className="text-emerald font-medium hover:underline">
            published prices with no surprises
          </Link>
          .
        </p>
      </div>
      <div className="mx-auto max-w-[1200px] px-4">
      <div className="relative h-64 sm:h-80 rounded-3xl overflow-hidden card-shadow mt-10">
        <Image src="/images/treatment-room.jpg" alt="Private lockable treatment room at Haya Ladies Spa" fill priority sizes="(max-width: 1200px) 100vw, 1200px" className="object-cover" />
      </div>
      </div>
      <Promises />
      <div className="mx-auto max-w-[800px] px-4">
        <div className="bg-white rounded-2xl card-shadow card-hover p-7">
          <h2 className="font-display text-2xl mb-3">{hygiene?.title ?? "Hygiene & Safety"}</h2>
          <p className="text-muted leading-relaxed whitespace-pre-line">{hygiene?.body}</p>
          <ul className="mt-5 space-y-2 text-sm text-muted">
            <li>Private, lockable treatment rooms</li>
            <li>Female reception and management</li>
            <li>Disinfection routine between every guest</li>
            <li>Your details are never sold or shared</li>
          </ul>
        </div>
      </div>
      {therapists.length > 0 && (
        <div className="mx-auto max-w-[1200px] px-4 mt-14">
          <h2 className="font-display text-3xl text-center mb-8">Our team</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {therapists.map((t) => (
              <div key={t.id} className="bg-white rounded-2xl card-shadow p-6 text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-blush flex items-center justify-center font-display text-3xl text-emerald">{t.name.charAt(0)}</div>
                <h3 className="font-display text-xl mt-3">{t.name}</h3>
                <p className="text-sm text-gold mt-1">{JSON.parse(t.specialties || "[]").join(" · ")}</p>
                <p className="text-sm text-muted mt-2">{t.bio}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
