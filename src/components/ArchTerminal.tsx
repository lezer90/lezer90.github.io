import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { ARCH_EVENT } from "../lib/arch";
import { getLenis } from "../lib/lenis";
import { ArrowUpRight } from "./Icons";

type Tone = "plain" | "accent" | "dim" | "error";

type Line = {
  text: string;
  tone: Tone;
};

const ARCH_LOGO = [
  "                   -`",
  "                  .o+`",
  "                 `ooo/",
  "                `+oooo:",
  "               `+oooooo:",
  "               -+oooooo+:",
  "             `/:-:++oooo+:",
  "            `/++++/+++++++:",
  "           `/++++++++++++++:",
  "          `/+++ooooooooooooo/`",
  "         ./ooosssso++osssssso+`",
  "        .oossssso-````/ossssss+`",
  "       -osssssso.      :ssssssso.",
  "      :osssssss/        osssso+++.",
  "     /ossssssss/        +ssssooo/-",
  "   `/ossssso+/:-        -:/+osssso+-",
  "  `+sso+:-`                 `.-/+oso:",
  " `++:.                           `-/+/",
  " .`                                 `/",
].join("\n");

const INFO = [
  ["OS", "Arch Linux x86_64"],
  ["Host", "custom desktop"],
  ["Kernel", "6.12.4-arch1-1"],
  ["Shell", "zsh 5.9"],
  ["WM", "Wayland — custom shell"],
  ["Terminal", "alacritty"],
  ["Editor", "neovim"],
  ["Packages", "1427 (pacman)"],
  ["Uptime", "6 years, 4 months"],
  ["Memory", "6.1 GiB / 32 GiB"],
];

const BOOT_LINES: Line[] = [
  { text: "[ session restored · type `help` for commands ]", tone: "dim" },
];

const TONE_CLASS: Record<Tone, string> = {
  plain: "text-ink",
  accent: "text-accent",
  dim: "text-faint",
  error: "text-[#ff9b9b]",
};

function resolveCommand(raw: string): { lines: Line[]; close?: boolean; clear?: boolean } {
  const cmd = raw.trim().toLowerCase();

  if (!cmd) return { lines: [] };

  if (cmd === "clear") return { lines: [], clear: true };
  if (cmd === "exit" || cmd === "logout") {
    return { lines: [{ text: "connection to arch closed.", tone: "dim" }], close: true };
  }

  if (cmd === "help") {
    return {
      lines: [
        { text: "available commands:", tone: "plain" },
        { text: "  whoami     identity", tone: "dim" },
        { text: "  neofetch   system information", tone: "dim" },
        { text: "  stack      languages and tools", tone: "dim" },
        { text: "  ls         list sections", tone: "dim" },
        { text: "  cat        read a file", tone: "dim" },
        { text: "  pacman     package manager", tone: "dim" },
        { text: "  arch       ...", tone: "dim" },
        { text: "  clear      clear the buffer", tone: "dim" },
        { text: "  exit       close the session", tone: "dim" },
      ],
    };
  }

  if (cmd === "whoami") return { lines: [{ text: "lezer90", tone: "accent" }] };

  if (cmd === "arch" || cmd === "i use arch") {
    return {
      lines: [
        { text: "I use Arch, btw.", tone: "accent" },
        { text: "  — declared on every install, twice.", tone: "dim" },
      ],
    };
  }

  if (cmd === "neofetch") {
    return { lines: [{ text: "you are looking at it. scroll up.", tone: "dim" }] };
  }

  if (cmd === "uname -a" || cmd === "uname") {
    return {
      lines: [
        {
          text: "Linux arch 6.12.4-arch1-1 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux",
          tone: "plain",
        },
      ],
    };
  }

  if (cmd === "stack") {
    return {
      lines: [
        { text: "rust · typescript · java · gtk4 · react · wayland", tone: "plain" },
      ],
    };
  }

  if (cmd === "ls" || cmd === "ls -la") {
    return {
      lines: [
        { text: "about/   apps/   minecraft/   dotfiles/   README.md", tone: "plain" },
      ],
    };
  }

  if (cmd === "cat readme.md" || cmd === "cat readme") {
    return {
      lines: [
        { text: "Build fast. Measure twice. Keep it maintainable.", tone: "plain" },
        { text: "the rest is in /apps and /minecraft.", tone: "dim" },
      ],
    };
  }

  if (cmd.startsWith("pacman")) {
    return {
      lines: [
        { text: ":: Synchronising package databases...", tone: "dim" },
        { text: " core is up to date", tone: "plain" },
        { text: " extra is up to date", tone: "plain" },
        { text: ":: Starting full system upgrade...", tone: "dim" },
        { text: " there is nothing to do", tone: "accent" },
      ],
    };
  }

  if (cmd.startsWith("sudo")) {
    return {
      lines: [
        {
          text: "lezer90 is not in the sudoers file. This incident has been reported.",
          tone: "error",
        },
      ],
    };
  }

  if (cmd.startsWith("rm -rf")) {
    return { lines: [{ text: "nice try.", tone: "error" }] };
  }

  if (cmd === "vim" || cmd === "nvim") {
    return {
      lines: [
        { text: "opening neovim...", tone: "dim" },
        { text: "press :q to exit. good luck.", tone: "plain" },
      ],
    };
  }

  return {
    lines: [
      { text: `zsh: command not found: ${raw.trim().split(/\s+/)[0]}`, tone: "error" },
    ],
  };
}

