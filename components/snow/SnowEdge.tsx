// Two points give the true top edge even inside a tilted, scaled or clipped card.
export function SnowEdge({ inset = 20 }: { inset?: number }) {
  return (
    <span
      data-snow-edge=""
      aria-hidden="true"
      className="pointer-events-none absolute top-0 h-0"
      style={{ insetInline: inset }}
    >
      <i className="absolute left-0" />
      <i className="absolute right-0" />
    </span>
  );
}
