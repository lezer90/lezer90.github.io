import { useState } from "react";
import { Link } from "react-router-dom";
import { site } from "../data/site";
import { openArchTerminal } from "../lib/arch";
import { ArrowUpRight, GithubIcon } from "./Icons";import { Kinetic } from "./Kinetic";
import { Magnetic } from "./Magnetic";
import { Reveal } from "./Reveal";

export function Footer() {
  const [copied, setCopied] = useState(false);

  const copyDiscord = async () => {
    try {
      await navigator.clipboard.writeText(site.discord);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer id="contact" className="relative overflow-hidden border-t border-line bg-[#060708]/90">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[320px] bg-[radial-gradient(ellipse_50%_100%_at_50%_0%,rgba(140,240,176,0.05),transparent_70%)]" />
      <div className="pointer-events-none absolute -bottom-16 right-0 select-none opacity-60" aria-hidden="true">
        <p className="ghost-type text-[26vw] leading-none">90</p>
      </div>

      <div className="container-x relative py-20 md:py-28">
        <div className="grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <Reveal>
            <p className="label flex items-center gap-2">
              <span className="inline-flex size-1.5 rounded-full bg-accent" />
              [ contact · channel open ]
            </p>
            <Kinetic x={-14} rot={-0.4}>
              <h2 className="mt-6 font-display text-[clamp(2.6rem,6vw,5rem)] font-medium leading-[0.95] tracking-[-0.04em] text-ink">
                Have a problem
                <br />
                worth solving<span className="text-accent">.</span>
              </h2>
            </Kinetic>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-dim">
              Software, systems, server infrastructure, or something that needs to feel
              faster than it does. Bring the details.
            </p>

            <div className="mt-8 flex flex-wrap items-start gap-3">
              <Magnetic>
                <a href={`mailto:${site.email}`} className="btn btn-primary">
                  {site.email}
                  <ArrowUpRight className="size-3.5" />
                </a>
              </Magnetic>
              <Magnetic>
                <a
                  href={site.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-ghost"
                >
                  <GithubIcon className="size-3.5" /> GitHub
                </a>
              </Magnetic>
            </div>

            <p className="mt-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-faint">
              <span className="text-accent/80">//</span>{" "}
              {site.emailPlaceholder
                ? "placeholder address — set yours in src/data/site.ts"
                : "direct line"}
            </p>
          </Reveal>

          <Reveal delay={120} className="grid grid-cols-2 gap-8 sm:gap-12">
            <div>
              <p className="label-faint">Elsewhere</p>
              <ul className="mt-5 space-y-3.5">
                <li>
                  <a
                    href={site.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group inline-flex items-center gap-1.5 text-sm text-dim transition-colors hover:text-ink"
                  >
                    <span className="link-underline">GitHub</span>
                    <ArrowUpRight className="size-3 text-faint transition-colors group-hover:text-accent" />
                  </a>
                </li>
                <li>
                  <a
                    href={site.modrinth}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group inline-flex items-center gap-1.5 text-sm text-dim transition-colors hover:text-ink"
                  >
                    <span className="link-underline">Modrinth</span>
                    <ArrowUpRight className="size-3 text-faint transition-colors group-hover:text-accent" />
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={copyDiscord}
                    className="group inline-flex items-center gap-1.5 text-left text-sm text-dim transition-colors hover:text-ink"
                  >
                    <span className="link-underline">
                      Discord <span className="font-mono text-[11px] text-faint">/ {site.discord}</span>
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-accent opacity-0 transition-opacity group-hover:opacity-100">
                      {copied ? "copied" : "copy"}
                    </span>
                  </button>
                </li>
                <li>
                  <a
                    href={`mailto:${site.email}`}
                    className="text-sm text-dim transition-colors hover:text-ink"
                  >
                    <span className="link-underline">Email</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="label-faint">Index</p>
              <ul className="mt-5 space-y-3.5">
                {site.nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      className="group inline-flex items-baseline gap-2 text-sm text-dim transition-colors hover:text-ink"
                    >
                      <span className="font-mono text-[9px] text-faint">{item.index}</span>
                      <span className="link-underline capitalize">{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <div className="mt-20 flex flex-col gap-5 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
            © {new Date().getFullYear()} {site.name} · all systems nominal
          </p>

          <button
            type="button"
            onClick={openArchTerminal}
            title="Open a terminal"
            className="group inline-flex items-center gap-1.5 self-start font-mono text-[10px] tracking-[0.06em] text-faint transition-colors hover:text-dim sm:self-auto"
          >
            <span className="text-faint">guest@arch ~ %</span>
            <span className="transition-colors group-hover:text-accent">arch</span>
            <span className="inline-block h-2.5 w-1.5 animate-pulse bg-accent/50" />
            <span className="sr-only">Open the hidden terminal</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
