import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { site } from "../data/site";
import { getLenis } from "../lib/lenis";
import { GithubIcon, ModrinthIcon, MenuIcon, CloseIcon, ArrowUpRight } from "./Icons";

export function Nav() {
  const { pathname } = useLocation();
  const current = pathname !== "/" ? pathname.replace(/\/+$/, "") : "/";
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let frame = 0;
    const render = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 16);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, y / max) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    getLenis()?.stop();
    return () => {
      document.body.style.overflow = previous;
      getLenis()?.start();
    };
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[70] -translate-y-24 rounded-full bg-accent px-4 py-2 font-mono text-xs text-[#061009] transition-transform focus:translate-y-0"
      >
        skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled || open
            ? "border-b border-line bg-base/85 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="container-x flex h-16 items-center justify-between gap-6">
          <Link
            to="/"
            className="group flex items-center gap-2 font-mono text-[13px] tracking-tight"
            aria-label="lezer90yt — home"
          >
            <span className="text-faint transition-colors group-hover:text-accent">~/</span>
            <span className="font-medium text-ink">{site.handle}</span>
            <span className="hidden size-[5px] rounded-full bg-accent/80 sm:block" />
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            {site.nav.map((item) => {
              const active = current === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-baseline gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                    active ? "text-ink" : "text-dim hover:text-ink"
                  }`}
                >
                  <span
                    className={`text-[9px] transition-colors ${
                      active ? "text-accent" : "text-faint group-hover:text-dim"
                    }`}
                  >
                    {item.index}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="mr-2 hidden items-center gap-2 lg:flex">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                open to work
              </span>
            </span>

            <a
              href={site.github}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="GitHub"
              className="flex size-9 items-center justify-center rounded-full border border-transparent text-dim transition-colors hover:border-line hover:bg-raised hover:text-ink"
            >
              <GithubIcon className="size-[15px]" />
            </a>
            <a
              href={site.modrinth}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Modrinth"
              className="hidden size-9 items-center justify-center rounded-full border border-transparent text-dim transition-colors hover:border-line hover:bg-raised hover:text-ink sm:flex"
            >
              <ModrinthIcon className="size-[15px]" />
            </a>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="-mr-2 flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-raised md:hidden"
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <div
          ref={barRef}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px origin-left bg-accent/70"
        />
      </header>

      <div
        id="mobile-menu"
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-x-0 top-16 z-40 origin-top border-b border-line bg-base/95 backdrop-blur-xl transition-[opacity,transform] duration-300 md:hidden ${
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <nav className="container-x flex flex-col gap-1 py-6" aria-label="Mobile">
          {site.nav.map((item) => {
            const active = current === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={active ? "page" : undefined}
                className="group flex items-center justify-between border-b border-line/70 py-4 last:border-none"
              >
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-[10px] text-faint">{item.index}</span>
                  <span
                    className={`font-display text-2xl tracking-tight ${
                      active ? "text-accent" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </span>
                </span>
                <ArrowUpRight className="size-4 text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            );
          })}
          <div className="mt-5 flex items-center gap-3">
            <a
              href={site.github}
              target="_blank"
              rel="noreferrer noopener"
              className="btn btn-ghost flex-1"
            >
              <GithubIcon className="size-3.5" /> GitHub
            </a>
            <a
              href={site.modrinth}
              target="_blank"
              rel="noreferrer noopener"
              className="btn btn-ghost flex-1"
            >
              <ModrinthIcon className="size-3.5" /> Modrinth
            </a>
          </div>
        </nav>
      </div>
    </>
  );
}
