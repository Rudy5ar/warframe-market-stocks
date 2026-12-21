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
        fill="#161C26"
        stroke="#2A3548"
        strokeWidth="1.5"
      />
      <path d="M12 5.5L17.5 12L12 18.5L6.5 12L12 5.5Z" stroke="#6EA8D8" strokeWidth="1.6" />
      <rect x="10.75" y="10.75" width="2.5" height="2.5" transform="rotate(45 12 12)" fill="#6EA8D8" />
    </svg>
  );
}
