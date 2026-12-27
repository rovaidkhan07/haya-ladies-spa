import { getAvailableSlots, getDateAvailability } from "@/lib/availability";
import { getSettings } from "@/lib/settings";
import { fail, ok } from "@/lib/api";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const durationMinutes = parseInt(url.searchParams.get("durationMinutes") ?? "", 10);
  const therapistId = url.searchParams.get("therapistId") || null;
  const date = url.searchParams.get("date");
  const location = url.searchParams.get("location") === "HOME" ? "HOME" : "SPA";
  if (!durationMinutes || durationMinutes < 5 || durationMinutes > 480) {
    return fail("VALIDATION", "A valid duration is required.");
  }
  if (url.searchParams.get("range") === "1") {
    const settings = await getSettings();
    const windowDays = parseInt(settings.booking_window_days || "14", 10);
    return ok(await getDateAvailability(durationMinutes, therapistId, windowDays, location));
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("VALIDATION", "A valid date is required.");
  return ok(await getAvailableSlots(date, durationMinutes, therapistId, location));
}
