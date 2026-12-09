import Link from "next/link";
import { LogIn } from "lucide-react";

export function SignInHint({ next, children }: { next: string; children: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-line bg-void-raised px-6 py-5">
      <p className="body-1">Sign in {children}</p>
      <Link
        href={`/login?next=${encodeURIComponent(next)}`}
        className="desk-interactive inline-flex min-h-10 items-center gap-2 rounded bg-cyan px-4 text-xs font-semibold text-void hover:bg-cyan-bright"
      >
        <LogIn size={14} strokeWidth={1.75} aria-hidden />
        Sign in
      </Link>
    </div>
  );
}
