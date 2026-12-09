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
      className={`desk-interactive font-display inline-flex min-h-9 items-center px-3 py-1 text-xs font-bold tracking-wider uppercase wf-chamfer-sm ${
        active
          ? "bg-cyan text-void"
          : "border border-line-strong bg-void-inset text-platinum-dim hover:border-cyan hover:text-cyan"
      }`}
    >
      {children}
    </Link>
  );
}
