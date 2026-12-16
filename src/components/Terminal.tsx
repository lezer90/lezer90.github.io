import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { site } from "../data/site";
import {
  CAIRO,
  dateKey,
  dayShift,
  formatTime,
  localZone,
  zoneAbbr,
  zonedMidnight,
} from "../lib/time";
import {
  ArrowUpRight,
  CheckIcon,
  CopyIcon,
  DiscordIcon,
  GithubIcon,
  MailIcon,
  ModrinthIcon,
} from "./Icons";

function useClock(interval = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), interval);
    return () => window.clearInterval(timer);
  }, [interval]);
  return now;
}

function Avatar() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="avatar-frame">
      <div className="avatar-fallback" aria-hidden="true">
        L90
      </div>
      {failed ? null : (
        <img
          src={site.avatar}
          alt="Lezer90's GitHub avatar"
          width={96}
          height={96}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

function LocalTime() {
  const now = useClock();
  const tz = useMemo(() => localZone(), []);
  const midnight = useMemo(() => zonedMidnight(now, CAIRO), [dateKey(now, CAIRO)]);
  const yourMidnight = formatTime(midnight, tz);
  const shift = dayShift(midnight, tz);
  const cairoNow = formatTime(now, CAIRO);
  const yourNow = formatTime(now, tz);
  const mineZone = zoneAbbr(now, CAIRO, "EET");

  return (
    <div className="tz-block">
      <span className="tz-label">my midnight → your clock</span>
      <span>
        My <strong>12:00 AM</strong> is your <strong>{yourMidnight}</strong>
      </span>
      {shift !== 0 ? (
        <span className="tz-chip">{shift < 0 ? "prev day" : "next day"}</span>
      ) : null}
      <span className="tz-zone">Africa/Cairo · {mineZone}</span>
      <span className="tz-live">
        <i aria-hidden="true" /> you · {yourNow} · cairo · {cairoNow}
      </span>
    </div>
  );
}

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const field = document.createElement("textarea");
      field.value = value;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try {
        document.execCommand("copy");
      } catch {
        /* ignore */
      }
      field.remove();
    }

    setCopied(key);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 1700);
  }, []);

  return { copied, copy };
}

export function ContactBar() {
  const { copied, copy } = useCopy();

  return (
    <div className="contact-bar">
      <span className={`contact-primary${copied === "discord" ? " is-copied" : ""}`}>
        <button
          type="button"
          className="contact-primary-hit"
          onClick={() => copy(site.discord, "discord")}
          aria-label={`Copy Discord handle ${site.discord}`}
        >
          <DiscordIcon />
          <span className="contact-primary-text">
            <b>discord · fastest reply</b>
            <em>{copied === "discord" ? "handle copied" : site.discord}</em>
          </span>
          <span className="contact-primary-action" aria-hidden="true">
            {copied === "discord" ? <CheckIcon /> : <CopyIcon />}
          </span>
        </button>
      </span>

      <span className="contact-chip">
        <a href={`mailto:${site.email}`}>
          <MailIcon />
          <span>email</span>
        </a>
        <button
          type="button"
          className="copy"
          onClick={() => copy(site.email, "email")}
          aria-label="Copy email address"
        >
          {copied === "email" ? <CheckIcon /> : <CopyIcon />}
        </button>
      </span>

      <span className="contact-chip">
        <a href={site.github} target="_blank" rel="noreferrer">
          <GithubIcon />
          <span>github</span>
          <ArrowUpRight className="size-3" />
        </a>
      </span>

      <span className="contact-chip">
        <a href={site.modrinth} target="_blank" rel="noreferrer">
          <ModrinthIcon />
          <span>modrinth</span>
          <ArrowUpRight className="size-3" />
        </a>
      </span>

      <span className="visually-hidden-live" role="status" aria-live="polite">
        {copied ? `${copied} copied to clipboard` : ""}
      </span>
    </div>
  );
}

function Whoami() {
  return (
    <div className="whoami">
      <div className="whoami-main">
        <Avatar />
        <div className="min-w-0">
          <p className="term-label">Identity</p>
          <p className="whoami-name">
            Lezer90
            <a
              className="whoami-handle"
              href={site.github}
              target="_blank"
              rel="noreferrer"
            >
              @{site.handle}
            </a>
          </p>

          <p className="term-label">Role</p>
          <ul className="whoami-roles">
            {site.roles.map((role) => (
              <li key={role}>{role}</li>
            ))}
          </ul>

          <p className="whoami-bio">{site.bio}</p>

          <p className="term-label">Status</p>
          <p className="whoami-bio">{site.status}</p>

          <p className="term-label">Outside of code</p>
          <p className="whoami-bio">{site.hobbies.join(" · ")}</p>

          <LocalTime />
        </div>
      </div>
      <ContactBar />
    </div>
  );
}

export function Terminal({
  boot,
  onRun,
}: {
  boot?: string;
  onRun?: (command: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [booting, setBooting] = useState(Boolean(boot));
  const inputRef = useRef<HTMLInputElement>(null);
  const bootTimer = useRef<number | null>(null);

  const stopBoot = useCallback(() => {
    if (bootTimer.current) {
      window.clearInterval(bootTimer.current);
      bootTimer.current = null;
    }
  }, []);

  // Types the opening command into the real input, once. Any keystroke or
  // reduced-motion preference cancels it.
  useEffect(() => {
    if (!boot) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInput(boot);
      return;
    }
    let index = 0;
    bootTimer.current = window.setInterval(() => {
      index += 1;
      setInput(boot.slice(0, index));
      if (index >= boot.length) stopBoot();
    }, 90);
    return stopBoot;
  }, [boot, stopBoot]);

  const run = useCallback(
    (raw: string) => {
      const name = raw.trim().toLowerCase().split(/\s+/)[0];
      if (!name) return;

      onRun?.(name);
      if (name === "whoami") {
        setExpanded(true);
        setNotice(null);
      } else {
        setNotice(`command not found: ${name}`);
      }
      setInput("");
    },
    [onRun],
  );

  const back = useCallback(() => {
    setExpanded(false);
    setNotice(null);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded, back]);

  const execute = () => {
    const value = input.trim() || (booting && boot ? boot : "");
    stopBoot();
    setBooting(false);
    run(value);
  };

  return (
    <section
      className="terminal-shell"
      data-expanded={expanded}
      aria-label="Interactive terminal"
      onClick={(event) => {
        if (expanded) return;
        if ((event.target as HTMLElement).closest("a, button, input")) return;
        inputRef.current?.focus();
      }}
    >
      {expanded ? (
        <div className="term-body view-in" role="region" aria-label="About me" tabIndex={0}>
          <Whoami />
          <button type="button" className="term-return" onClick={back}>
            Return <kbd>esc</kbd>
          </button>
        </div>
      ) : (
        <div className="term-idle view-in">
          <label className="term-inputrow">
            <span className="term-ps1">guest@lezer90:~$</span>
            <span className="visually-hidden-live">Terminal command</span>
            <input
              id="term-input"
              ref={inputRef}
              className="term-input"
              value={input}
              onChange={(event) => {
                stopBoot();
                setBooting(false);
                setInput(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") execute();
              }}
              placeholder="whoami"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="go"
            />
          </label>

          {booting ? (
            <button type="button" className="term-boot-hint" onClick={execute}>
              Press [ENTER] or click to execute
            </button>
          ) : null}

          {notice ? <p className="term-notice">{notice}</p> : null}
        </div>
      )}
    </section>
  );
}
