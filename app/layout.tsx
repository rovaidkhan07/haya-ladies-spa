import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});
const body = Plus_Jakarta_Sans({ variable: "--font-body", subsets: ["latin"] });

// TODO: update metadataBase to the final domain once confirmed
// (free hayaspa.pages.dev for now; paid domain later).
const SITE_URL = "https://hayaspa.pages.dev";
const TITLE = "Ladies Only Spa in Islamabad | Haya — Massage & Wellness for Women";
const DESCRIPTION =
  "Haya is a 100% ladies-only spa in Islamabad/Rawalpindi: female therapists, private lockable rooms, sealed fresh linen and fully published prices.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | Haya Ladies Spa",
  },
  description: DESCRIPTION,
  keywords: [
    "ladies only spa Islamabad",
    "women spa Rawalpindi",
    "female massage therapist Islamabad",
    "Moroccan hammam Islamabad",
    "ladies spa prices",
  ],
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: SITE_URL,
    siteName: "Haya Ladies Spa",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "Haya Ladies Spa relaxation lounge" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/images/og.jpg"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
