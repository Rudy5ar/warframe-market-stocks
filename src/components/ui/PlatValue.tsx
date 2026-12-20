export function PlatValue({
  value,
  signed = false,
  className = "",
}: {
  value: number | null | undefined;
  signed?: boolean;
  className?: string;
}) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return <span className={`font-mono-num text-platinum-faint ${className}`}>—</span>;
  }

  const rounded = Math.round(value);
  const prefix = signed && rounded > 0 ? "+" : "";

  return (
    <span className={`font-mono-num whitespace-nowrap ${className}`}>
      {prefix}
      {rounded.toLocaleString("en-US")}
      <span className="ml-0.5 text-[0.8em] font-normal opacity-60">p</span>
      <span className="sr-only"> platinum</span>
    </span>
  );
}

export function DucatValue({
  value,
  className = "",
}: {
  value: number | null | undefined;
  className?: string;
}) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return <span className={`font-mono-num text-platinum-faint ${className}`}>—</span>;
  }

  return (
    <span className={`font-mono-num whitespace-nowrap ${className}`}>
      {Math.round(value).toLocaleString("en-US")}
      <span className="ml-0.5 text-[0.8em] font-normal opacity-60">d</span>
      <span className="sr-only"> ducats</span>
    </span>
  );
}
