import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { openArchTerminal } from "../lib/arch";

type Entry = {
  kind: "cmd" | "out";
  text: string;
  tone?: "plain" | "dim" | "accent" | "error";
};

const INITIAL: Entry[] = [
  { kind: "cmd", text: "whoami" },
  { kind: "out", text: "lezer90 — developer, systems tinkerer", tone: "plain" },
  { kind: "cmd", text: "cat focus.txt" },
  { kind: "out", text: "native tooling · web applications · game systems", tone: "dim" },
  { kind: "cmd", text: "uptime" },
  { kind: "out", text: "up 6 years, 4 months · load 0.12 0.08 0.03", tone: "dim" },
];

const TONE: Record<string, string> = {
  plain: "text-ink",
  dim: "text-faint",
  accent: "text-accent",
  error: "text-[#ff9b9b]",
};

export function Terminal() {
  const [entries, setEntries] = useState<Entry[]>(INITIAL);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  const run = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;

    const lower = cmd.toLowerCase();
    const next: Entry[] = [{ kind: "cmd", text: cmd }];

    if (lower === "clear") {
      setEntries([]);
      setValue("");
      setHistory((prev) => [...prev, cmd]);
      return;
    }

    if (lower === "help") {
      next.push(
        { kind: "out", text: "whoami · stack · status · ls · cat", tone: "dim" },
        { kind: "out", text: "neofetch · arch · clear · sudo", tone: "dim" },
      );
    } else if (lower === "whoami") {
      next.push({ kind: "out", text: "lezer90 — developer, systems tinkerer", tone: "plain" });
    } else if (lower === "stack") {
      next.push({
        kind: "out",
        text: "rust · typescript · java · gtk4 · react · wayland",
        tone: "plain",
      });
    } else if (lower === "status") {
      next.push(
        { kind: "out", text: "building aether · maintaining coresmp", tone: "plain" },
        { kind: "out", text: "open to interesting problems", tone: "dim" },
      );
    } else if (lower === "ls") {
      next.push({
        kind: "out",
        text: "about/  apps/  minecraft/  contact/  README.md",
        tone: "plain",
      });
    } else if (lower.startsWith("cat")) {
      next.push({
        kind: "out",
        text: "Build fast. Measure twice. Keep it maintainable.",
        tone: "plain",
      });
    } else if (lower === "neofetch" || lower === "arch") {
      next.push({ kind: "out", text: "opening full session...", tone: "accent" });
      window.setTimeout(openArchTerminal, 320);
    } else if (lower.startsWith("sudo")) {
      next.push({
        kind: "out",
        text: "lezer90 is not in the sudoers file. This incident has been reported.",
        tone: "error",
      });
    } else if (lower.startsWith("rm -rf")) {
      next.push({ kind: "out", text: "nice try.", tone: "error" });
    } else {
      next.push({ kind: "out", text: `zsh: command not found: ${cmd.split(/\s+/)[0]}`, tone: "error" });
    }

    setEntries((prev) => [...prev.slice(-40), ...next]);
    setHistory((prev) => [...prev, cmd]);
    setCursor(null);
    setValue("");
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    run(value);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!history.length) return;
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setValue(history[next] ?? "");
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (cursor === null) return;
      const next = cursor + 1;
      if (next >= history.length) {
        setCursor(null);
        setValue("");
      } else {
        setCursor(next);
        setValue(history[next] ?? "");
      }
    }
  };

  return (
    <div className="group relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-accent/[0.035] blur-2xl transition-opacity duration-700 group-hover:opacity-100 sm:-inset-6"
      />
      <div className="panel overflow-hidden rounded-xl shadow-[0_24px_70px_-30px_rgba(0,0,0,0.9)] transition-colors duration-500 hover:border-bright">
        <div className="flex items-center justify-between border-b border-line bg-raised/60 px-4 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2 rounded-full bg-[#3a4642]" />
            <span className="size-2 rounded-full bg-[#3a4642]" />
            <span className="size-2 rounded-full bg-[#3a4642]" />
          </div>
          <span className="font-mono text-[10px] tracking-[0.18em] text-faint">
            guest@arch: ~
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
            zsh
          </span>
        </div>

        <div
          ref={scrollRef}
          className="term-scroll h-[300px] cursor-text overflow-y-auto p-4 font-mono text-[12px] leading-[1.75] sm:h-[320px] sm:text-[12.5px]"
          onClick={() => {
            if (window.getSelection()?.toString()) return;
            inputRef.current?.focus();
          }}
        >
          <div aria-live="polite" className="space-y-0.5">
            {entries.map((entry, index) => {
              if (entry.kind === "cmd") {
                return (
                  <p key={index} className="break-words">
                    <span className="text-accent">guest@arch</span>
                    <span className="text-faint"> ~ % </span>
                    <span className="text-ink">{entry.text}</span>
                  </p>
                );
              }
              return (
                <p
                  key={index}
                  className={`whitespace-pre-wrap break-words ${TONE[entry.tone ?? "plain"]}`}
                >
                  {entry.text}
                </p>
              );
            })}
          </div>

          <form onSubmit={onSubmit} className="mt-1 flex flex-wrap items-center gap-x-2">
            <span className="shrink-0 text-accent">guest@arch</span>
            <span className="shrink-0 text-faint">~ %</span>
            <span className="relative min-w-[7rem] flex-1">
              <input
                ref={inputRef}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={onKeyDown}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                aria-label="Terminal input"
                className="w-full border-none bg-transparent font-mono text-[12px] text-ink caret-accent outline-none sm:text-[12.5px]"
              />
              {!value && (
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-1 text-faint/60">
                  type a command
                  <span className="inline-block h-[1.05em] w-[0.5em] translate-y-[0.1em] bg-faint/60 motion-safe:animate-pulse" />
                </span>
              )}
            </span>
          </form>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line bg-raised/40 px-4 py-2 font-mono text-[10px] tracking-[0.04em] text-faint">
          <span className="truncate">try: help · stack · arch</span>
          <span className="hidden shrink-0 sm:inline">UTF-8 · 80×24</span>
        </div>
      </div>
    </div>
  );
}
