export const TZ = "Asia/Karachi";
// Asia/Karachi is UTC+5 year-round (no DST), which makes local<->UTC maths exact.
export const KARACHI_OFFSET_MS = 5 * 60 * 60 * 1000;

export function formatPkr(n: number): string {
  return "Rs " + n.toLocaleString("en-PK");
}

/** Normalise a Pakistani mobile to "92XXXXXXXXXX"; returns null if invalid. */
export function normaliseMobile(raw: string): string | null {
  const digits = raw.replace(/[\s\-()]/g, "").replace(/^\+/, "");
  if (/^03\d{9}$/.test(digits)) return "92" + digits.slice(1);
  if (/^923\d{9}$/.test(digits)) return digits;
  return null;
}

export function displayMobile(normalised: string): string {
  // 923001234567 -> 0300 1234567
  if (/^92\d{10}$/.test(normalised)) {
    const local = "0" + normalised.slice(2);
    return local.slice(0, 4) + " " + local.slice(4);
  }
  return normalised;
}

/** "YYYY-MM-DD" for a Date, in Asia/Karachi. */
export function karachiDateString(d: Date): string {
  const k = new Date(d.getTime() + KARACHI_OFFSET_MS);
  return k.toISOString().slice(0, 10);
}

/** Weekday (0=Sunday) in Asia/Karachi for a "YYYY-MM-DD" string. */
export function weekdayOf(dateStr: string): number {
  return new Date(dateStr + "T12:00:00Z").getUTCDay();
}

/** Convert a Karachi local date + "HH:MM" to a UTC Date. */
export function karachiToUtc(dateStr: string, hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  const base = new Date(dateStr + "T00:00:00Z").getTime();
  return new Date(base + (h * 60 + m) * 60000 - KARACHI_OFFSET_MS);
}

/** "HH:MM" (Karachi local) for a UTC Date. */
export function utcToKarachiHhmm(d: Date): string {
  const k = new Date(d.getTime() + KARACHI_OFFSET_MS);
  return k.toISOString().slice(11, 16);
}

export function formatDateTimeKarachi(d: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function todayKarachi(): string {
  return karachiDateString(new Date());
}
