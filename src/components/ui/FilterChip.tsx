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
      className={`desk-interactive inline-flex min-h-9 items-center rounded px-3 py-1 text-xs font-medium ${
        active
          ? "bg-void-panel text-cyan"
          : "bg-void-inset text-platinum-dim hover:bg-void-panel/70 hover:text-platinum"
      }`}
    >
      {children}
    </Link>
  );
}
