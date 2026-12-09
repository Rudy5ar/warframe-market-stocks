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
      <polygon
        points="10,2 54,2 62,10 62,54 54,62 10,62 2,54 2,10"
        fill="#0B111C"
        stroke="#324969"
        strokeWidth="2.5"
      />
      <path
        d="M32 11L48 27L32 53L16 27L32 11Z"
        fill="#101826"
        stroke="#52C4E8"
        strokeWidth="2.8"
        strokeLinejoin="miter"
      />
      <path
        d="M32 19L41 28L32 43L23 28L32 19Z"
        fill="#52C4E8"
        fillOpacity="0.2"
        stroke="#E8F0FA"
        strokeWidth="1.8"
      />
      <path d="M12 24L20 32L14 40" stroke="#DFC06C" strokeWidth="2" strokeLinecap="square" />
      <path d="M52 24L44 32L50 40" stroke="#DFC06C" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}
