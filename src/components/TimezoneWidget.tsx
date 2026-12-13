import { useEffect, useMemo, useState } from "react";

const CAIRO = "Africa/Cairo";

const ZONES: { id: string; label: string }[] = [
  { id: "device", label: "Your device" },
  { id: "America/Los_Angeles", label: "Los Angeles" },
  { id: "America/New_York", label: "New York" },
  { id: "Europe/London", label: "London" },
  { id: "Europe/Berlin", label: "Berlin" },
  { id: "Asia/Dubai", label: "Dubai" },
  { id: "Asia/Tokyo", label: "Tokyo" },
  { id: "Australia/Sydney", label: "Sydney" },
  { id: "UTC", label: "UTC" },
];

/** Wall-clock offset of a zone at a given instant, in milliseconds. */
function offsetMs(date: Date, timeZone: string) {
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
function zonedMidnight(now: Date, timeZone: string) {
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

function formatTime(date: Date, timeZone?: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
}

function zoneLabel(date: Date, timeZone: string, fallback: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "long",
  }).formatToParts(date);
  const name = parts.find((p) => p.type === "timeZoneName")?.value ?? fallback;
  return /daylight/i.test(name) ? "EEST" : "EET";
}

function dateKey(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Owner time is anchored to Africa/Cairo (EET/EEST). The headline converts
 * Cairo midnight into the visitor's zone (or a chosen zone). A secondary line
 * shows both clocks live.
 */
export function TimezoneWidget({ className = "" }: { className?: string }) {
  const [now, setNow] = useState(() => new Date());
  const [zone, setZone] = useState("device");
  const [anchor, setAnchor] = useState<"midnight" | "now">("midnight");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const deviceTz = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC",
    [],
  );
  const targetTz = zone === "device" ? deviceTz : zone;

  const midnight = useMemo(() => zonedMidnight(now, CAIRO), [
    // Recompute when the Cairo calendar day rolls over.
    dateKey(now, CAIRO),
  ]);

  const yourMidnight = formatTime(midnight, targetTz);
  const cairoNow = formatTime(now, CAIRO);
  const yourNow = formatTime(now, targetTz);
  const mineZone = zoneLabel(now, CAIRO, "EET");
  const targetShift = Math.sign(
    new Date(dateKey(midnight, targetTz)).getTime() -
      new Date(dateKey(midnight, CAIRO)).getTime(),
  );

  return (
    <div className={`timezone ${className}`}>
      <div className="timezone-top">
        <span className="timezone-dot" />
        <span className="timezone-zone">Africa/Cairo · {mineZone}</span>
        <span className="timezone-yourzone">
          <label className="sr-only" htmlFor="tz-zone">
            Comparison timezone
          </label>
          <select
            id="tz-zone"
            className="tz-select"
            value={zone}
            onChange={(event) => setZone(event.target.value)}
          >
            {ZONES.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </span>
      </div>

      <div className="timezone-body">
        <p className="timezone-line">
          {anchor === "midnight" ? (
            <>
              My <span className="timezone-time">12:00 AM</span> is your{" "}
              <span className="timezone-time is-yours">{yourMidnight}</span>
            </>
          ) : (
            <>
              My <span className="timezone-time">{cairoNow}</span> is your{" "}
              <span className="timezone-time is-yours">{yourNow}</span>
            </>
          )}
          {anchor === "midnight" && targetShift !== 0 ? (
            <>
              {" "}
              <span className="timezone-shift">
                {targetShift < 0 ? "prev day" : "next day"}
              </span>
            </>
          ) : null}
        </p>

        <div className="timezone-meta">
          <span>
            live · Cairo <span className="timezone-live">{cairoNow}</span> · you{" "}
            <span className="timezone-live">{yourNow}</span>
          </span>
        </div>
      </div>

      <div className="timezone-seg" role="group" aria-label="Timezone readout mode">
        <button
          type="button"
          aria-pressed={anchor === "midnight"}
          className={anchor === "midnight" ? "is-on" : ""}
          onClick={() => setAnchor("midnight")}
        >
          12:00 AM
        </button>
        <button
          type="button"
          aria-pressed={anchor === "now"}
          className={anchor === "now" ? "is-on" : ""}
          onClick={() => setAnchor("now")}
        >
          now
        </button>
      </div>
    </div>
  );
}
