import type { Metadata } from "next";

// Central SEO configuration for Haya Ladies Spa.
// Verified facts only: ladies-only spa serving Islamabad/Rawalpindi, female
// staff only, private lockable rooms, sealed fresh linen, published prices,
// WhatsApp booking confirmation, pay at the spa, free cancellation up to
// 3 hours before, open 10:00–20:00, Friday closed. The street address and
// phone/WhatsApp number are NOT confirmed yet — never add them here until
// the owner provides them; structured data below omits them on purpose.

export const SITE_URL = "https://hayaspa.in";
export const SITE_NAME = "Haya Ladies Spa";

export const DEFAULT_TITLE = "Ladies Spa in Islamabad | Haya Ladies-Only Spa";
export const DEFAULT_DESCRIPTION =
  "Haya is a ladies-only spa in Islamabad & Rawalpindi — female therapists, private lockable rooms, sealed fresh linen and published prices. Book online.";

type PageSeo = {
  /** Full title, kept under 60 characters. */
  title: string;
  /** Meta description, kept under 155 characters. */
  description: string;
  /** Canonical path, e.g. "/services". */
  path: string;
  keywords?: string[];
  /** Set false for utility pages (booking, booking status, admin). */
  index?: boolean;
  ogType?: "website" | "article";
};

/** Unique per-page metadata with canonical + Open Graph + Twitter cards. */
export function pageMetadata({ title, description, path, keywords, index = true, ogType = "website" }: PageSeo): Metadata {
  const url = `${SITE_URL}${path === "/" ? "" : path}`;
  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: url },
    robots: index ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: ogType,
      locale: "en_PK",
      url,
      siteName: SITE_NAME,
      title,
      description,
      images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "Haya Ladies Spa relaxation lounge in Islamabad" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/og.jpg"],
    },
  };
}

// ---------------------------------------------------------------------------
// Structured data (JSON-LD). Verified facts only — no address, phone,
// ratings, reviews or prices are invented here.
// ---------------------------------------------------------------------------

const OPENING_HOURS = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Saturday"],
    opens: "10:00",
    closes: "20:00",
  },
  // Friday closed.
];

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/images/og.jpg`,
    description:
      "Haya is a 100% ladies-only spa serving Islamabad and Rawalpindi, with female therapists only, private lockable treatment rooms and fully published prices.",
    areaServed: [
      { "@type": "City", name: "Islamabad" },
      { "@type": "City", name: "Rawalpindi" },
    ],
  };
}

export function localBusinessJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "HealthAndBeautyBusiness",
    "@id": `${SITE_URL}/#business`,
    name: SITE_NAME,
    url: SITE_URL,
    image: `${SITE_URL}/images/og.jpg`,
    description:
      "Ladies-only spa in Islamabad and Rawalpindi offering massage for women, Moroccan hammam, facials and home spa services for ladies — female staff only, private lockable rooms, sealed fresh linen, published prices.",
    // Street address and telephone are intentionally omitted until confirmed.
    areaServed: [
      { "@type": "City", name: "Islamabad" },
      { "@type": "City", name: "Rawalpindi" },
    ],
    openingHoursSpecification: OPENING_HOURS,
    currenciesAccepted: "PKR",
    paymentAccepted: "Cash, Card",
    knowsAbout: [
      "Ladies only spa",
      "Massage for women",
      "Moroccan hammam",
      "Facials",
      "Home spa service for ladies",
    ],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "en-PK",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export type Faq = { question: string; answer: string };

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

/** Service schema for the services page, built from real DB services/prices. */
export function servicesJsonLd(
  services: { name: string; shortDescription: string; slug: string; durations: { pricePkr: number }[] }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Spa services and prices at Haya Ladies Spa, Islamabad",
    itemListElement: services.map((svc, i) => {
      const prices = svc.durations.map((d) => d.pricePkr).filter((p) => p > 0);
      return {
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Service",
          name: svc.name,
          description: svc.shortDescription,
          serviceType: "Ladies spa treatment",
          provider: { "@id": `${SITE_URL}/#business` },
          areaServed: [
            { "@type": "City", name: "Islamabad" },
            { "@type": "City", name: "Rawalpindi" },
          ],
          url: `${SITE_URL}/booking?service=${svc.slug}`,
          ...(prices.length
            ? {
                offers: {
                  "@type": "Offer",
                  priceCurrency: "PKR",
                  price: Math.min(...prices),
                  availability: "https://schema.org/InStock",
                },
              }
            : {}),
        },
      };
    }),
  };
}

/**
 * Extra FAQs rendered on the home page alongside the DB-managed ones.
 * Answers use verified facts only; home-service areas/pricing are not
 * confirmed yet, so the copy says so instead of inventing details.
 */
export const HOME_EXTRA_FAQS: Faq[] = [
  {
    question: "Do you offer home spa services for ladies in Islamabad and Rawalpindi?",
    answer:
      "Yes — home services for ladies are part of Haya, so a female therapist can visit you at home in Islamabad or Rawalpindi. Home-service areas and any home-visit pricing will be confirmed when you book, so please ask us on WhatsApp or through the booking page and we will confirm what is available for your area.",
  },
  {
    question: "Where is Haya Ladies Spa located?",
    answer:
      "Haya serves women in Islamabad and Rawalpindi. Our exact address will be announced soon; bookings are open online, and every confirmed booking is reconfirmed personally on WhatsApp.",
  },
  {
    question: "What are your opening hours?",
    answer:
      "We are open from 10:00 AM to 8:00 PM, Saturday to Thursday. Haya is closed on Fridays.",
  },
];
