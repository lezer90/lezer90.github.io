export const CAIRO = "Africa/Cairo";

/** Wall-clock offset of a zone at a given instant, in milliseconds. */
export function offsetMs(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const asUTC = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return asUTC - date.getTime();
}

/** The UTC instant that reads as local midnight on the current day in `timeZone`. */
export function zonedMidnight(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const guess = Date.UTC(get("year"), get("month") - 1, get("day"), 0, 0, 0);
  return new Date(guess - offsetMs(new Date(guess), timeZone));
}

export function formatTime(date: Date, timeZone?: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
}

export function zoneAbbr(date: Date, timeZone: string, fallback = "UTC") {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "long",
  }).formatToParts(date);
  const name = parts.find((p) => p.type === "timeZoneName")?.value ?? fallback;
  if (/daylight/i.test(name)) return "EEST";
  if (/standard/i.test(name)) return "EET";
  const short = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "short",
  })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName")?.value;
  return short ?? fallback;
}

export function dateKey(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** -1 when the target zone reads the midnight instant as the previous day. */
export function dayShift(midnight: Date, targetZone: string) {
  const target = new Date(dateKey(midnight, targetZone)).getTime();
  const base = new Date(dateKey(midnight, CAIRO)).getTime();
  return Math.sign(target - base);
}

export function localZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC";
}
