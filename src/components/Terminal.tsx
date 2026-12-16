import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type RefObject,
} from "react";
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

/** Where the camera's approach starts and finishes typing the opening command. */
const TYPE_FROM = 0.42;
const TYPE_TO = 0.9;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
      <button
        type="button"
        className={`contact-lead${copied === "discord" ? " is-copied" : ""}`}
        onClick={() => copy(site.discord, "discord")}
        aria-label={`Copy Discord handle ${site.discord}`}
      >
        <span className="contact-lead-icon" aria-hidden="true">
          <DiscordIcon />
        </span>
        <span className="contact-lead-copy">
          <span className="contact-lead-label">discord · fastest reply</span>
          <span className="contact-lead-value">
            {copied === "discord" ? "handle copied" : site.discord}
          </span>
        </span>
        <span className="contact-lead-action" aria-hidden="true">
          {copied === "discord" ? <CheckIcon /> : <CopyIcon />}
        </span>
      </button>

      <div className="contact-tiles">
        <div className="contact-tile">
          <a href={`mailto:${site.email}`}>
            <span className="contact-tile-icon" aria-hidden="true">
              <MailIcon />
            </span>
            <span className="contact-tile-copy">
              <span className="contact-tile-label">email</span>
              <span className="contact-tile-value">{site.email}</span>
            </span>
          </a>
          <button
            type="button"
            className="contact-tile-action"
            onClick={() => copy(site.email, "email")}
            aria-label="Copy email address"
          >
            {copied === "email" ? <CheckIcon /> : <CopyIcon />}
          </button>
        </div>

        <a className="contact-tile" href={site.github} target="_blank" rel="noreferrer">
          <span className="contact-tile-icon" aria-hidden="true">
            <GithubIcon />
          </span>
          <span className="contact-tile-copy">
            <span className="contact-tile-label">github</span>
            <span className="contact-tile-value">Lezer90</span>
          </span>
          <ArrowUpRight className="contact-tile-arrow" aria-hidden="true" />
        </a>

        <a className="contact-tile" href={site.modrinth} target="_blank" rel="noreferrer">
          <span className="contact-tile-icon" aria-hidden="true">
            <ModrinthIcon />
          </span>
          <span className="contact-tile-copy">
            <span className="contact-tile-label">modrinth</span>
            <span className="contact-tile-value">PvP resource pack</span>
          </span>
          <ArrowUpRight className="contact-tile-arrow" aria-hidden="true" />
        </a>
      </div>

      <span className="visually-hidden-live" role="status" aria-live="polite">
        {copied ? `${copied} copied to clipboard` : ""}
      </span>
    </div>
  );
}

const order = (index: number) => ({ "--i": index }) as CSSProperties;

/**
 * One terminal window and the profile it throws open.
 *
 * The window holds one shell line and nothing else. As the camera nears this
 * stop, `approach` rises and the command types itself in; running it sends the
 * five cards out around the window and a ring through the background grid. The
 * tour is released afterwards, so there is nothing to close.
 */
export function Terminal({
  boot = "whoami",
  approach,
  onRun,
}: {
  boot?: string;
  /** Camera proximity written by World — 1 at the stop, lower further out. */
  approach?: RefObject<number>;
  onRun?: (command: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState(0);
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Types the command in as the camera approaches, and gives it back when the
  // visitor scrolls away. Runs once per frame while it still has characters to
  // add, then stops.
  useEffect(() => {
    if (prefersReduced()) {
      setTyped(boot.length);
      return;
    }
    let raf = 0;
    let shown = -1;
    const tick = () => {
      const near = clamp01(((approach?.current ?? 1) - TYPE_FROM) / (TYPE_TO - TYPE_FROM));
      const next = Math.round(near * boot.length);
      if (next !== shown) {
        shown = next;
        setTyped(next);
      }
      if (next < boot.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [approach, boot]);

  // The run throws a ring through the grid at the window's centre.
  useEffect(() => {
    if (!open) return;
    const box = rootRef.current?.getBoundingClientRect();
    if (!box) return;
    window.dispatchEvent(
      new CustomEvent("grid:pulse", {
        detail: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
      }),
    );
  }, [open]);

  const run = useCallback(
    (raw: string) => {
      const command = raw.trim().toLowerCase().split(/\s+/)[0];
      if (!command) return;

      onRun?.(command);
      if (command === "whoami") {
        setOpen(true);
        setNotice(null);
      } else {
        setNotice(`command not found: ${command}`);
      }
      setInput("");
      setTyped(boot.length);
    },
    [boot, onRun],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      run(input || boot);
      return;
    }
    if (event.key === "Backspace") {
      event.preventDefault();
      setInput((value) => value.slice(0, -1));
      return;
    }
    if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      setInput((value) => (value + event.key).slice(0, 40));
    }
  };

  return (
    <section
      className="term-stop"
      data-open={open || undefined}
      ref={rootRef}
      tabIndex={0}
      aria-label={open ? "Terminal output" : "Terminal — run whoami"}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        // Cards sit outside the window, so only its own surface answers here.
        if (!(event.target as HTMLElement).closest(".terminal")) return;
        rootRef.current?.focus();
        if (!open && !input) run(boot);
      }}
    >
      <div className="terminal">
        <div className="terminal-bar">
          <span className="terminal-lights" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="terminal-tab">guest@lezer90 ~</span>
          <span className="terminal-mode" aria-hidden="true">
            fish
          </span>
        </div>

        <p className="terminal-line">
          <span className="terminal-ps1">
            guest@lezer90 <i>~</i>
            <b>&gt;</b>
          </span>
          {input ? (
            <span className="terminal-typed">{input}</span>
          ) : (
            <>
              <span className="terminal-ghost" aria-hidden="true">
                {boot.slice(0, typed)}
              </span>
              <span className="terminal-caret" aria-hidden="true" />
            </>
          )}
        </p>

        {notice ? (
          <p className="terminal-notice" role="status">
            {notice}
          </p>
        ) : null}
      </div>

      {open ? (
        <>
          <span className="terminal-wave" aria-hidden="true" />
          <div className="profile">
            <article className="profile-card profile--id" style={order(0)}>
              <p className="term-label">Identity</p>
              <div className="profile-person">
                <Avatar />
                <div>
                  <p className="whoami-name">Lezer90</p>
                  <a
                    className="whoami-handle"
                    href={site.github}
                    target="_blank"
                    rel="noreferrer"
                  >
                    @{site.handle}
                  </a>
                </div>
              </div>
            </article>

            <article className="profile-card profile--role" style={order(1)}>
              <p className="term-label">Role</p>
              <ul className="whoami-roles">
                {site.roles.map((role) => (
                  <li key={role}>{role}</li>
                ))}
              </ul>
            </article>

            <article className="profile-card profile--about" style={order(2)}>
              <p className="term-label">About</p>
              <p className="whoami-bio">{site.bio}</p>
              <ul className="profile-tags">
                {site.hobbies.map((hobby) => (
                  <li key={hobby}>{hobby}</li>
                ))}
              </ul>
            </article>

            <article className="profile-card profile--status" style={order(3)}>
              <p className="term-label">Status</p>
              <p className="whoami-bio profile-status">
                <span className="profile-live" aria-hidden="true" />
                {site.status}
              </p>
            </article>

            <article className="profile-card profile--time" style={order(4)}>
              <p className="term-label">My midnight → your clock</p>
              <LocalTime />
            </article>
          </div>
        </>
      ) : null}
    </section>
  );
}
