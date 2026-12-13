import type { ReactNode } from "react";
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
    <section className="relative overflow-hidden border-b border-line pt-32 md:pt-40">
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-60" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 hero-glow" aria-hidden="true" />
      <div className="container-x relative pb-14 md:pb-20">
        <Reveal>
          <div className="flex items-center justify-between">
            <p className="label text-accent">
              <span className="mr-2 text-faint">$</span>
              {path}
            </p>
            {meta && <p className="label-faint hidden sm:block">{meta}</p>}
          </div>

          <h1 className="mt-8 font-display text-[clamp(3.2rem,9vw,7.5rem)] font-medium leading-[0.88] tracking-[-0.055em] text-ink">
            {title}
            <span className="text-accent">.</span>
          </h1>

          <div className="mt-10 flex max-w-4xl flex-col gap-6 border-t border-line pt-6 md:flex-row md:items-start md:justify-between md:gap-12">
            <p className="max-w-2xl text-[15px] leading-relaxed text-dim sm:text-base">{lede}</p>
            {children && <div className="shrink-0">{children}</div>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
