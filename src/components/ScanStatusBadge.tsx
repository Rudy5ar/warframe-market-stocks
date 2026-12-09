import type { ScanStatus } from "@/lib/supabase/database.types";

const STATUS_STYLES: Record<ScanStatus, string> = {
  idle: "border-line-strong bg-void-panel text-platinum-dim",
  running: "border-teal/40 bg-teal/12 text-teal",
  error: "border-red/50 bg-red/12 text-red",
};

const DOT_STYLES: Record<ScanStatus, string> = {
  idle: "bg-platinum-dim",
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
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold capitalize">
        <span className={`h-2 w-2 rounded-full ${DOT_STYLES[status]}`} aria-hidden />
        <span>{status}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-semibold tracking-wide uppercase ${STATUS_STYLES[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {status}
    </span>
  );
}
