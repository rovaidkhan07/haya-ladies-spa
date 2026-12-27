import Image from "next/image";
import { prisma } from "@/lib/db";
import { formatPkr } from "@/lib/format";
import { getPublicSettings, waLink } from "@/lib/settings";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Spa Memberships for Women | Haya Ladies Spa",
  description:
    "Haya spa memberships for women in Islamabad & Rawalpindi: session credits for regular massage and relaxation, honest published prices, priority booking.",
  path: "/memberships",
  keywords: ["spa membership women Islamabad", "ladies spa membership Rawalpindi", "massage membership ladies"],
});

export default async function MembershipsPage() {
  const s = await getPublicSettings();
  const [plans, faqs] = await Promise.all([
    prisma.membershipPlan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }).catch(() => []),
    prisma.faqItem.findMany({ where: { active: true, pageContext: "memberships" }, orderBy: { sortOrder: "asc" } }).catch(() => []),
  ]);
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Memberships", path: "/memberships" }])} />
      <p className="section-label text-center">Memberships</p>
      <h1 className="font-display text-4xl sm:text-5xl text-center mt-2">Regular calm, honest value</h1>
      <p className="text-center text-muted mt-3 max-w-xl mx-auto">
        One credit covers one 60-minute massage session. Credits are deducted only when a session is
        completed, and returned automatically when you cancel at least 3 hours ahead. Unused credits
        expire at the end of your plan&apos;s validity — we will remind you before that happens.
      </p>
      <p className="text-center text-sm text-muted mt-3">
        Compare single-session{" "}
        <Link href="/services" className="text-emerald font-medium hover:underline">services and prices</Link>{" "}
        first, or read our{" "}
        <Link href="/guides" className="text-emerald font-medium hover:underline">spa guides for women</Link>.
      </p>

      <div className="relative h-64 sm:h-80 rounded-3xl overflow-hidden card-shadow mt-10">
        <Image src="/images/spa-detail.jpg" alt="Fresh towels, rose petals and essential oils at Haya Ladies Spa" fill priority sizes="(max-width: 1200px) 100vw, 1200px" className="object-cover" />
      </div>
      <div className="grid gap-5 md:grid-cols-3 mt-10">
        {plans.map((p) => {
          const per = Math.round(p.pricePkr / p.credits);
          const wa = waLink(s.whatsapp, `Assalam-o-Alaikum, I am interested in the ${p.name} membership at Haya Ladies Spa.`);
          return (
            <div key={p.id} className={`rounded-2xl card-shadow p-7 flex flex-col ${p.highlighted ? "bg-emerald text-white" : "bg-white"}`}>
              {p.highlighted && <span className="self-start bg-gold text-ink text-xs font-bold rounded-full px-3 py-1 mb-3">MOST LOVED</span>}
              <h2 className="font-display text-3xl">{p.name}</h2>
              <p className={`text-sm mt-2 ${p.highlighted ? "text-white/80" : "text-muted"}`}>{p.description}</p>
              <p className="text-gold font-semibold text-3xl mt-5">{formatPkr(p.pricePkr)}</p>
              <ul className={`text-sm mt-4 space-y-2 ${p.highlighted ? "text-white/85" : "text-muted"}`}>
                <li>{p.credits} session credits</li>
                <li>Valid for {p.validityMonths} months</li>
                <li>About {formatPkr(per)} per session</li>
                {p.freeFacials > 0 && <li>+ {p.freeFacials} free facial{p.freeFacials > 1 ? "s" : ""}</li>}
                {p.priorityBooking && <li>Priority booking — reserve up to 30 days ahead</li>}
              </ul>
              {wa ? (
                <a href={wa} target="_blank" rel="noreferrer" className={`mt-6 rounded-full px-5 py-3 text-sm font-semibold text-center min-h-[44px] inline-flex items-center justify-center ${p.highlighted ? "bg-gold text-ink" : "bg-emerald text-white"}`}>Join on WhatsApp</a>
              ) : (
                <span className={`mt-6 rounded-full px-5 py-3 text-sm text-center ${p.highlighted ? "bg-white/15" : "bg-sand"}`}>Membership sales open at launch — visit us or check back soon.</span>
              )}
            </div>
          );
        })}
      </div>
      {faqs.length > 0 && (
        <div className="max-w-[800px] mx-auto mt-14 space-y-3">
          <JsonLd data={faqJsonLd(faqs.map((f) => ({ question: f.question, answer: f.answer })))} />
          <h2 className="font-display text-3xl text-center mb-6">Membership questions</h2>
          {faqs.map((f) => (
            <details key={f.id} className="bg-white rounded-2xl card-shadow p-5">
              <summary className="cursor-pointer font-medium min-h-[44px] flex items-center">{f.question}</summary>
              <p className="text-sm text-muted mt-2 leading-relaxed">{f.answer}</p>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
