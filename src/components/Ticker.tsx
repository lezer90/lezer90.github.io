import { Fragment } from "react";

export function Ticker({ items, label }: { items: string[]; label: string }) {
  const reel = Array.from({ length: 3 }, (_, copy) =>
    items.map((item, index) => ({ item, key: `${copy}-${index}` })),
  ).flat();

  return (
    <div className="ticker">
      <div className="ticker-track" aria-hidden="true">
        {reel.map(({ item, key }) => (
          <Fragment key={key}>
            <span className="ticker-item">{item}</span>
            <span className="ticker-sep" aria-hidden="true">
              ✦
            </span>
          </Fragment>
        ))}
      </div>
      <span className="visually-hidden-live">{label}</span>
    </div>
  );
}
