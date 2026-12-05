"use client";
import { useState } from "react";

export default function LeadForm({ type, planInterest }: { type: string; planInterest?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fd.get("name"),
        mobile: fd.get("mobile"),
        message: fd.get("message"),
        type,
        planInterest: planInterest ?? undefined,
        website: fd.get("website"), // honeypot
      }),
    });
    setState(res.ok ? "done" : "error");
  }
  if (state === "done") return <p className="text-emerald font-medium">Thank you — we have received your message and will reply soon.</p>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="lead-name" className="block text-sm font-medium mb-1">Your name</label>
        <input id="lead-name" name="name" required minLength={2} className="w-full border border-black/10 rounded-xl px-4 py-3 min-h-[44px]" />
      </div>
      <div>
        <label htmlFor="lead-mobile" className="block text-sm font-medium mb-1">Mobile (WhatsApp)</label>
        <input id="lead-mobile" name="mobile" required placeholder="03XX XXXXXXX" className="w-full border border-black/10 rounded-xl px-4 py-3 min-h-[44px]" />
      </div>
      <div>
        <label htmlFor="lead-msg" className="block text-sm font-medium mb-1">Message</label>
        <textarea id="lead-msg" name="message" rows={4} className="w-full border border-black/10 rounded-xl px-4 py-3" />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {state === "error" && <p className="text-sm text-red-700">Something went wrong — please check your mobile number and try again.</p>}
      <button disabled={state === "sending"} className="bg-emerald text-white rounded-full px-6 py-3 font-semibold min-h-[44px] disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
