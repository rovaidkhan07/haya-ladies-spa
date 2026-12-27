import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { GALLERY, IMAGES, serviceImage, teamImage } from "@/lib/images";
import { prisma } from "@/lib/db";
import { formatPkr } from "@/lib/format";
import { getPublicSettings } from "@/lib/settings";
import { Promises } from "@/components/SiteChrome";
import JsonLd from "@/components/JsonLd";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, HOME_EXTRA_FAQS, faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  path: "/",
  keywords: ["ladies spa Islamabad", "ladies only spa Rawalpindi", "massage for women Islamabad", "home spa service for ladies"],
});

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const s = await getPublicSettings();
  const [featured, plans, therapists, faqs, hours] = await Promise.all([
    prisma.service.findMany({
      where: { active: true, featured: true },
      include: { durations: { where: { active: true }, orderBy: { minutes: "asc" } } },
      orderBy: { sortOrder: "asc" },
      take: 6,
    }).catch(() => []),
    prisma.membershipPlan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }).catch(() => []),
    prisma.therapist.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" }, take: 4 }).catch(() => []),
    prisma.faqItem.findMany({ where: { active: true, pageContext: { in: ["home", "general"] } }, orderBy: { sortOrder: "asc" } }).catch(() => []),
    prisma.businessHours.findMany({ orderBy: { weekday: "asc" } }).catch(() => []),
  ]);
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  return (
    <>
      <section className="relative overflow-hidden">
        <Image
          src={IMAGES.hero.src}
          alt={IMAGES.hero.alt}
          fill
          priority
          sizes="100vw"
          className="hero-img object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-cream/85 via-cream/70 to-cream/90" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1200px] px-4 py-20 sm:py-32 text-center">
          <p className="section-label">{s.cityLabel} · Ladies Only</p>
          <h1 className="font-display text-5xl sm:text-7xl font-semibold mt-4 leading-tight">
            A Sanctuary of Calm,<br />Just for Her
          </h1>
          <p className="text-ink/80 max-w-xl mx-auto mt-5 leading-relaxed">
            Haya is a ladies-only spa in Islamabad and Rawalpindi: female therapists only,
            private lockable rooms, sealed fresh linen — and every price published openly.
            Massage for women, Moroccan hammam, facials and home spa services for ladies,
            all in one calm, women-only space.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Link href="/booking" className="btn-primary px-7 py-3">Book Your Session</Link>
            <Link href="/services" className="btn-outline px-7 py-3">View Prices</Link>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mt-8 text-xs font-medium">
            {["100% Ladies Only", "Certified Female Therapists", "Sealed Fresh Linen", "Published Prices"].map((c) => (
              <span key={c} className="bg-white/90 backdrop-blur rounded-full px-4 py-2 card-shadow">{c}</span>
            ))}
          </div>
        </div>
      </section>

      <Promises />

      <section className="mx-auto max-w-[1200px] px-4 pb-14">
        <div className="bg-white rounded-3xl card-shadow p-8 sm:p-10 grid gap-6 md:grid-cols-[1fr_auto] items-center">
          <div>
            <p className="section-label">Home Services</p>
            <h2 className="font-display text-3xl sm:text-4xl mt-2">Home spa service for ladies, at your door</h2>
            <p className="text-muted mt-3 leading-relaxed max-w-2xl">
              Prefer to relax at home? Haya also offers home spa services for ladies in
              Islamabad and Rawalpindi, with a female therapist visiting you. Tell us your
              area when you book and we will confirm home-service availability personally
              on WhatsApp.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link href="/guides/home-spa-service-for-ladies" className="btn-outline px-7 py-3 text-center">How Home Visits Work</Link>
            <Link href="/booking" className="btn-primary px-7 py-3 text-center">Book a Home Session</Link>
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="bg-sand py-12">
          <div className="mx-auto max-w-[1200px] px-4">
            <p className="section-label text-center">Our Services</p>
            <h2 className="font-display text-3xl sm:text-4xl text-center mt-2 mb-8">Featured treatments</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((svc, i) => {
                const d = svc.durations[0];
                const img = svc.imageUrl ? { src: svc.imageUrl, alt: `${svc.name} at Haya Ladies Spa, Islamabad` } : serviceImage(svc.slug, svc.name);
                return (
                  <Reveal key={svc.id} delay={(i % 3) * 90}>
                  <div className="bg-white rounded-2xl card-shadow card-hover overflow-hidden flex flex-col h-full">
                    <div className="relative h-48 overflow-hidden">
                      <Image src={img.src} alt={img.alt} fill loading="lazy" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-display text-2xl">{svc.name}</h3>
                    <p className="text-sm text-muted mt-2 flex-1">{svc.shortDescription}</p>
                    <p className="text-xs font-semibold text-emerald mt-3">
                      {svc.atSpa ? "At Spa" : ""}{svc.atSpa && svc.atHome ? " · " : ""}{svc.atHome ? "At Home · 60 min · Rs 6,000" : ""}
                    </p>
                    {d && (
                      <p className="mt-4">
                        <span className="text-gold-dark font-semibold text-xl">{formatPkr(d.pricePkr)}</span>
                        <span className="text-muted text-sm"> · {d.minutes} min</span>
                      </p>
                    )}
                    <Link href={`/booking?service=${svc.slug}`} className="btn-primary mt-4 px-5 py-2.5 text-sm">Book</Link>
                    </div>
                  </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {plans.length > 0 && (
        <section className="bg-emerald text-white py-14">
          <div className="mx-auto max-w-[1200px] px-4">
            <p className="section-label text-center">Memberships</p>
            <h2 className="font-display text-3xl sm:text-4xl text-center mt-2 mb-8">Calm, all year round</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {plans.map((p) => (
                <div key={p.id} className={`rounded-2xl p-6 card-hover ${p.highlighted ? "bg-white text-ink" : "bg-white/10"}`}>
                  <h3 className="font-display text-2xl">{p.name}</h3>
                  <p className={`text-sm mt-1 ${p.highlighted ? "text-muted" : "text-white/75"}`}>{p.credits} sessions · {p.validityMonths} months{p.freeFacials ? ` · +${p.freeFacials} free facial${p.freeFacials > 1 ? "s" : ""}` : ""}</p>
                  <p className="text-gold-dark font-semibold text-2xl mt-4">{formatPkr(p.pricePkr)}</p>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/memberships" className="btn-gold px-7 py-3">Explore Memberships</Link>
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1200px] px-4 py-12">
        <p className="section-label text-center">How Booking Works</p>
        <h2 className="font-display text-3xl sm:text-4xl text-center mt-2 mb-8">Three simple steps</h2>
        <div className="grid gap-5 md:grid-cols-3 text-center">
          {[["1", "Choose your treatment", "Pick a service, therapist and a time that suits you — real availability, shown live."],
            ["2", "Confirm on WhatsApp", "We confirm your booking personally on WhatsApp. No payment is taken online."],
            ["3", "Arrive and relax", "Arrive 10 minutes early. Your full treatment time is protected — always."]].map(([n, t, d], i) => (
            <Reveal key={n} delay={i * 90}>
            <div className="bg-white rounded-2xl card-shadow card-hover p-6 h-full">
              <p className="font-display text-4xl text-gold-dark">{n}</p>
              <h3 className="font-display text-xl mt-2">{t}</h3>
              <p className="text-sm text-muted mt-2">{d}</p>
            </div>
            </Reveal>
          ))}
        </div>
      </section>

      {therapists.length > 0 && (
        <section className="bg-sand py-12">
          <div className="mx-auto max-w-[1200px] px-4">
            <p className="section-label text-center">Our Team</p>
            <h2 className="font-display text-3xl sm:text-4xl text-center mt-2 mb-8">Meet your therapists</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {therapists.map((t, i) => {
                const img = t.photoUrl ? { src: t.photoUrl, alt: `${t.name}, female therapist at Haya Ladies Spa` } : teamImage(i);
                return (
                <Reveal key={t.id} delay={(i % 4) * 80}>
                <div className="bg-white rounded-2xl card-shadow card-hover overflow-hidden text-center h-full pb-6">
                  <div className="relative h-32 overflow-hidden">
                    <Image src={img.src} alt={img.alt} fill loading="lazy" sizes="(max-width: 640px) 100vw, 25vw" className="object-cover" />
                  </div>
                  <div className="relative w-20 h-20 mx-auto -mt-10 rounded-full bg-blush ring-4 ring-white flex items-center justify-center font-display text-3xl text-emerald">{t.name.charAt(0)}</div>
                  <h3 className="font-display text-xl mt-3">{t.name}</h3>
                  <p className="text-sm text-muted mt-1 px-4">{JSON.parse(t.specialties || "[]").join(" · ")}</p>
                </div>
                </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1200px] px-4 py-14" aria-label="Inside Haya gallery">
        <p className="section-label text-center">Inside Haya</p>
        <h2 className="font-display text-3xl sm:text-4xl text-center mt-2 mb-8">A calm you can see</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GALLERY.map((g, i) => (
            <Reveal key={g.src} delay={(i % 3) * 90}>
              <figure className="relative h-64 rounded-2xl overflow-hidden card-shadow card-hover group">
                <Image src={g.src} alt={g.alt} fill loading="lazy" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent text-white text-sm font-medium px-4 pt-10 pb-3">
                  {g.caption}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      {(() => {
        const allFaqs = [
          ...faqs.map((f) => ({ question: f.question, answer: f.answer })),
          ...HOME_EXTRA_FAQS.filter((extra) => !faqs.some((f) => f.question === extra.question)),
        ];
        return (
          <section className="mx-auto max-w-[800px] px-4 py-12">
            <JsonLd data={faqJsonLd(allFaqs)} />
            <p className="section-label text-center">Questions</p>
            <h2 className="font-display text-3xl sm:text-4xl text-center mt-2 mb-8">Ladies spa questions, answered</h2>
            <div className="space-y-3">
              {allFaqs.map((f) => (
                <details key={f.question} className="bg-white rounded-2xl card-shadow card-hover p-5">
                  <summary className="cursor-pointer font-medium min-h-[44px] flex items-center">{f.question}</summary>
                  <p className="text-sm text-muted mt-2 leading-relaxed">{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        );
      })()}

      <section className="bg-sand py-12">
        <div className="mx-auto max-w-[1200px] px-4 grid gap-8 md:grid-cols-2">
          <div>
            <p className="section-label">Visit Us</p>
            <h2 className="font-display text-3xl mt-2 mb-4">Location & hours</h2>
            {s.address ? <p className="text-muted">{s.address}</p> : <p className="text-muted">Our address will be announced soon. Bookings are open online.</p>}
            {s.phone && <p className="mt-2">Phone: {s.phone}</p>}
            {s.whatsapp && <p className="mt-1">WhatsApp: {s.whatsapp}</p>}
          </div>
          <div className="bg-white rounded-2xl card-shadow p-6">
            <table className="w-full text-sm">
              <tbody>
                {hours.map((h) => (
                  <tr key={h.weekday} className="border-b border-black/5 last:border-0">
                    <td className="py-2">{dayNames[h.weekday]}</td>
                    <td className="py-2 text-right">{h.closed ? "Closed" : `${h.openTime} – ${h.closeTime}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-14 text-center">
        <h2 className="font-display text-3xl sm:text-4xl">Your hour of calm is waiting</h2>
        <p className="text-muted mt-3 max-w-xl mx-auto">
          New to spa visits? Read our{" "}
          <Link href="/guides/how-to-prepare-for-your-first-spa-visit" className="text-emerald font-medium hover:underline">
            guide for your first ladies spa visit
          </Link>{" "}
          or compare{" "}
          <Link href="/guides/swedish-vs-deep-tissue-massage" className="text-emerald font-medium hover:underline">
            Swedish vs deep tissue massage
          </Link>
          .
        </p>
        <Link href="/booking" className="btn-primary px-8 py-3 mt-6">Book Now</Link>
      </section>
    </>
  );
}
