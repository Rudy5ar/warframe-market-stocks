import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-start gap-4 rounded-lg border border-line bg-void-raised p-8">
      <p className="label-1">404 · Not Found</p>
      <h1 className="heading-1">Item not in the codex</h1>
      <p className="body-1">
        Nothing in the indexed Warframe.market catalog or your watchlist matches that slug. Search
        from the command bar or return to the live desk.
      </p>
      <Link
        href="/"
        className="desk-interactive mt-2 inline-flex min-h-10 items-center gap-2 rounded border border-gold bg-void-panel px-4 text-xs font-semibold text-gold hover:bg-gold/15"
      >
        <ArrowLeft size={14} strokeWidth={1.75} aria-hidden />
        Return to Workbench
      </Link>
    </div>
  );
}
