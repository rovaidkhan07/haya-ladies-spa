import Link from "next/link";
import { getPublicSettings, waLink } from "@/lib/settings";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services & Prices" },
  { href: "/memberships", label: "Memberships" },
  { href: "/about", label: "Our Promise" },
  { href: "/booking-status", label: "Booking Status" },
  { href: "/contact", label: "Contact" },
];

export async function SiteHeader() {
  const s = await getPublicSettings();
  return (
    <>
      <div className="bg-emerald text-white text-xs sm:text-sm">
        <div className="mx-auto max-w-[1200px] px-4 py-2 flex items-center justify-between gap-4">
          <span className="tracking-wide">100% Ladies Only · Female Staff Only</span>
          <span className="hidden sm:flex gap-4">
            {s.phone && <a href={`tel:${s.phone}`}>{s.phone}</a>}
            {s.whatsapp && <span>WhatsApp: {s.whatsapp}</span>}
          </span>
        </div>
      </div>
      <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-black/5">
        <div className="mx-auto max-w-[1200px] px-4 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-semibold text-emerald">Haya</span>
            <span className="hidden sm:inline text-xs tracking-[0.2em] uppercase text-gold">Ladies Spa</span>
          </Link>
          <nav className="hidden lg:flex items-center gap-6 text-sm">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="hover:text-emerald">{n.label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/booking" className="bg-emerald text-white rounded-full px-5 py-2.5 text-sm font-semibold min-h-[44px] inline-flex items-center">
              Book Now
            </Link>
            <details className="lg:hidden relative">
              <summary className="list-none cursor-pointer min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-2xl" aria-label="Menu">≡</summary>
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl card-shadow p-4 flex flex-col gap-3 text-sm z-50">
                {NAV.map((n) => (
                  <Link key={n.href} href={n.href}>{n.label}</Link>
                ))}
              </div>
            </details>
          </div>
        </div>
      </header>
    </>
  );
}

export async function SiteFooter() {
  const s = await getPublicSettings();
  const wa = waLink(s.whatsapp, "Assalam-o-Alaikum, I would like to ask about Haya Ladies Spa.");
  return (
    <>
      <footer className="bg-emerald text-white mt-0">
        <div className="mx-auto max-w-[1200px] px-4 py-14 grid gap-10 md:grid-cols-4">
          <div>
            <p className="font-display text-3xl font-semibold">Haya</p>
            <p className="text-white/80 text-sm mt-2">A sanctuary of calm, just for her. {s.cityLabel}.</p>
          </div>
          <div>
            <p className="section-label mb-3">Explore</p>
            <ul className="space-y-2 text-sm text-white/85">
              {NAV.map((n) => (
                <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="section-label mb-3">Contact</p>
            <ul className="space-y-2 text-sm text-white/85">
              {s.address ? <li>{s.address}</li> : <li>Address coming soon</li>}
              {s.phone && <li>{s.phone}</li>}
              {s.whatsapp && <li>WhatsApp: {s.whatsapp}</li>}
              {s.instagramUrl && (
                <li><a href={s.instagramUrl} target="_blank" rel="noreferrer">Instagram</a></li>
              )}
              {s.facebookUrl && (
                <li><a href={s.facebookUrl} target="_blank" rel="noreferrer">Facebook</a></li>
              )}
            </ul>
          </div>
          <div>
            <p className="section-label mb-3">Our Promise</p>
            <p className="text-sm text-white/85">
              Haya is a women-only wellness spa. All therapists are female. Full treatment time,
              sealed fresh linen, and published prices — no surprises.
            </p>
          </div>
        </div>
        <div className="border-t border-white/15 py-4 text-center text-xs text-white/70">
          © {new Date().getFullYear()} {s.name}. All rights reserved.
        </div>
      </footer>
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-lg text-2xl"
        >
          ✆
        </a>
      )}
    </>
  );
}

export function Promises() {
  const items = [
    ["100% Ladies Only", "Therapists, reception and management are all women. Lockable private treatment rooms. No exceptions."],
    ["Full-Time Guarantee", "A 60-minute session means a full 60 minutes of treatment. The clock starts when the treatment starts."],
    ["Sealed Fresh Linen", "Fresh sealed towel and linen opened in front of you, for every guest, every session."],
    ["Published Prices, No Surprises", "The full price list is public. The price on this website is the price at the spa — no hidden charges, no forced upselling."],
  ];
  return (
    <section className="mx-auto max-w-[1200px] px-4 py-12">
      <p className="section-label text-center">Our Promise</p>
      <h2 className="font-display text-3xl sm:text-4xl text-center mt-2 mb-8">Why women trust Haya</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([t, d]) => (
          <div key={t} className="bg-white rounded-2xl card-shadow p-6">
            <div className="w-10 h-1 bg-gold rounded mb-4" />
            <h3 className="font-display text-xl mb-2">{t}</h3>
            <p className="text-sm text-muted leading-relaxed">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
