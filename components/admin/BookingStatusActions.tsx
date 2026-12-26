"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { readApiJson } from "@/lib/api-client";

const NEXT: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED", "NO_SHOW"],
  CONFIRMED: ["COMPLETED", "CANCELLED", "NO_SHOW"],
};

export default function BookingStatusActions({ bookingId, status, pricePkr }: { bookingId: string; status: string; pricePkr: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const options = NEXT[status] ?? [];
  if (options.length === 0) return null;

  async function act(next: string) {
    let payment: { amountPkr: number; method: string } | undefined;
    if (next === "COMPLETED") {
      const method = window.prompt("Payment method (CASH, CARD, BANK_TRANSFER, MEMBERSHIP_CREDIT, COMPLIMENTARY)", "CASH");
      if (!method) return;
      const amount = window.prompt("Amount paid (PKR)", String(pricePkr));
      if (amount === null) return;
      payment = { amountPkr: parseInt(amount, 10) || 0, method: method.toUpperCase() };
    }
    if (next === "CANCELLED" && !window.confirm("Cancel this booking?")) return;
    setBusy(true); setError("");
    const res = await fetch(`/api/admin/bookings/${bookingId}/status`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next, payment }),
    });
    const j = await readApiJson<unknown>(res);
    setBusy(false);
    if (!j.ok) { setError(j.error?.message ?? "Could not update."); return; }
    router.refresh();
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <span className="inline-flex gap-1.5 flex-wrap">
        {options.map((o) => (
          <button key={o} disabled={busy} onClick={() => act(o)}
            className="bg-sand hover:bg-blush rounded-full px-3 py-1.5 text-xs font-semibold min-h-[36px] disabled:opacity-50">
            {o.replace("_", " ")}
          </button>
        ))}
      </span>
      {error && <span className="text-xs text-red-700">{error}</span>}
    </span>
  );
}
