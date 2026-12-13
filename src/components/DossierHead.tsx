type DossierHeadProps = {
  index: string;
  title: string;
  note?: string;
};

/** Editorial running head: big number, rule, title, and a margin note. */
export function DossierHead({ index, title, note }: DossierHeadProps) {
  return (
    <div className="dossier-head">
      <span className="dossier-index">{index}</span>
      <span className="dossier-rule" aria-hidden="true" />
      <h2 className="dossier-title">{title}</h2>
      {note && <span className="dossier-note">{note}</span>}
    </div>
  );
}
