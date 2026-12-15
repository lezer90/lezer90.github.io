import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { openArchTerminal } from "../lib/arch";
import { site } from "../data/site";

type Line = { kind: "cmd" | "out"; text: string; tone?: "plain" | "dim" | "accent" | "error" };

const CAIRO = "Africa/Cairo";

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
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return (
    Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second")) -
    date.getTime()
  );
}

function zonedMidnight(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const guess = Date.UTC(get("year"), get("month") - 1, get("day"), 0, 0, 0);
  return new Date(guess - offsetMs(new Date(guess), timeZone));
}

function clock(date: Date, timeZone?: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
}

const TONE: Record<NonNullable<Line["tone"]>, string> = {
  plain: "text-ink",
  dim: "text-dim",
  accent: "text-accent",
  error: "text-[#ff9b9b]",
};

const HINTS = ["help", "ls", "open apps", "open minecraft", "time", "arch", "clear"];

/**
 * Terminal-first command layer. It sits at the bottom of every route as a real
 * command line: type `help`, `ls`, `open apps`, `time`, `arch`. The rest of the site
 * stays a normal, scrollable dossier so nothing depends on typing.
 */
export function CommandDock() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [lines, setLines] = useState<Line[]>([
    { kind: "out", text: "session ready. type `help`, or press `/` from anywhere.", tone: "dim" },
  ]);
  const [now, setNow] = useState(() => new Date());
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const deviceTz = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC",
    [],
  );

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, open]);

  // `/` anywhere jumps into the command bar, unless the reader is already
  // typing in a field. Escape leaves it. This is the site's one shortcut.
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "/") {
        event.preventDefault();
        setOpen(true);
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  const run = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const [head, ...rest] = cmd.toLowerCase().split(/\s+/);
    const arg = rest.join(" ");
    const out: Line[] = [{ kind: "cmd", text: cmd }];

    const nav = (name: string) => {
      if (name === "home" || name === "index" || name === "/") go("/");
      else if (name.startsWith("app")) go("/apps");
      else if (name.startsWith("mine") || name === "mc") go("/minecraft");
      else out.push({ kind: "out", text: `no route: ${name}`, tone: "error" });
    };

    if (head === "clear") {
      setLines([]);
      setValue("");
      return;
    } else if (head === "help") {
      out.push(
        { kind: "out", text: "ls ............ list routes", tone: "dim" },
        { kind: "out", text: "open <apps|minecraft|home>   navigate", tone: "dim" },
        { kind: "out", text: "time .......... your clock vs cairo", tone: "dim" },
        { kind: "out", text: "whoami · contact · arch · clear", tone: "dim" },
      );
    } else if (head === "ls" || head === "dir") {
      out.push({ kind: "out", text: "01 index/   02 apps/   03 minecraft/   04 contact", tone: "plain" });
    } else if (head === "open" || head === "cd" || head === "go") {
      nav(arg || "home");
    } else if (["home", "apps", "minecraft", "mc"].includes(head)) {
      nav(head);
    } else if (head === "whoami") {
      out.push(
        { kind: "out", text: "lezer90 — lezer90yt · cairo, eg", tone: "plain" },
        { kind: "out", text: "arch on wayland · rust · typescript · java", tone: "dim" },
      );
    } else if (head === "time") {
      out.push({
        kind: "out",
        text: `you ${clock(now)} · cairo ${clock(now, CAIRO)}`,
        tone: "plain",
      });
      out.push({
        kind: "out",
        text: `my 12:00 AM = your ${clock(zonedMidnight(now, CAIRO), deviceTz)}`,
        tone: "accent",
      });
    } else if (head === "contact" || head === "email") {
      out.push({ kind: "out", text: site.email, tone: "accent" });
      out.push({ kind: "out", text: "discord: lezer90yt (copy, no invite)", tone: "dim" });
    } else if (head === "arch" || head === "neofetch" || head === "sudo") {
      out.push({ kind: "out", text: "opening full session…", tone: "accent" });
      window.setTimeout(openArchTerminal, 300);
    } else if (head === "rm") {
      out.push({ kind: "out", text: "read-only filesystem. nice try.", tone: "error" });
    } else {
      out.push({ kind: "out", text: `zsh: command not found: ${head}`, tone: "error" });
    }

    setLines((prev) => [...prev.slice(-60), ...out]);
    setValue("");
    setOpen(true);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    run(value);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      const last = [...lines].reverse().find((l) => l.kind === "cmd");
      if (last) setValue(last.text);
    }
  };

  const routeLabel = pathname === "/" ? "~" : `~${pathname.replace(/\/+$/, "")}`;

  return (
    <div className="cmd-dock" data-open={open}>
      {open && (
        <div className="cmd-log" ref={logRef} role="log" aria-live="polite" aria-label="Terminal output">
          {lines.map((line, i) =>
            line.kind === "cmd" ? (
              <p key={i} className="cmd-line">
                <span className="text-accent">lezer90@arch</span>
                <span className="text-faint"> ~ % </span>
                <span className="text-ink">{line.text}</span>
              </p>
            ) : (
              <p key={i} className={`cmd-line ${TONE[line.tone ?? "plain"]}`}>
                {line.text}
              </p>
            ),
          )}
        </div>
      )}

      <form className="cmd-bar" onSubmit={onSubmit}>
        <button
          type="button"
          className="cmd-chevron"
          aria-expanded={open}
          aria-label={open ? "Collapse terminal output" : "Expand terminal output"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "▾" : "▸"}
        </button>
        <label className="sr-only" htmlFor="cmd-input">
          Terminal command
        </label>
        <span className="cmd-user" aria-hidden="true">
          lezer90@arch
        </span>
        <span className="cmd-path" aria-hidden="true">
          {routeLabel} %
        </span>
        <input
          id="cmd-input"
          ref={inputRef}
          className="cmd-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setOpen(true)}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          placeholder="help"
          aria-describedby="cmd-hints"
        />
        <span className="cmd-kbd" aria-hidden="true">
          /
        </span>
        <span className="cmd-hints-desktop" id="cmd-hints">
          {HINTS.slice(0, 4).map((hint) => (
            <button
              key={hint}
              type="button"
              className="cmd-hint"
              onClick={() => {
                setValue("");
                run(hint);
              }}
            >
              {hint}
            </button>
          ))}
        </span>
        <span className="cmd-clock" aria-hidden="true">
          {clock(now, CAIRO)} <span className="text-faint">cairo</span>
        </span>
      </form>
    </div>
  );
}
