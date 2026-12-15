import type { ReactNode } from "react";

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded border border-line/70 bg-void-raised px-6 py-8 text-sm text-platinum-dim">
      {children}
    </div>
  );
}
