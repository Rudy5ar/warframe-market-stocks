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
      className={`desk-interactive inline-flex h-7 items-center rounded border px-2.5 text-xs font-medium ${
        active
          ? "border-cyan/50 bg-void-panel text-platinum"
          : "border-transparent text-platinum-dim hover:bg-void-raised hover:text-platinum"
      }`}
    >
      {children}
    </Link>
  );
}
