import { prisma } from "./db";
import { getSettings } from "./settings";
import {
  addDays,
  karachiDateString,
  karachiToUtc,
  todayKarachi,
  utcToKarachiHhmm,
  weekdayOf,
} from "./format";

const BLOCKING = ["PENDING", "CONFIRMED"];

type OverlapBooking = { startAt: Date; endAt: Date; bufferMinutesSnapshot: number; therapistId: string | null };

function overlaps(aStart: Date, aEndWithBuffer: Date, b: OverlapBooking): boolean {
  const bEnd = new Date(b.endAt.getTime() + b.bufferMinutesSnapshot * 60000);
  return aStart < bEnd && b.startAt < aEndWithBuffer;
}

async function dayContext(dateStr: string) {
  const settings = await getSettings();
  const buffer = parseInt(settings.buffer_minutes || "10", 10);
  const interval = parseInt(settings.slot_interval_minutes || "30", 10);
  const weekday = weekdayOf(dateStr);
  const hours = await prisma.businessHours.findUnique({ where: { weekday } });
  const closure = await prisma.closure.findFirst({
    where: { startDate: { lte: dateStr }, endDate: { gte: dateStr } },
  });
  const rooms = await prisma.room.count({ where: { active: true } });
  const dayStartUtc = karachiToUtc(dateStr, "00:00");
  const dayEndUtc = karachiToUtc(addDays(dateStr, 1), "00:00");
  const bookings = await prisma.booking.findMany({
    where: { status: { in: BLOCKING }, startAt: { gte: dayStartUtc, lt: dayEndUtc } },
    select: { startAt: true, endAt: true, bufferMinutesSnapshot: true, therapistId: true },
  });
  const therapists = await prisma.therapist.findMany({
    where: { active: true },
    include: { schedules: true, leaves: true },
  });
  return { settings, buffer, interval, weekday, hours, closure, rooms, bookings, therapists };
}

type DayCtx = Awaited<ReturnType<typeof dayContext>>;

function therapistFree(
  t: DayCtx["therapists"][number],
  dateStr: string,
  start: Date,
  endWithBuffer: Date,
  bookings: OverlapBooking[]
): boolean {
  const sched = t.schedules.find((s) => s.weekday === weekdayOf(dateStr));
  if (!sched || !sched.working) return false;
  const startHhmm = utcToKarachiHhmm(start);
  const endDate = new Date(endWithBuffer.getTime() - 1);
  const endHhmm = utcToKarachiHhmm(endDate);
  if (startHhmm < sched.startTime || endHhmm > sched.endTime) return false;
  if (t.leaves.some((l) => l.startDate <= dateStr && l.endDate >= dateStr)) return false;
  return !bookings.some((b) => b.therapistId === t.id && overlaps(start, endWithBuffer, b));
}

/** Is one specific slot bookable? Used by both slot listing and booking creation. */
export function slotBookable(
  ctx: DayCtx,
  dateStr: string,
  startHhmm: string,
  durationMinutes: number,
  therapistId: string | null,
  location: "SPA" | "HOME" = "SPA"
): boolean {
  if (ctx.closure || !ctx.hours || ctx.hours.closed || ctx.rooms === 0) return false;
  const start = karachiToUtc(dateStr, startHhmm);
  const end = new Date(start.getTime() + durationMinutes * 60000);
  const endWithBuffer = new Date(end.getTime() + ctx.buffer * 60000);
  // Session (without buffer) must fit inside opening hours; buffer may touch close.
  if (startHhmm < ctx.hours.openTime) return false;
  if (utcToKarachiHhmm(new Date(end.getTime() - 1)) > ctx.hours.closeTime) return false;
  if (karachiDateString(end) !== dateStr && utcToKarachiHhmm(end) !== "00:00") return false;
  // Must be in the future
  if (start.getTime() <= Date.now()) return false;
  // Room capacity: overlapping bookings (incl. their buffers) must be < room count
  if (location === "SPA") {
    const overlapping = ctx.bookings.filter((b) => overlaps(start, endWithBuffer, b));
    if (overlapping.length >= ctx.rooms) return false;
  }
  // Therapist availability
  if (therapistId) {
    const t = ctx.therapists.find((x) => x.id === therapistId);
    if (!t) return false;
    return therapistFree(t, dateStr, start, endWithBuffer, ctx.bookings);
  }
  return ctx.therapists.some((t) => therapistFree(t, dateStr, start, endWithBuffer, ctx.bookings));
}

