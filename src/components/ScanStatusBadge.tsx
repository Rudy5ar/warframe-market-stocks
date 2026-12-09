import type { ScanStatus } from "@/lib/supabase/database.types";

const STATUS_STYLES: Record<ScanStatus, string> = {
  idle: "border-line-strong bg-void-panel text-platinum-dim",
  running: "border-teal/50 bg-teal/12 text-teal",
  error: "border-red/50 bg-red/12 text-red",
};

const DOT_STYLES: Record<ScanStatus, string> = {
  idle: "bg-cyan",
  running: "bg-teal",
  error: "bg-red",
};

export function ScanStatusBadge({
  status,
  compact = false,
}: {
  status: ScanStatus;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <span className="font-display inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase">
        <span className={`h-1.5 w-1.5 rotate-45 ${DOT_STYLES[status]}`} aria-hidden />
        <span>{status}</span>
      </span>
    );
  }

  return (
    <span
      className={`font-display inline-flex items-center gap-1.5 border px-2 py-0.5 text-xs font-bold tracking-wider uppercase ${STATUS_STYLES[status]}`}
    >
      <span className="h-1.5 w-1.5 rotate-45 bg-current" aria-hidden />
      {status}
    </span>
  );
}
