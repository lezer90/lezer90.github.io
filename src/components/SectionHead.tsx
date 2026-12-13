type SectionHeadProps = {
  index: string;
  label: string;
  meta?: string;
};

export function SectionHead({ index, label, meta }: SectionHeadProps) {
  return (
    <div className="flex items-end justify-between gap-6 border-t border-line pt-5">
      <p className="label">
        <span className="text-accent">[{index}]</span>
        <span className="mx-2 text-faint">—</span>
        {label}
      </p>
      {meta && <p className="label-faint hidden text-right sm:block">{meta}</p>}
    </div>
  );
}