/** All bookable slot start times ("HH:MM") for one date. */
export async function getAvailableSlots(
  dateStr: string,
  durationMinutes: number,
  therapistId: string | null,
  location: "SPA" | "HOME" = "SPA"
): Promise<string[]> {
  const ctx = await dayContext(dateStr);
  if (ctx.closure || !ctx.hours || ctx.hours.closed) return [];
  const slots: string[] = [];
  let mins = parseInt(ctx.hours.openTime.split(":")[0]) * 60 + parseInt(ctx.hours.openTime.split(":")[1]);
  const closeMins = parseInt(ctx.hours.closeTime.split(":")[0]) * 60 + parseInt(ctx.hours.closeTime.split(":")[1]);
  for (; mins + durationMinutes <= closeMins; mins += ctx.interval) {
    const hhmm = `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
    if (slotBookable(ctx, dateStr, hhmm, durationMinutes, therapistId, location)) slots.push(hhmm);
  }
  return slots;
}

/** Which dates in the booking window have at least one slot? (for the date strip) */
export async function getDateAvailability(
  durationMinutes: number,
  therapistId: string | null,
  windowDays: number,
  location: "SPA" | "HOME" = "SPA"
): Promise<{ date: string; available: boolean }[]> {
  const out: { date: string; available: boolean }[] = [];
  const start = todayKarachi();
  for (let i = 0; i < windowDays; i++) {
    const date = addDays(start, i);
    const slots = await getAvailableSlots(date, durationMinutes, therapistId, location);
    out.push({ date, available: slots.length > 0 });
  }
  return out;
}

/** Re-check inside the booking transaction. Throws Error with a friendly message. */
export async function assertSlotBookable(
  tx: typeof prisma,
  dateStr: string,
  startHhmm: string,
  durationMinutes: number,
  therapistId: string | null,
  location: "SPA" | "HOME" = "SPA",
  excludeBookingId?: string
) {
  // Rebuild context from the transactional client so the check sees fresh rows.
  const settings = await getSettings();
  const buffer = parseInt(settings.buffer_minutes || "10", 10);
  const weekday = weekdayOf(dateStr);
  const hours = await tx.businessHours.findUnique({ where: { weekday } });
  const closure = await tx.closure.findFirst({ where: { startDate: { lte: dateStr }, endDate: { gte: dateStr } } });
  const rooms = await tx.room.count({ where: { active: true } });
  const dayStartUtc = karachiToUtc(dateStr, "00:00");
  const dayEndUtc = karachiToUtc(addDays(dateStr, 1), "00:00");
  let bookings = await tx.booking.findMany({
    where: { status: { in: BLOCKING }, startAt: { gte: dayStartUtc, lt: dayEndUtc } },
    select: { id: true, startAt: true, endAt: true, bufferMinutesSnapshot: true, therapistId: true },
  });
  if (excludeBookingId) bookings = bookings.filter((b) => b.id !== excludeBookingId);
  const therapists = await tx.therapist.findMany({ where: { active: true }, include: { schedules: true, leaves: true } });
  const ctx = { settings, buffer, interval: 30, weekday, hours, closure, rooms, bookings, therapists } as unknown as DayCtx;
  if (!slotBookable(ctx, dateStr, startHhmm, durationMinutes, therapistId, location)) {
    throw new Error("That time was just taken — please choose another slot.");
  }
  // For "no preference", pick the first free therapist so the booking is staffed.
  if (!therapistId) {
    const start = karachiToUtc(dateStr, startHhmm);
    const endWithBuffer = new Date(start.getTime() + (durationMinutes + buffer) * 60000);
    const free = therapists.find((t) => therapistFree(t, dateStr, start, endWithBuffer, bookings));
    return free?.id ?? null;
  }
  return therapistId;
}

export const STATUS_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED", "NO_SHOW"],
  CONFIRMED: ["COMPLETED", "CANCELLED", "NO_SHOW"],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
};

export function transitionAllowed(from: string, to: string): boolean {
  return (STATUS_TRANSITIONS[from] ?? []).includes(to);
}
