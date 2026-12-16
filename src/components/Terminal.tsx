import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { site } from "../data/site";
import { WORLD_APPROACH, approachTrack } from "../lib/camera";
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
  AsteriskIcon,
  BlocksIcon,
  CheckIcon,
  CopyIcon,
  CubeIcon,
  DiscordIcon,
  GithubIcon,
  MailIcon,
  ModrinthIcon,
  ShapesIcon,
} from "./Icons";
import { SPARK_BURST } from "./Sparks";

/** Where the camera's approach starts and finishes typing the opening command. */
const TYPE_FROM = 0.5;
const TYPE_TO = 0.97;

/** The glyph the accent tile cycles through, the way a sticker would. */
const TILE_GLYPHS = [AsteriskIcon, ShapesIcon, CubeIcon, BlocksIcon];

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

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

export function useCopy() {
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

type Burst = { x: number; y: number; w: number; h: number; command: string };

/**
 * One terminal window and the profile it explodes into.
 *
 * The window holds one shell line and nothing else. As the camera nears this
 * stop, `approach` rises and the command types itself in; running it breaks the
 * window apart — the bar, the shell line and the body fly off as three shards,
 * a spray of sparks leaves the same point, and the profile lands in the space
 * the window gave up. The tour is released afterwards, so there is nothing to
 * close.
 */
export function Terminal({
  boot = "whoami",
  onRun,
}: {
  boot?: string;
  onRun?: (command: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState(0);
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [burst, setBurst] = useState<Burst | null>(null);
  const [glyph, setGlyph] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  // Types the command in as the camera approaches, and un-types it when the
  // visitor scrolls back, so the ghost is a read-out of how close the stop is
  // rather than a one-shot animation. Driven by the tour's proximity report — no
  // rAF of its own, so an idle page stays idle.
  useEffect(() => {
    const apply = () => {
      if (approachTrack.id !== "whoami") return;
      const near = clamp01((approachTrack.value - TYPE_FROM) / (TYPE_TO - TYPE_FROM));
      const next = Math.round(near * boot.length);
      setTyped((shown) => (shown === next ? shown : next));
    };
    apply();
    window.addEventListener(WORLD_APPROACH, apply);
    return () => window.removeEventListener(WORLD_APPROACH, apply);
  }, [boot]);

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

  // The shards are a burst, not a state: they are gone once they have flown.
  useEffect(() => {
    if (!burst) return;
    const timer = window.setTimeout(() => setBurst(null), 900);
    return () => window.clearTimeout(timer);
  }, [burst]);

  const run = useCallback(
    (raw: string) => {
      const command = raw.trim().toLowerCase().split(/\s+/)[0];
      if (!command) return;

      onRun?.(command);
      if (command === "whoami") {
        // Measured before the render takes the window out of the page: the
        // shards start exactly where it stood, so the shell reads as the thing
        // that came apart rather than as a new layer fading in.
        const box = rootRef.current?.getBoundingClientRect();
        if (box) {
          setBurst({
            x: box.left,
            y: box.top,
            w: box.width,
            h: box.height,
            command,
          });
          window.dispatchEvent(
            new CustomEvent(SPARK_BURST, {
              detail: {
                x: box.left + box.width / 2,
                y: box.top + box.height / 2,
                count: 44,
              },
            }),
          );
        }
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
    // Open, the window is gone: there is no shell line left to type into.
    if (open) return;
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

  const Glyph = TILE_GLYPHS[glyph];

  return (
    <section
      className="term-stop"
      data-open={open || undefined}
      ref={rootRef}
      tabIndex={open ? -1 : 0}
      aria-label={open ? "Profile" : "Terminal — run whoami"}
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
          <span className="terminal-tab">guest@lezerium-arch:~</span>
          <span className="terminal-mode" aria-hidden="true">
            bash
          </span>
        </div>

        <p className="terminal-line">
          <span className="terminal-ps1">
            guest@lezerium-arch:<i>~</i>
            <b>$</b>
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

      {burst ? (
        <div
          className="term-burst"
          style={{ left: burst.x, top: burst.y, width: burst.w, height: burst.h }}
          aria-hidden="true"
        >
          <span className="term-shard term-shard--bar">
            <i />
            <i />
            <i />
          </span>
          <span className="term-shard term-shard--line">
            guest@lezerium-arch:~$ {burst.command}
          </span>
          <span className="term-shard term-shard--body" />
        </div>
      ) : null}

      {open ? (
        <div className="profile">
          <article className="profile-card profile--id" style={order(0)}>
            <p className="term-label">Identity</p>
            <div className="profile-person">
              <Avatar />
              <div className="profile-id">
                <p className="whoami-name">Lezer90</p>
                <a
                  className="whoami-handle"
                  href={site.github}
                  target="_blank"
                  rel="noreferrer"
                >
                  @{site.handle}
                  <ArrowUpRight className="identity-arrow" />
                </a>
              </div>
            </div>
          </article>

          <button
            type="button"
            className="profile-card profile--shape"
            style={order(1)}
            aria-label="Next symbol"
            onClick={() => setGlyph((value) => (value + 1) % TILE_GLYPHS.length)}
          >
            <span className="tile-glyph">
              <Glyph className="size-8" />
            </span>
          </button>

          <article className="profile-card profile--role" style={order(2)}>
            <p className="term-label">Role</p>
            <ul className="whoami-roles">
              {site.roles.map((role) => (
                <li key={role}>{role}</li>
              ))}
            </ul>
          </article>

          <article className="profile-card profile--about" style={order(3)}>
            <p className="whoami-bio">
              {site.bio.split("Rust").map((part, index) =>
                index === 0 ? (
                  part
                ) : (
                  <span key={index}>
                    <em className="serif-accent">Rust</em>
                    {part}
                  </span>
                ),
              )}
            </p>
            <ul className="profile-tags">
              {site.hobbies.map((hobby) => (
                <li key={hobby}>{hobby}</li>
              ))}
            </ul>
          </article>

          <article className="profile-card profile--status" style={order(4)}>
            <p className="term-label">Status</p>
            <p className="profile-status">
              <span className="profile-live" aria-hidden="true" />
              {site.status}
            </p>
          </article>

          <article className="profile-card profile--time" style={order(5)}>
            <p className="term-label">My midnight → your clock</p>
            <LocalTime />
          </article>
        </div>
      ) : null}
    </section>
  );
}
