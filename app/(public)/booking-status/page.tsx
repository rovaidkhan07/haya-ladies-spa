"use client";
import { useState } from "react";
import { readApiJson } from "@/lib/api-client";

type Result = {
  bookingCode: string; status: string; serviceName: string; durationMinutes: number;
  therapistName: string | null; startAt: string; pricePkr: number;
  serviceLocation: "SPA" | "HOME"; homeAddress: string; homeArea: string;
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending confirmation", CONFIRMED: "Confirmed", COMPLETED: "Completed",
  CANCELLED: "Cancelled", NO_SHOW: "No-show",
};

export default function BookingStatusPage() {
  const [code, setCode] = useState("");
  const [mobile, setMobile] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(""); setResult(null);
    const res = await fetch("/api/booking-status", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingCode: code, mobile }),
    });
    const j = await readApiJson<Result>(res);
    setLoading(false);
    if (!j.ok) setError(j.error?.message ?? "We could not find a booking with those details.");
    else setResult(j.data);
  }

  return (
    <div className="mx-auto max-w-[600px] px-4 py-12">
      <p className="section-label text-center">Booking Status</p>
      <h1 className="font-display text-4xl text-center mt-2 mb-8">Check your booking</h1>
      <form onSubmit={lookup} className="bg-white rounded-2xl card-shadow p-6 space-y-4">
        <div>
          <label htmlFor="bs-code" className="block text-sm font-medium mb-1">Booking ID</label>
          <input id="bs-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="HYA-2026-000001" required className="w-full border border-black/10 rounded-xl px-4 py-3 min-h-[44px]" />
        </div>
        <div>
          <label htmlFor="bs-mobile" className="block text-sm font-medium mb-1">Mobile number used for the booking</label>
          <input id="bs-mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="03XX XXXXXXX" required className="w-full border border-black/10 rounded-xl px-4 py-3 min-h-[44px]" />
        </div>
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        <button disabled={loading} className="w-full bg-emerald text-white rounded-full px-6 py-3 font-semibold min-h-[44px] disabled:opacity-60">
          {loading ? "Checking…" : "Check status"}
        </button>
      </form>
      {result && (
        <div className="bg-white rounded-2xl card-shadow p-6 mt-6">
          <p className="text-sm text-muted">Booking {result.bookingCode}</p>
          <p className="font-display text-2xl mt-1">{STATUS_LABEL[result.status] ?? result.status}</p>
          <dl className="text-sm mt-4 space-y-2">
            <div className="flex justify-between"><dt className="text-muted">Treatment</dt><dd>{result.serviceName} · {result.durationMinutes} min</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Therapist</dt><dd>{result.therapistName ?? "To be assigned"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Location</dt><dd>{result.serviceLocation === "HOME" ? `Home · ${result.homeArea}` : "At the spa"}</dd></div>
            {result.serviceLocation === "HOME" && <div className="flex justify-between gap-4"><dt className="text-muted">Address</dt><dd className="text-right">{result.homeAddress}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted">When</dt><dd>{new Date(result.startAt).toLocaleString("en-GB", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" })}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Price</dt><dd className="text-gold font-semibold">Rs {result.pricePkr.toLocaleString("en-PK")}</dd></div>
          </dl>
        </div>
      )}
    </div>
  );
}
