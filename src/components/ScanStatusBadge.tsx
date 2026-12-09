import type { ScanStatus } from "@/lib/supabase/database.types";

const STATUS_STYLES: Record<ScanStatus, string> = {
  idle: "text-platinum-dim",
  running: "text-teal",
  error: "text-red",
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
      <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize">
        <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[status]}`} aria-hidden />
        <span>{status}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium capitalize ${STATUS_STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[status]}`} aria-hidden />
      {status}
    </span>
  );
}
