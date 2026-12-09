import type { ReactNode } from "react";

export function TableShell({
  children,
  minWidth = "720px",
}: {
  children: ReactNode;
  minWidth?: string;
}) {
  return (
    <div className="scroll-thin max-h-[72vh] overflow-auto border border-line-strong bg-void-raised">
      <table className="w-full border-collapse text-sm" style={{ minWidth }}>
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
      className={`label-1 sticky top-0 z-[1] border-b border-line-strong bg-void-inset px-4 py-3 ${
        align === "right" ? "text-right" : "text-left"
      } ${className}`}
    >
      {children}
    </th>
  );
}

export function Tr({ children }: { children: ReactNode }) {
  return (
    <tr className="desk-row border-b border-line/80 last:border-b-0 hover:bg-void-panel/75">
      {children}
    </tr>
  );
}
