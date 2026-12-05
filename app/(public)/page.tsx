import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPkr } from "@/lib/format";
import { getPublicSettings } from "@/lib/settings";
import { Promises } from "@/components/SiteChrome";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const s = await getPublicSettings();
  const [featured, plans, therapists, faqs, hours] = await Promise.all([
    prisma.service.findMany({
      where: { active: true, featured: true },
      include: { durations: { where: { active: true }, orderBy: { minutes: "asc" } } },
      orderBy: { sortOrder: "asc" },
      take: 6,
    }),
    prisma.membershipPlan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.therapist.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" }, take: 4 }),
    prisma.faqItem.findMany({ where: { active: true, pageContext: { in: ["home", "general"] } }, orderBy: { sortOrder: "asc" } }),
    prisma.businessHours.findMany({ orderBy: { weekday: "asc" } }),
  ]);
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  return (
    <>
      <section className="bg-gradient-to-b from-blush/60 to-cream">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:py-24 text-center">
          <p className="section-label">{s.cityLabel} · Ladies Only</p>
          <h1 className="font-display text-5xl sm:text-6xl font-semibold mt-4 leading-tight">
            A Sanctuary of Calm,<br />Just for Her
          </h1>
          <p className="text-muted max-w-xl mx-auto mt-5 leading-relaxed">
            Female therapists only, private lockable rooms, sealed fresh linen — and every price
            published openly. This is the ladies-only spa the twin cities have been waiting for.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Link href="/booking" className="bg-emerald text-white rounded-full px-7 py-3 font-semibold min-h-[44px] inline-flex items-center">Book Your Session</Link>
            <Link href="/services" className="border border-emerald text-emerald rounded-full px-7 py-3 font-semibold min-h-[44px] inline-flex items-center">View Prices</Link>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mt-8 text-xs">
            {["100% Ladies Only", "Certified Female Therapists", "Sealed Fresh Linen", "Published Prices"].map((c) => (
              <span key={c} className="bg-white rounded-full px-4 py-2 card-shadow">{c}</span>
            ))}
          </div>
        </div>
      </section>

      <Promises />

      {featured.length > 0 && (
        <section className="bg-sand py-12">
          <div className="mx-auto max-w-[1200px] px-4">
            <p className="section-label text-center">Our Services</p>
            <h2 className="font-display text-3xl sm:text-4xl text-center mt-2 mb-8">Featured treatments</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((svc) => {
                const d = svc.durations[0];
                return (
                  <div key={svc.id} className="bg-white rounded-2xl card-shadow p-6 flex flex-col">
                    <h3 className="font-display text-2xl">{svc.name}</h3>
                    <p className="text-sm text-muted mt-2 flex-1">{svc.shortDescription}</p>
                    {d && (
                      <p className="mt-4">
                        <span className="text-gold font-semibold text-xl">{formatPkr(d.pricePkr)}</span>
                        <span className="text-muted text-sm"> · {d.minutes} min</span>
                      </p>
                    )}
                    <Link href={`/booking?service=${svc.slug}`} className="mt-4 bg-emerald text-white rounded-full px-5 py-2.5 text-sm font-semibold text-center min-h-[44px] inline-flex items-center justify-center">Book</Link>
                  </div>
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
                <div key={p.id} className={`rounded-2xl p-6 ${p.highlighted ? "bg-white text-ink" : "bg-white/10"}`}>
                  <h3 className="font-display text-2xl">{p.name}</h3>
                  <p className={`text-sm mt-1 ${p.highlighted ? "text-muted" : "text-white/75"}`}>{p.credits} sessions · {p.validityMonths} months{p.freeFacials ? ` · +${p.freeFacials} free facial${p.freeFacials > 1 ? "s" : ""}` : ""}</p>
                  <p className="text-gold font-semibold text-2xl mt-4">{formatPkr(p.pricePkr)}</p>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/memberships" className="bg-gold text-ink rounded-full px-7 py-3 font-semibold min-h-[44px] inline-flex items-center">Explore Memberships</Link>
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
            ["3", "Arrive and relax", "Arrive 10 minutes early. Your full treatment time is protected — always."]].map(([n, t, d]) => (
            <div key={n} className="bg-white rounded-2xl card-shadow p-6">
              <p className="font-display text-4xl text-gold">{n}</p>
              <h3 className="font-display text-xl mt-2">{t}</h3>
              <p className="text-sm text-muted mt-2">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {therapists.length > 0 && (
        <section className="bg-sand py-12">
          <div className="mx-auto max-w-[1200px] px-4">
            <p className="section-label text-center">Our Team</p>
            <h2 className="font-display text-3xl sm:text-4xl text-center mt-2 mb-8">Meet your therapists</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {therapists.map((t) => (
                <div key={t.id} className="bg-white rounded-2xl card-shadow p-6 text-center">
                  <div className="w-20 h-20 mx-auto rounded-full bg-blush flex items-center justify-center font-display text-3xl text-emerald">{t.name.charAt(0)}</div>
                  <h3 className="font-display text-xl mt-3">{t.name}</h3>
                  <p className="text-sm text-muted mt-1">{JSON.parse(t.specialties || "[]").join(" · ")}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="mx-auto max-w-[800px] px-4 py-12">
          <p className="section-label text-center">Questions</p>
          <h2 className="font-display text-3xl sm:text-4xl text-center mt-2 mb-8">Frequently asked</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.id} className="bg-white rounded-2xl card-shadow p-5">
                <summary className="cursor-pointer font-medium min-h-[44px] flex items-center">{f.question}</summary>
                <p className="text-sm text-muted mt-2 leading-relaxed">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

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
        <Link href="/booking" className="inline-flex items-center bg-emerald text-white rounded-full px-8 py-3 font-semibold mt-6 min-h-[44px]">Book Now</Link>
      </section>
    </>
  );
}
