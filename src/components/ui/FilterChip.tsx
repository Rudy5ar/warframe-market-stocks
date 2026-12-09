import Link from "next/link";
import type { ReactNode } from "react";

export function FilterChip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`desk-interactive inline-flex min-h-9 items-center rounded border px-3 py-1 text-xs font-semibold ${
        active
          ? "border-cyan/60 bg-void-panel text-cyan"
          : "border-line bg-void-inset text-platinum-dim hover:border-line-strong hover:text-platinum"
      }`}
    >
      {children}
    </Link>
  );
}
