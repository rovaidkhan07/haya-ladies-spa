import Link from "next/link";
import { getPublicSettings, waLink } from "@/lib/settings";
import { prisma } from "@/lib/db";
import HeaderClient from "@/components/HeaderClient";
import { NAV } from "@/lib/nav";
import Reveal from "@/components/Reveal";

export async function SiteHeader() {
  const s = await getPublicSettings();
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:bg-emerald focus:text-white focus:px-4 focus:py-2 focus:rounded-br-xl"
      >
        Skip to content
      </a>
      <div className="bg-emerald text-white text-xs sm:text-sm">
        <div className="mx-auto max-w-[1200px] px-4 py-2 flex items-center justify-between gap-4">
          <span className="tracking-wide">100% Ladies Only · Female Staff Only</span>
          <span className="hidden sm:flex gap-4">
            {s.phone && (
              <a href={`tel:${s.phone}`} className="hover:underline">
                {s.phone}
              </a>
            )}
            {s.whatsapp && <span>WhatsApp: {s.whatsapp}</span>}
          </span>
        </div>
      </div>
      <HeaderClient />
    </>
  );
}

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export async function SiteFooter() {
  const s = await getPublicSettings();
  // TODO: set the real WhatsApp number in admin settings / lib/site-config.ts —
  // the floating button and mobile bar appear automatically once it is set.
  const wa = waLink(s.whatsapp, "Assalam-o-Alaikum, I would like to ask about Haya Ladies Spa.");
  const hours = await prisma.businessHours.findMany({ orderBy: { weekday: "asc" } }).catch(() => []);

  return (
    <>
      <footer className="bg-emerald text-white mt-0 pb-20 lg:pb-0">
        <div className="mx-auto max-w-[1200px] px-4 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-3xl font-semibold">
              Haya{" "}
              <span className="text-xs tracking-[0.2em] uppercase text-gold font-sans font-semibold align-middle">
                Ladies Spa
              </span>
            </p>
            <p className="text-white/85 text-sm mt-3 leading-relaxed">
              A sanctuary of calm, just for her. {s.cityLabel}.
            </p>
            <p className="text-white/85 text-sm mt-3 leading-relaxed">
              Haya is a women-only wellness spa. All therapists are female. Full treatment time,
              sealed fresh linen, and published prices — no surprises.
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="section-label mb-3">Explore</p>
            <ul className="space-y-1 text-sm text-white/90">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="inline-flex items-center min-h-[36px] hover:text-gold transition-colors">
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/booking" className="inline-flex items-center min-h-[36px] hover:text-gold transition-colors">
                  Book a Session
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="section-label mb-3">Contact</p>
            <ul className="space-y-2 text-sm text-white/90">
              {s.address ? <li>{s.address}</li> : <li>Address coming soon — {s.cityLabel}</li>}
              {s.phone && (
                <li>
                  <a href={`tel:${s.phone}`} className="hover:text-gold transition-colors">
                    {s.phone}
                  </a>
                </li>
              )}
              {s.whatsapp && <li>WhatsApp: {s.whatsapp}</li>}
              {s.instagramUrl && (
                <li>
                  <a href={s.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-gold transition-colors">
                    Instagram
                  </a>
                </li>
              )}
              {s.facebookUrl && (
                <li>
                  <a href={s.facebookUrl} target="_blank" rel="noreferrer" className="hover:text-gold transition-colors">
                    Facebook
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <p className="section-label mb-3">Opening Hours</p>
            {hours.length > 0 ? (
              <ul className="space-y-1 text-sm text-white/90">
                {hours.map((h) => (
                  <li key={h.weekday} className="flex justify-between gap-4">
                    <span>{DAY_NAMES[h.weekday]}</span>
                    <span>{h.closed ? "Closed" : `${h.openTime} – ${h.closeTime}`}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-white/85">Hours will be announced soon. Bookings are open online.</p>
            )}
          </div>
        </div>
        <div className="border-t border-white/15 py-4 text-center text-xs text-white/75">
          © {new Date().getFullYear()} {s.name}. All rights reserved.
        </div>
      </footer>

      {/* Mobile sticky booking bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-cream/95 backdrop-blur border-t border-black/10 px-4 py-3 flex gap-3">
        <Link href="/booking" className="btn-primary flex-1 px-5 py-3 text-sm">
          Book Your Session
        </Link>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[#1faa55] text-white font-semibold text-sm transition-transform hover:-translate-y-0.5"
          >
            WhatsApp
          </a>
        )}
      </div>

      {/* Desktop WhatsApp float (hidden on mobile — the bar covers it) */}
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with Haya Ladies Spa on WhatsApp"
          className="hidden lg:flex fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#25D366] text-white items-center justify-center shadow-lg transition-transform hover:scale-110"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.48-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.1 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.89.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35ZM12.04 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 1 1 8.38 4.63Zm0-21.79C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9C23.93 5.34 18.6 0 12.04 0Z" />
          </svg>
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
    <section className="mx-auto max-w-[1200px] px-4 py-14">
      <p className="section-label text-center">Our Promise</p>
      <h2 className="font-display text-3xl sm:text-4xl text-center mt-2 mb-8">Why women trust Haya</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([t, d], i) => (
          <Reveal key={t} delay={i * 90}>
            <div className="bg-white rounded-2xl card-shadow card-hover p-6 h-full">
              <div className="w-10 h-1 bg-gold rounded mb-4" />
              <h3 className="font-display text-xl mb-2">{t}</h3>
              <p className="text-sm text-muted leading-relaxed">{d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
