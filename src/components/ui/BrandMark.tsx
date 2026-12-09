export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <rect width="64" height="64" rx="12" fill="#0E1522" />
      <rect x="2" y="2" width="60" height="60" rx="10" stroke="#334663" strokeWidth="2.2" />
      <path
        d="M32 12L47 28L32 52L17 28L32 12Z"
        fill="#131C2C"
        stroke="#5BB3D6"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M32 20L40 28.5L32 42L24 28.5L32 20Z"
        fill="#5BB3D6"
        fillOpacity="0.18"
        stroke="#E9EFF7"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M13 26L20 32L14 38"
        stroke="#D9BB6C"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M51 26L44 32L50 38"
        stroke="#D9BB6C"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
