import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg bg-line-strong p-px wf-chamfer">
      <div className="flex flex-col items-start gap-4 bg-void-raised p-8 wf-chamfer">
        <p className="label-1 text-cyan">404 · Codex Entry Missing</p>
        <h1 className="heading-1">No matching signal</h1>
        <p className="body-1">
          Nothing in the indexed Warframe.market PC catalog or your watchlist matches that slug.
          Search from the telemetry bar or return to the Orbiter Desk.
        </p>
        <Link
          href="/"
          className="desk-interactive mt-2 inline-flex min-h-10 items-center gap-2 bg-cyan px-4 text-xs font-bold tracking-wider text-void uppercase wf-chamfer-sm hover:bg-cyan-bright"
        >
          <ArrowLeft size={14} strokeWidth={1.75} aria-hidden />
          Return to Desk
        </Link>
      </div>
    </div>
  );
}
