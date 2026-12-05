import Link from "next/link";
import type { SessionUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";

const NAV: { href: string; label: string; adminOnly?: boolean }[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/calendar", label: "Calendar" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/memberships", label: "Memberships" },
  { href: "/admin/reports", label: "Reports", adminOnly: true },
  { href: "/admin/settings", label: "Settings", adminOnly: true },
];

export default function AdminShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const nav = NAV.filter((n) => !n.adminOnly || user.role === "ADMIN");
  return (
    <div className="min-h-screen flex bg-cream">
      <aside className="w-56 shrink-0 bg-white border-r border-black/5 p-5 hidden md:flex flex-col">
        <p className="font-display text-3xl text-emerald font-semibold">Haya</p>
        <p className="text-xs tracking-[0.2em] uppercase text-gold mt-0.5">Admin Panel</p>
        <nav className="mt-8 flex flex-col gap-1 text-sm flex-1">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-xl px-3 py-2.5 hover:bg-blush/60 min-h-[44px] flex items-center">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="text-sm border-t border-black/5 pt-4">
          <p className="font-medium">{user.name}</p>
          <p className="text-muted text-xs">{user.role === "ADMIN" ? "Admin" : "Receptionist"}</p>
          <LogoutButton />
        </div>
      </aside>
      <div className="flex-1 min-w-0">
        <div className="md:hidden bg-white border-b border-black/5 p-4 flex items-center justify-between">
          <p className="font-display text-2xl text-emerald font-semibold">Haya Admin</p>
          <LogoutButton />
        </div>
        <nav className="md:hidden flex gap-2 overflow-x-auto p-3 bg-white border-b border-black/5 text-sm">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="shrink-0 bg-sand rounded-full px-4 py-2 min-h-[44px] flex items-center">{n.label}</Link>
          ))}
        </nav>
        <main className="p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
