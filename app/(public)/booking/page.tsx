import BookingFlow from "@/components/booking/BookingFlow";

import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Book a Ladies Spa Session | Haya Islamabad",
  description:
    "Book a ladies-only spa session at Haya, Islamabad & Rawalpindi. Choose your treatment and time; we confirm personally on WhatsApp. Pay at the spa.",
  path: "/booking",
  keywords: ["book ladies spa Islamabad", "massage for women booking"],
  index: false,
});

export default async function BookingPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const sp = await searchParams;
  return <BookingFlow initialServiceSlug={sp.service} />;
}
