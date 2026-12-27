"use client";
import { useCallback, useEffect, useId, useState } from "react";
import { readApiJson } from "@/lib/api-client";

type Duration = { minutes: number; pricePkr: number; wasPricePkr: number | null };
type Service = { id: string; name: string; slug: string; shortDescription: string; category: string; atSpa: boolean; atHome: boolean; durations: Duration[] };
type Therapist = { id: string; name: string; specialties: string[] };
type DateAvail = { date: string; available: boolean };

const STEPS = ["Service", "Therapist", "Date & Time", "Details", "Done"];
const pkr = (n: number) => "Rs " + n.toLocaleString("en-PK");

export default function BookingFlow({ initialServiceSlug }: { initialServiceSlug?: string }) {
  const [step, setStep] = useState(0);
  const [services, setServices] = useState<Service[]>([]);
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [service, setService] = useState<Service | null>(null);
  const [duration, setDuration] = useState<Duration | null>(null);
  const [serviceLocation, setServiceLocation] = useState<"SPA" | "HOME">("SPA");
  const [homeAddress, setHomeAddress] = useState("");
  const [homeArea, setHomeArea] = useState("");
  const [therapistId, setTherapistId] = useState<string | null>(null); // null = no preference
  const [dates, setDates] = useState<DateAvail[]>([]);
  const [date, setDate] = useState<string>("");
  const [slots, setSlots] = useState<string[]>([]);
  const [slot, setSlot] = useState<string>("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ bookingCode: string; whatsappUrl: string | null } | null>(null);
  const idempotencyKey = useId();

  useEffect(() => {
    fetch("/api/services").then(readApiJson<Array<{ name: string; services: Service[] }>>).then((j) => {
      if (!j.ok) return;
      const flat: Service[] = j.data.flatMap((c) =>
        c.services.map((s) => ({ ...s, category: c.name }))
      );
      setServices(flat);
      if (initialServiceSlug) {
        const found = flat.find((s) => s.slug === initialServiceSlug);
        if (found) {
          setService(found);
          setDuration(found.durations[0] ?? null);
        }
      }
    });
    fetch("/api/therapists").then(readApiJson<Therapist[]>).then((j) => { if (j.ok) setTherapists(j.data); });
  }, [initialServiceSlug]);

  const loadDates = useCallback(async () => {
    if (!duration) return;
    const q = new URLSearchParams({ durationMinutes: String(duration.minutes), range: "1", location: serviceLocation });
    if (therapistId) q.set("therapistId", therapistId);
    const j = await readApiJson<DateAvail[]>(await fetch(`/api/availability?${q}`));
    if (j.ok) {
      setDates(j.data);
      const first = j.data.find((d: DateAvail) => d.available);
      setDate((prev) => (j.data.some((d: DateAvail) => d.date === prev && d.available) ? prev : first?.date ?? ""));
    }
  }, [duration, therapistId, serviceLocation]);

  useEffect(() => {
    if (step !== 2 || !date || !duration) return;
    const q = new URLSearchParams({ durationMinutes: String(duration.minutes), date, location: serviceLocation });
    if (therapistId) q.set("therapistId", therapistId);
    fetch(`/api/availability?${q}`).then(readApiJson<string[]>).then((j) => {
      if (j.ok) { setSlots(j.data); setSlot((p) => (j.data.includes(p) ? p : "")); }
    });
  }, [step, date, duration, therapistId, serviceLocation]);

  async function submit() {
    if (!service || !duration || !date || !slot) return;
    setSubmitting(true); setError("");
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId: service.id, durationMinutes: duration.minutes,
        therapistId, date, slot, name, mobile, notes, idempotencyKey,
        serviceLocation, homeAddress, homeArea,
      }),
    });
    const j = await readApiJson<{ bookingCode: string; whatsappUrl: string | null }>(res);
    setSubmitting(false);
    if (!j.ok) {
      setError(j.error?.message ?? "Something went wrong.");
      if (j.error?.code === "SLOT_TAKEN") { setStep(2); setSlot(""); loadDates(); }
      return;
    }
    setResult(j.data);
    setStep(4);
  }

  const canNext =
    (step === 0 && service && duration && (serviceLocation === "SPA" || (duration.minutes === 60 && !!homeAddress.trim() && !!homeArea))) ||
    step === 1 ||
    (step === 2 && date && slot) ||
    (step === 3 && name.trim().length >= 2 && mobile.trim().length >= 10);

  return (
    <div className="mx-auto max-w-[800px] px-4 py-10">
      <p className="section-label text-center">Book Online</p>
      <h1 className="font-display text-4xl text-center mt-2 mb-8">Book your session</h1>
      <ol className="flex justify-between gap-1 mb-8">
        {STEPS.map((s, i) => (
          <li key={s} className={`flex-1 text-center text-[11px] sm:text-xs font-medium rounded-full py-2 px-1 ${i === step ? "bg-emerald text-white" : i < step ? "bg-blush text-emerald" : "bg-sand text-muted"}`}>{s}</li>
        ))}
      </ol>

      {error && <p className="bg-red-50 text-red-800 rounded-xl px-4 py-3 text-sm mb-5" role="alert">{error}</p>}

      {step === 0 && (
        <div className="space-y-4">
          <fieldset className="bg-white rounded-2xl card-shadow p-5">
            <legend className="font-display text-xl mb-3">Where would you like the treatment?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => { setServiceLocation("SPA"); setDuration(service?.durations[0] ?? duration); }}
                className={`rounded-xl border-2 p-4 text-left min-h-[44px] ${serviceLocation === "SPA" ? "border-emerald bg-emerald/5" : "border-transparent bg-sand"}`}>
                <span className="block font-medium">At the spa</span>
                <span className="block text-sm text-muted mt-1">Visit Haya Ladies Spa</span>
              </button>
              <button type="button" onClick={() => {
                setServiceLocation("HOME");
                setDuration(service?.atHome ? (service.durations.find((d) => d.minutes === 60) ?? null) : null);
              }}
                className={`rounded-xl border-2 p-4 text-left min-h-[44px] ${serviceLocation === "HOME" ? "border-emerald bg-emerald/5" : "border-transparent bg-sand"}`}>
                <span className="block font-medium">At home</span>
                <span className="block text-sm text-muted mt-1">Female therapist visits you · 60 min · Rs 6,000</span>
              </button>
            </div>
          </fieldset>
          {serviceLocation === "HOME" && (
            <div className="grid gap-3 sm:grid-cols-2 bg-white rounded-2xl card-shadow p-5">
              <div className="sm:col-span-2">
                <label htmlFor="home-area" className="block text-sm font-medium mb-1">Service area</label>
                <select id="home-area" value={homeArea} onChange={(e) => setHomeArea(e.target.value)} className="w-full border border-black/10 rounded-xl px-4 py-3 min-h-[44px] bg-white">
                  <option value="">Select area</option>
                  <option>Islamabad</option>
                  <option>Rawalpindi</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="home-address" className="block text-sm font-medium mb-1">Home address</label>
                <input id="home-address" value={homeAddress} onChange={(e) => setHomeAddress(e.target.value)} placeholder="House, street and landmark" className="w-full border border-black/10 rounded-xl px-4 py-3 min-h-[44px] bg-white" />
              </div>
            </div>
          )}
          {services.filter((s) => serviceLocation === "HOME" ? s.atHome : s.atSpa).map((s) => (
            <div key={s.id} className={`bg-white rounded-2xl card-shadow p-5 border-2 ${service?.id === s.id ? "border-emerald" : "border-transparent"}`}>
              <button type="button" className="w-full text-left min-h-[44px]" onClick={() => {
                setService(s);
                setDuration(serviceLocation === "HOME" ? (s.durations.find((d) => d.minutes === 60) ?? null) : (s.durations[0] ?? null));
              }}>
                <span className="text-xs uppercase tracking-wider text-gold">{s.category}</span>
                <span className="block font-display text-2xl">{s.name}</span>
                <span className="block text-sm text-muted mt-1">{s.shortDescription}</span>
                <span className="block text-xs text-emerald mt-2">{s.atSpa ? "At Spa" : ""}{s.atSpa && s.atHome ? " · " : ""}{s.atHome ? "At Home" : ""}</span>
              </button>
              {service?.id === s.id && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {(serviceLocation === "HOME" ? s.durations.filter((d) => d.minutes === 60) : s.durations).map((d) => (
                    <button key={d.minutes} type="button" onClick={() => setDuration(d)}
                      className={`rounded-full px-4 py-2.5 text-sm font-medium min-h-[44px] ${duration?.minutes === d.minutes ? "bg-emerald text-white" : "bg-sand"}`}>
                      {d.minutes} min · {pkr(serviceLocation === "HOME" ? 6000 : d.pricePkr)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {services.length === 0 && <p className="text-muted text-center">Loading treatments…</p>}
        </div>
      )}

      {step === 1 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <button type="button" onClick={() => setTherapistId(null)}
            className={`bg-white rounded-2xl card-shadow p-6 text-left border-2 min-h-[44px] ${therapistId === null ? "border-emerald" : "border-transparent"}`}>
            <span className="font-display text-xl block">No preference</span>
            <span className="text-sm text-muted">We will assign an available therapist for you.</span>
          </button>
          {therapists.map((t) => (
            <button key={t.id} type="button" onClick={() => setTherapistId(t.id)}
              className={`bg-white rounded-2xl card-shadow p-6 text-left border-2 min-h-[44px] ${therapistId === t.id ? "border-emerald" : "border-transparent"}`}>
              <span className="font-display text-xl block">{t.name}</span>
              <span className="text-sm text-muted">{t.specialties.join(" · ")}</span>
            </button>
          ))}
        </div>
      )}

      {step === 2 && (
        <div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {dates.map((d) => (
              <button key={d.date} type="button" disabled={!d.available} onClick={() => { setDate(d.date); setSlot(""); }}
                className={`shrink-0 rounded-2xl px-4 py-3 text-sm min-h-[44px] ${date === d.date ? "bg-emerald text-white" : d.available ? "bg-white card-shadow" : "bg-sand text-muted opacity-50"}`}>
                {new Date(d.date + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}
              </button>
            ))}
          </div>
          {date && (
            <div className="mt-6">
              {slots.length === 0 ? (
                <p className="text-muted bg-white rounded-2xl card-shadow p-5">No slots available that day — please try another date.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {slots.map((s) => (
                    <button key={s} type="button" onClick={() => setSlot(s)}
                      className={`rounded-full px-5 py-2.5 text-sm font-medium min-h-[44px] ${slot === s ? "bg-emerald text-white" : "bg-white card-shadow"}`}>{s}</button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {step === 3 && service && duration && (
        <div className="space-y-4">
          <div className="bg-blush/60 rounded-2xl p-5 text-sm">
            <p className="font-display text-xl mb-2">Your booking</p>
            <p>{service.name} · {duration.minutes} min</p>
            <p>{date} at {slot} · {therapistId ? therapists.find((t) => t.id === therapistId)?.name : "No preference"}</p>
            <p>{serviceLocation === "HOME" ? `Home visit · ${homeArea} · ${homeAddress}` : "At the spa"}</p>
            <p className="text-gold font-semibold text-lg mt-2">{pkr(serviceLocation === "HOME" ? 6000 : duration.pricePkr)}</p>
            <p className="text-muted mt-1">Pay at the spa or on confirmation for home service. Free cancellation up to 3 hours before.</p>
          </div>
          <div>
            <label htmlFor="bk-name" className="block text-sm font-medium mb-1">Your name</label>
            <input id="bk-name" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-black/10 rounded-xl px-4 py-3 min-h-[44px] bg-white" />
          </div>
          <div>
            <label htmlFor="bk-mobile" className="block text-sm font-medium mb-1">Mobile (WhatsApp)</label>
            <input id="bk-mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="03XX XXXXXXX" className="w-full border border-black/10 rounded-xl px-4 py-3 min-h-[44px] bg-white" />
          </div>
          <div>
            <label htmlFor="bk-notes" className="block text-sm font-medium mb-1">Notes (optional)</label>
            <textarea id="bk-notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} rows={3}
              placeholder="Anything our female staff should know — allergies, pressure preference…"
              className="w-full border border-black/10 rounded-xl px-4 py-3 bg-white" />
          </div>
        </div>
      )}

      {step === 4 && result && (
        <div className="bg-white rounded-2xl card-shadow p-8 text-center">
          <p className="text-gold text-5xl">✓</p>
          <h2 className="font-display text-3xl mt-3">Request received</h2>
          <p className="text-muted mt-2">Your Booking ID is</p>
          <p className="font-display text-4xl text-emerald font-semibold mt-1">{result.bookingCode}</p>
          <p className="text-sm text-muted mt-4 max-w-md mx-auto">
            Your booking is <strong>pending confirmation</strong> — our team will confirm it with you on
            WhatsApp shortly. Please arrive 10 minutes early.
          </p>
          {result.whatsappUrl && (
            <a href={result.whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-center mt-6 bg-[#25D366] text-white rounded-full px-7 py-3 font-semibold min-h-[44px]">Confirm on WhatsApp</a>
          )}
          <p className="mt-5 text-sm"><a className="text-emerald underline" href="/booking-status">Check your booking status anytime</a></p>
        </div>
      )}

      {step < 4 && (
        <div className="flex justify-between mt-8">
          <button type="button" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="rounded-full px-6 py-3 border border-emerald text-emerald font-semibold min-h-[44px] disabled:opacity-40">Back</button>
          {step < 3 ? (
            <button type="button" disabled={!canNext} onClick={() => { const next = step + 1; setStep(next); if (next === 2) loadDates(); }}
              className="rounded-full px-6 py-3 bg-emerald text-white font-semibold min-h-[44px] disabled:opacity-40">Continue</button>
          ) : (
            <button type="button" disabled={!canNext || submitting} onClick={submit}
              className="rounded-full px-6 py-3 bg-emerald text-white font-semibold min-h-[44px] disabled:opacity-40">
              {submitting ? "Booking…" : "Confirm booking"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
