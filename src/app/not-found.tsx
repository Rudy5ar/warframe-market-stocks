import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-start gap-4 rounded-md border border-line-strong bg-void-raised p-8">
      <p className="label-1 text-cyan">404 · Not found</p>
      <h1 className="heading-1">Item not found</h1>
      <p className="body-1">
        Nothing in the Warframe.market PC catalog or your watchlist matches that slug. Search from
        the header or return to the desk.
      </p>
      <Link
        href="/"
        className="desk-interactive mt-2 inline-flex min-h-10 items-center gap-2 rounded bg-cyan px-4 text-xs font-semibold text-void hover:bg-cyan-bright"
      >
        <ArrowLeft size={14} strokeWidth={1.75} aria-hidden />
        Return to Desk
      </Link>
    </div>
  );
}
