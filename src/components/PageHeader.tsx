import type { ReactNode } from "react";
import { GlitchText } from "./GlitchText";
import { Kinetic } from "./Kinetic";
import { Reveal } from "./Reveal";

type PageHeaderProps = {
  path: string;
  title: string;
  lede: string;
  meta?: string;
  children?: ReactNode;
};

export function PageHeader({ path, title, lede, meta, children }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-line pt-28 md:pt-36">
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-70" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 diagonal-slats opacity-40"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-10 top-16 hidden select-none md:block"
        aria-hidden="true"
      >
        <p className="ghost-type text-[16rem] leading-none">{path.replace("~/", "")}</p>
      </div>

      <div className="container-x relative pb-14 md:pb-20">
        <Reveal>
          <div className="flex items-center justify-between border-b border-line/60 pb-4">
            <p className="label text-accent">
              <span className="mr-2 text-faint">$</span>
              {path}
            </p>
            {meta && <p className="label-faint hidden sm:block">{meta}</p>}
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint sm:hidden">
              {meta}
            </p>
          </div>

          <Kinetic x={26} rot={0.8} skew={-0.35} className="origin-left">
            <h1 className="mt-8 font-display text-[clamp(3.2rem,9vw,7.5rem)] font-medium leading-[0.88] tracking-[-0.055em] text-ink">
              <GlitchText text={title} />
              <span className="text-accent">.</span>
            </h1>
          </Kinetic>

          <div className="mt-10 flex max-w-4xl flex-col gap-6 border-t border-line pt-6 md:flex-row md:items-start md:justify-between md:gap-12">
            <p className="max-w-2xl border-l border-accent/40 pl-4 text-[15px] leading-relaxed text-dim sm:text-[16px]">
              {lede}
            </p>
            {children && <div className="shrink-0">{children}</div>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
