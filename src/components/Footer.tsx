import { Link } from "react-router-dom";
import { site } from "../data/site";
import { openArchTerminal } from "../lib/arch";
import { Reveal } from "./Reveal";
import { ArrowUpRight, GithubIcon } from "./Icons";

export function Footer() {
  return (
    <footer id="contact" className="relative border-t border-line bg-[#060708]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[320px] bg-[radial-gradient(ellipse_50%_100%_at_50%_0%,rgba(140,240,176,0.05),transparent_70%)]" />
      <div className="container-x relative py-20 md:py-28">
        <div className="grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <Reveal>
            <p className="label">[ contact ]</p>
            <h2 className="mt-6 font-display text-[clamp(2.6rem,6vw,5rem)] font-medium leading-[0.95] tracking-[-0.04em] text-ink">
              Have a problem
              <br />
              worth solving<span className="text-accent">.</span>
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-dim">
              Software, systems, server infrastructure, or something that needs to feel
              faster than it does. Bring the details.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={`mailto:${site.email}`} className="btn btn-primary">
                {site.email}
                <ArrowUpRight className="size-3.5" />
              </a>
              <a
                href={site.github}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-ghost"
              >
                <GithubIcon className="size-3.5" /> GitHub
              </a>
            </div>
          </Reveal>

          <Reveal delay={120} className="grid grid-cols-2 gap-8 sm:gap-12">
            <div>
              <p className="label-faint">Elsewhere</p>
              <ul className="mt-5 space-y-3.5">
                {[
                  { label: "GitHub", href: site.github, external: true },
                  { label: "Modrinth", href: site.modrinth, external: true },
                  { label: "Discord", href: site.discordUrl, external: true },
                ].map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="group inline-flex items-center gap-1.5 text-sm text-dim transition-colors hover:text-ink"
                    >
                      <span className="link-underline">{item.label}</span>
                      <ArrowUpRight className="size-3 text-faint transition-colors group-hover:text-accent" />
                    </a>
                  </li>
                ))}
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
            © {new Date().getFullYear()} Lezer90 · all systems nominal
          </p>

          <button
            type="button"
            onClick={openArchTerminal}
            title="Open a terminal"
            className="group inline-flex items-center gap-1.5 self-start font-mono text-[10px] tracking-[0.06em] text-faint/70 transition-colors hover:text-dim sm:self-auto"
          >
            <span className="text-faint/50">guest@arch ~ %</span>
            <span className="transition-colors group-hover:text-accent">arch</span>
            <span className="inline-block h-2.5 w-1.5 animate-pulse bg-accent/50" />
            <span className="sr-only">Open the hidden terminal</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
