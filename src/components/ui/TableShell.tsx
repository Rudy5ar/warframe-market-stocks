import type { ReactNode } from "react";

export function TableShell({
  children,
  minWidth = "700px",
}: {
  children: ReactNode;
  minWidth?: string;
}) {
  return (
    <div className="scroll-thin overflow-x-auto rounded border border-line bg-void-raised">
      <table className="w-full border-collapse text-[13px]" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  align = "left",
  className = "",
}: {
  children?: ReactNode;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <th
      className={`border-b border-line bg-rail px-3 py-2 text-xs font-medium text-platinum-faint ${
        align === "right" ? "text-right" : "text-left"
      } ${className}`}
    >
      {children}
    </th>
  );
}

export function Tr({ children }: { children: ReactNode }) {
  return (
    <tr className="desk-row border-b border-line/60 last:border-b-0 hover:bg-void-panel/60">
      {children}
    </tr>
  );
}
