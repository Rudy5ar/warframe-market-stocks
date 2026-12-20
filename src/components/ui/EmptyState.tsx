import type { ReactNode } from "react";

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded border border-line bg-void-raised px-4 py-6 text-xs text-platinum-dim">
      {children}
    </div>
  );
}
