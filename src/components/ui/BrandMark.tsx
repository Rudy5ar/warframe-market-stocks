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
      <rect width="64" height="64" rx="12" fill="#161716" />
      <rect x="2" y="2" width="60" height="60" rx="10" stroke="#464B48" strokeWidth="2.5" />
      <path
        d="M32 10L51 32L32 54L13 32L32 10Z"
        fill="#111211"
        stroke="#D2B068"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M32 20L42 32L32 44L22 32L32 20Z"
        fill="#D2B068"
        fillOpacity="0.2"
        stroke="#E6C882"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M32 27L37 32L32 37L27 32L32 27Z" fill="#F1EDE4" />
    </svg>
  );
}
