export function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className="shrink-0"
    >
      <rect
        x="0.75"
        y="0.75"
        width="22.5"
        height="22.5"
        rx="4"
        fill="#18181B"
        stroke="#2E2E35"
        strokeWidth="1.5"
      />
      <path d="M12 5.5L17.5 12L12 18.5L6.5 12L12 5.5Z" stroke="#D8B35A" strokeWidth="1.6" />
      <rect x="10.75" y="10.75" width="2.5" height="2.5" transform="rotate(45 12 12)" fill="#D8B35A" />
    </svg>
  );
}
