import Link from "next/link";
import { LogIn } from "lucide-react";

export function SignInHint({ next, children }: { next: string; children: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-void-raised px-6 py-6">
      <p className="body-1">Sign in {children}</p>
      <Link
        href={`/login?next=${encodeURIComponent(next)}`}
        className="desk-interactive inline-flex min-h-10 items-center gap-2 rounded border border-gold bg-void-panel px-4 text-xs font-semibold text-gold hover:bg-gold/15"
      >
        <LogIn size={14} strokeWidth={1.75} aria-hidden />
        Sign in
      </Link>
    </div>
  );
}