export function ArchTerminal() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>(BOOT_LINES);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(ARCH_EVENT, onOpen);

    let buffer = "";
    let resetTimer = 0;

    const onKey = (event: globalThis.KeyboardEvent) => {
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
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.length !== 1) return;

      buffer = (buffer + event.key.toLowerCase()).slice(-4);
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        buffer = "";
      }, 1400);

      if (buffer === "arch") {
        buffer = "";
        setOpen(true);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(ARCH_EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(resetTimer);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    getLenis()?.stop();
    const timer = window.setTimeout(() => inputRef.current?.focus(), 220);
    return () => {
      document.body.style.overflow = previous;
      getLenis()?.start();
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, open]);

  const run = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      const result = resolveCommand(trimmed);
      setHistory((prev) => [...prev, trimmed]);
      setHistoryIndex(null);
      setValue("");

      if (result.clear) {
        setLines([]);
        return;
      }

      setLines((prev) => [
        ...prev,
        { text: `lezer90@arch ~ % ${trimmed}`, tone: "dim" },
        ...result.lines,
      ]);

      if (result.close) {
        window.setTimeout(() => setOpen(false), 420);
      }
    },
    [],
  );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    run(value);
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!history.length) return;
      const next =
        historyIndex === null
          ? history.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setValue(history[next] ?? "");
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex === null) return;
      const next = historyIndex + 1;
      if (next >= history.length) {
        setHistoryIndex(null);
        setValue("");
      } else {
        setHistoryIndex(next);
        setValue(history[next] ?? "");
      }
    }
  };

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md overlay-in sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="arch-title"
        className="term-in flex max-h-[88svh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-[#2a3833] bg-[#080b0a] shadow-[0_30px_120px_-20px_rgba(0,0,0,0.9),0_0_0_1px_rgba(140,240,176,0.06)]"
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
      >
        <div className="flex items-center justify-between border-b border-[#1a211e] bg-[#0d1210] px-4 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
            <span className="size-2.5 rounded-full bg-[#febc2e]" />
            <span className="size-2.5 rounded-full bg-[#28c840]" />
          </div>
          <span
            id="arch-title"
            className="font-mono text-[10px] tracking-[0.18em] text-[#6e7a73]"
          >
            guest@arch: ~ — zsh
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6e7a73] transition-colors hover:text-ink"
          >
            esc
          </button>
        </div>

        <div
          ref={scrollRef}
          className="term-scroll min-h-0 flex-1 overflow-y-auto p-4 font-mono text-[12px] leading-relaxed sm:p-6 sm:text-[12.5px]"
          onClick={() => {
            if (window.getSelection()?.toString()) return;
            inputRef.current?.focus();
          }}
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
            <pre
              aria-hidden="true"
              className="shrink-0 select-none text-[7.5px] leading-[1.08] text-[#1793d1] sm:text-[9px] lg:text-[10px]"
            >
              {ARCH_LOGO}
            </pre>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-accent">
                lezer90<span className="text-faint">@</span>arch
              </p>
              <p className="mt-1 text-faint">
                {"─".repeat(31)}
              </p>
              <dl className="mt-3 space-y-1">
                {INFO.map(([key, val]) => (
                  <div key={key} className="flex gap-3">
                    <dt className="w-[5.2rem] shrink-0 text-accent-deep">{key}</dt>
                    <dd className="min-w-0 text-[#c6cec8]">{val}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-accent">I use Arch, btw.</p>
            </div>
          </div>

          <div className="mt-6 border-t border-[#18201d] pt-4">
            <div aria-live="polite" className="space-y-1">
              {lines.map((line, index) => (
                <p
                  key={`${index}-${line.text}`}
                  className={`whitespace-pre-wrap break-words ${TONE_CLASS[line.tone]}`}
                >
                  {line.text}
                </p>
              ))}
            </div>

            <form onSubmit={onSubmit} className="mt-3 flex items-center gap-2">
              <span className="shrink-0 text-accent">lezer90@arch</span>
              <span className="shrink-0 text-faint">~ %</span>
              <input
                ref={inputRef}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={onInputKeyDown}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                aria-label="Terminal command"
                className="min-w-0 flex-1 border-none bg-transparent font-mono text-[12px] text-ink caret-accent outline-none sm:text-[12.5px]"
              />
              <span className="hidden shrink-0 font-mono text-[10px] text-faint sm:inline">
                ↵ run
              </span>
            </form>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1a211e] bg-[#0b100e] px-4 py-2.5 font-mono text-[10px] tracking-[0.08em] text-[#5d6a63]">
          <span>type `help` · esc to close</span>
          <a
            href="https://archlinux.org"
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 transition-colors hover:text-accent"
          >
            archlinux.org <ArrowUpRight className="size-3" />
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
}
