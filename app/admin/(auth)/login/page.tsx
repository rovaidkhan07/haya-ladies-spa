"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { readApiJson } from "@/lib/api-client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true); setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }),
    });
    const j = await readApiJson<{ id: string; name: string; role: string }>(res);
    setLoading(false);
    if (!j.ok) { setError(j.error?.message ?? "Email or password is incorrect."); return; }
    router.push("/admin");
    router.refresh();
  }
  return (
    <div className="min-h-screen bg-blush/50 flex items-center justify-center px-4">
      <form onSubmit={submit} className="bg-white rounded-3xl card-shadow p-8 w-full max-w-sm">
        <p className="font-display text-4xl text-emerald font-semibold text-center">Haya</p>
        <p className="text-center text-xs tracking-[0.2em] uppercase text-gold mt-1">Admin Panel</p>
        <div className="mt-7 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
            <input id="email" name="email" type="email" required className="w-full border border-black/10 rounded-xl px-4 py-3 min-h-[44px]" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
            <input id="password" name="password" type="password" required className="w-full border border-black/10 rounded-xl px-4 py-3 min-h-[44px]" />
          </div>
          {error && <p className="text-sm text-red-700 bg-red-50 rounded-xl px-4 py-3" role="alert">{error}</p>}
          <button disabled={loading} className="w-full bg-emerald text-white rounded-full px-6 py-3 font-semibold min-h-[44px] disabled:opacity-60">
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </div>
      </form>
    </div>
  );
}
