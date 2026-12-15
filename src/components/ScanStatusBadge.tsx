import type { ScanStatus } from "@/lib/supabase/database.types";

const STATUS_STYLES: Record<ScanStatus, string> = {
  idle: "text-platinum-dim",
  running: "text-teal",
  error: "text-red",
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
      <span className={`text-xs font-medium capitalize ${STATUS_STYLES[status]}`}>
        {status}
      </span>
    );
  }

  return (
    <span className={`text-xs font-medium capitalize ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}
