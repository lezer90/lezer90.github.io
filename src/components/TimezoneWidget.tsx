import { useEffect, useState } from "react";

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
  const name = parts.find((part) => part.type === "timeZoneName")?.value ?? fallback;
  return /daylight/i.test(name) ? "EEST" : "EET";
}

/**
 * Owner time is anchored to Africa/Cairo (EET/EEST); the second clock follows
 * whatever timezone the visitor's browser reports.
 */
export function TimezoneWidget({ className = "" }: { className?: string }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mine = formatTime(now, "Africa/Cairo");
  const yours = formatTime(now);
  const mineZone = zoneLabel(now, "Africa/Cairo", "EET");
  const yourZone =
    Intl.DateTimeFormat().resolvedOptions().timeZone?.replace(/_/g, " ") ?? "local";

  return (
    <div className={`timezone ${className}`}>
      <div className="timezone-top">
        <span className="timezone-dot" />
        <span className="timezone-zone">Africa/Cairo · {mineZone}</span>
        <span className="timezone-local">your zone · {yourZone}</span>
      </div>
      <p className="timezone-line">
        My <span className="timezone-time">{mine}</span> is your{" "}
        <span className="timezone-time is-yours">{yours}</span>
      </p>
    </div>
  );
}
