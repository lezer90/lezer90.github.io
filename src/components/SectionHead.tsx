type SectionHeadProps = {
  index: string;
  label: string;
  meta?: string;
};

export function SectionHead({ index, label, meta }: SectionHeadProps) {
  return (
    <div className="group relative border-t border-line pt-5">
      <div className="flex items-end justify-between gap-6">
        <p className="label">
          <span className="text-accent">[{index}]</span>
          <span className="mx-2 text-faint">—</span>
          {label}
        </p>
        {meta && <p className="label-faint hidden text-right sm:block">{meta}</p>}
      </div>
      <span className="absolute left-0 top-0 h-px w-0 bg-accent transition-[width] duration-700 group-hover:w-full" />
      <span className="absolute -top-[3px] left-0 size-[5px] rotate-45 bg-accent/70 transition-transform duration-500 group-hover:translate-x-[calc(100%+0px)]" />
    </div>
  );
}
