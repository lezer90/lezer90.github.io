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

type View = "home" | "whoami" | "help";

const QUICK = ["whoami", "help", "clear"] as const;

const HELP = [
  ["whoami", "who I am, and how to reach me"],
  ["help", "this list"],
  ["clear", "reset the output"],
] as const;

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
          <p className="whoami-bio">{site.bio}</p>
          <ul className="whoami-notes">
            {site.hobbies.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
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
  const [view, setView] = useState<View>("home");
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(null);
  const [booting, setBooting] = useState(Boolean(boot));
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const bootTimer = useRef<number | null>(null);

  const expanded = view === "whoami";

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
      const value = raw.trim();
      if (!value) return;

      setLast(value);
      history.current.push(value);
      if (history.current.length > 40) history.current.shift();
      cursor.current = -1;

      const name = value.toLowerCase().split(/\s+/)[0];
      onRun?.(name);

      switch (name) {
        case "whoami":
          setView("whoami");
          setNotice(null);
          break;
        case "help":
          setView("help");
          setNotice(null);
          break;
        case "clear":
          setView("home");
          setNotice(null);
          setLast(null);
          break;
        default:
          setNotice(`command not found: ${name}`);
      }

      setInput("");
    },
    [onRun],
  );

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [view]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (!typing && event.key === "/" && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section
      className="terminal-shell"
      data-expanded={expanded}
      aria-label="Interactive terminal"
      onClick={(event) => {
        const target = event.target as HTMLElement;
        if (target.closest("a, button, input, select")) return;
        inputRef.current?.focus();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") inputRef.current?.blur();
      }}
    >
      <div className="term-bar">
        <b>lezer90@arch</b> ~
      </div>

      <div
        ref={bodyRef}
        className={`term-body${expanded ? " is-flex" : ""}`}
        role="region"
        aria-label="Terminal output"
        tabIndex={0}
      >
        {last ? (
          <p className="term-echo">
            <span aria-hidden="true">$</span> {last}
          </p>
        ) : null}

        <div key={view} className={`view-in${expanded ? " view-fill" : ""}`}>
          {view === "home" ? (
            <p className="term-hint">
              Run <em>whoami</em> to get started, or <em>help</em> for the full list.
            </p>
          ) : null}

          {view === "help" ? (
            <div className="term-help">
              {HELP.map(([name, note]) => (
                <div key={name} className="term-help-row">
                  <span>{name}</span>
                  <span>{note}</span>
                </div>
              ))}
            </div>
          ) : null}

          {view === "whoami" ? <Whoami /> : null}

          {notice ? <p className="term-notice">{notice}</p> : null}
        </div>
      </div>

      <div className="term-inputrow">
        <span className="term-ps1" aria-hidden="true">
          $
        </span>
        <label className="visually-hidden-live" htmlFor="term-input">
          Terminal command
        </label>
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
            if (event.key === "Enter") {
              const value = input.trim() || (booting && boot ? boot : "");
              stopBoot();
              setBooting(false);
              run(value);
              return;
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              const next = cursor.current + 1;
              if (next < history.current.length) {
                cursor.current = next;
                setInput(history.current[history.current.length - 1 - next]);
              }
              return;
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              const next = cursor.current - 1;
              cursor.current = next;
              setInput(next >= 0 ? history.current[history.current.length - 1 - next] : "");
            }
          }}
          placeholder="whoami"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="go"
          aria-describedby="term-status"
        />
        <span id="term-status" className="visually-hidden-live">
          Type a command and press Enter. Press slash from anywhere to focus.
        </span>
      </div>

      {booting ? (
        <div className="term-boot-row">
          <button
            type="button"
            className="term-boot-hint"
            onClick={() => {
              stopBoot();
              setBooting(false);
              run(boot ?? "");
            }}
          >
            press <kbd>enter</kbd> or click to execute
          </button>
        </div>
      ) : null}

      <div className="term-pills">
        {QUICK.map((command) => (
          <button
            key={command}
            type="button"
            className={`pill${command === "whoami" ? " is-accent" : ""}`}
            onClick={() => run(command)}
          >
            {command}
          </button>
        ))}
      </div>
    </section>
  );
}
