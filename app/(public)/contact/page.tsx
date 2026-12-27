import Image from "next/image";
import { prisma } from "@/lib/db";
import { getPublicSettings, waLink } from "@/lib/settings";
import LeadForm from "@/components/LeadForm";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Contact Haya Ladies Spa Islamabad | Hours",
  description:
    "Contact Haya ladies-only spa serving Islamabad & Rawalpindi. Opening hours 10 AM–8 PM, Friday closed. Book online or ask about home spa services.",
  path: "/contact",
  keywords: ["ladies spa Islamabad contact", "ladies only spa Rawalpindi", "home spa service for ladies"],
});

export default async function ContactPage() {
  const s = await getPublicSettings();
  const hours = await prisma.businessHours.findMany({ orderBy: { weekday: "asc" } }).catch(() => []);
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const wa = waLink(s.whatsapp, "Assalam-o-Alaikum, I have a question about Haya Ladies Spa.");
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />
      <p className="section-label text-center">Contact</p>
      <h1 className="font-display text-4xl sm:text-5xl text-center mt-2">Contact Haya Ladies Spa</h1>
      <p className="text-center text-muted mt-3 max-w-xl mx-auto">
        Questions about a treatment, a{" "}
        <Link href="/guides/home-spa-service-for-ladies" className="text-emerald font-medium hover:underline">
          home spa visit
        </Link>{" "}
        or a membership? Send us a message — or{" "}
        <Link href="/booking" className="text-emerald font-medium hover:underline">book online</Link>{" "}
        and we will confirm personally on WhatsApp.
      </p>
      <div className="relative h-64 sm:h-80 rounded-3xl overflow-hidden card-shadow mt-10">
        <Image src="/images/hero-lounge.jpg" alt="The emerald and gold relaxation lounge at Haya Ladies Spa" fill priority sizes="(max-width: 1200px) 100vw, 1200px" className="object-cover" />
      </div>
      <div className="mb-10" />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-5">
          <div className="bg-white rounded-2xl card-shadow p-6">
            <h2 className="font-display text-2xl mb-3">Visit us</h2>
            {s.address ? <p className="text-muted">{s.address}</p> : <p className="text-muted">Our address will be announced soon.</p>}
            {s.phone && <p className="mt-2">Phone: {s.phone}</p>}
            {s.whatsapp && <p className="mt-1">WhatsApp: {s.whatsapp}</p>}
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" className="inline-flex items-center mt-4 bg-[#25D366] text-white rounded-full px-6 py-3 font-semibold min-h-[44px]">Chat on WhatsApp</a>
            )}
          </div>
          <div className="bg-white rounded-2xl card-shadow p-6">
            <h2 className="font-display text-2xl mb-3">Opening hours</h2>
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
        <div className="bg-white rounded-2xl card-shadow p-6">
          <h2 className="font-display text-2xl mb-3">Send a message</h2>
          <LeadForm type="contact" />
        </div>
      </div>
    </div>
  );
}
