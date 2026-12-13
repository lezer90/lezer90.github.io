import { Link } from "react-router-dom";
import { ArrowUpRight } from "./Icons";
import { Magnetic } from "./Magnetic";

type NextPageProps = {
  label: string;
  title: string;
  href: string;
  note?: string;
};

export function NextPage({ label, title, href, note }: NextPageProps) {
  return (
    <Link
      to={href}
      className="row-sweep group relative flex items-end justify-between gap-8 overflow-hidden border-t border-line py-10 transition-colors hover:border-bright md:py-12"
    >
      <span
        className="ghost-type pointer-events-none absolute -right-2 -top-3 hidden text-[7rem] opacity-60 md:block"
        aria-hidden="true"
      >
        next
      </span>
      <div className="relative">
        <p className="label">
          <span className="text-faint">[ next ]</span>
          <span className="mx-2 text-faint">—</span>
          {label}
        </p>
        <p className="mt-3 font-display text-3xl tracking-tight text-ink transition-colors group-hover:text-accent sm:text-4xl">
          {title}
        </p>
        {note && (
          <p className="mt-2 max-w-md text-sm leading-relaxed text-dim">{note}</p>
        )}
      </div>
      <Magnetic strength={0.3} scale={1.06}>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-line text-dim transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-[#061009] sm:size-14">
          <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:rotate-45" />
        </span>
      </Magnetic>
    </Link>
  );
}
