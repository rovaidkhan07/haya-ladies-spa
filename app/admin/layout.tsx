import type { Metadata } from "next";

// Admin panel — never indexed.
export const metadata: Metadata = {
  title: "Admin | Haya Ladies Spa",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
