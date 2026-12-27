import { pageMetadata } from "@/lib/seo";

// Utility page (personal booking lookup) — kept out of search results.
export const metadata = pageMetadata({
  title: "Check Your Booking | Haya Ladies Spa",
  description: "Check the status of your Haya Ladies Spa booking with your booking ID and mobile number.",
  path: "/booking-status",
  index: false,
});

export default function BookingStatusLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
