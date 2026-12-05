import BookingFlow from "@/components/booking/BookingFlow";

export const metadata = { title: "Book Online | Haya Ladies Spa" };

export default async function BookingPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const sp = await searchParams;
  return <BookingFlow initialServiceSlug={sp.service} />;
}
