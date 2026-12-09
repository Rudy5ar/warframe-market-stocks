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
    <span className={`font-mono-num inline-flex items-center gap-1 whitespace-nowrap ${className}`}>
      <span>
        {prefix}
        {rounded.toLocaleString("en-US")}
      </span>
      <svg
        width="12"
        height="12"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden
        className="shrink-0 opacity-90"
      >
        <polygon
          points="8,1.5 14,5 14,11 8,14.5 2,11 2,5"
          stroke="#DCE9FA"
          strokeWidth="1.4"
          fill="#DCE9FA"
          fillOpacity="0.14"
        />
        <polygon points="8,4.2 11.4,8 8,11.8 4.6,8" fill="#DCE9FA" />
      </svg>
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
    <span className={`font-mono-num inline-flex items-center gap-1 whitespace-nowrap ${className}`}>
      <span>{Math.round(value).toLocaleString("en-US")}</span>
      <svg
        width="12"
        height="12"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden
        className="shrink-0"
      >
        <path
          d="M8 1.5L13.5 8L8 14.5L2.5 8L8 1.5Z"
          stroke="#DFC06C"
          strokeWidth="1.4"
          fill="#DFC06C"
          fillOpacity="0.18"
        />
        <path d="M5.5 7.5L8 10L10.5 7.5" stroke="#DFC06C" strokeWidth="1.4" />
      </svg>
      <span className="sr-only"> ducats</span>
    </span>
  );
}
