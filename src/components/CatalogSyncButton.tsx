"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

import { scanItemChunk } from "@/lib/dashboard/actions";

const CHUNK_SIZE = 10;

export function CatalogSyncButton({
  label,
  urlNames,
}: {
  label: string;
  urlNames: string[];
}) {
  const router = useRouter();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failedCount, setFailedCount] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const syncing = progress !== null;
  const pct = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  async function handleSync() {
    setFailedCount(0);
    setNotice(null);
    setProgress({ done: 0, total: urlNames.length });

    let failures = 0;
    for (let i = 0; i < urlNames.length; i += CHUNK_SIZE) {
      const chunk = urlNames.slice(i, i + CHUNK_SIZE);
      try {
        const result = await scanItemChunk(chunk);
        const authFailure = result.failed.find((msg) => /sign in|owner access/i.test(msg));
        if (authFailure) {
          setNotice(authFailure);
          setProgress(null);
          return;
        }
        failures += result.failed.length;
      } catch {
        failures += chunk.length;
      }
      setFailedCount(failures);
      setProgress({ done: Math.min(i + chunk.length, urlNames.length), total: urlNames.length });
    }

    setProgress(null);
    router.refresh();
  }

  if (syncing) {
    return (
      <div className="flex items-center gap-2" role="status" aria-label={`Syncing ${label}: ${pct}%`}>
        <RefreshCw size={13} strokeWidth={1.75} className="animate-spin text-cyan" aria-hidden />
        <div className="h-1.5 w-24 overflow-hidden border border-line-strong bg-void-inset">
          <div className="h-full bg-cyan" style={{ width: `${pct}%` }} />
        </div>
        <span className="font-mono-num text-xs font-semibold text-cyan">{pct}%</span>
        <span className="font-mono-num caption-1">
          {progress.done}/{progress.total}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {notice ? <span className="text-xs text-amber">{notice}</span> : null}
      {failedCount > 0 ? <span className="text-xs text-amber">{failedCount} failed</span> : null}
      <button
        type="button"
        onClick={handleSync}
        disabled={urlNames.length === 0}
        className="desk-interactive font-display inline-flex min-h-9 items-center gap-1.5 border border-line-strong bg-void-raised px-3 py-1.5 text-xs font-bold tracking-wider text-platinum-dim uppercase hover:border-cyan hover:text-cyan disabled:opacity-50"
      >
        <RefreshCw size={13} strokeWidth={1.75} aria-hidden />
        Sync {label} ({urlNames.length})
      </button>
    </div>
  );
}
