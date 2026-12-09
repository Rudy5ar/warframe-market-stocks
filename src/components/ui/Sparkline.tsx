export function Sparkline({
  values,
  className = "h-8 w-28 text-teal",
}: {
  values: Array<number | null>;
  className?: string;
}) {
  const nums = values.filter((value): value is number => value !== null && Number.isFinite(value));
  if (nums.length < 2) return null;

  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const span = max - min || 1;
  const width = 120;
  const height = 34;
  const padX = 3;
  const padY = 4;

  const pts = nums.map((value, index) => {
    const x = padX + (index / (nums.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (value - min) / span) * (height - padY * 2);
    return { x, y };
  });

  const d = pts
    .map((pt, index) => `${index === 0 ? "M" : "L"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ");
  const last = pts[pts.length - 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden fill="none">
      <path d={d} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r="2.25" fill="currentColor" />
    </svg>
  );
}
