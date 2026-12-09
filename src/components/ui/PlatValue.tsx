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
    <span className={`font-mono-num inline-flex items-center whitespace-nowrap ${className}`}>
      <span>
        {prefix}
        {rounded.toLocaleString("en-US")}
      </span>
      <span className="plat-pip" aria-hidden />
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
    <span className={`font-mono-num inline-flex items-center whitespace-nowrap ${className}`}>
      <span>{Math.round(value).toLocaleString("en-US")}</span>
      <span className="ducat-pip" aria-hidden />
      <span className="sr-only"> ducats</span>
    </span>
  );
}
