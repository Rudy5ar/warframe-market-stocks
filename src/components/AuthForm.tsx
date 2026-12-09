"use client";

import { useActionState } from "react";
import Link from "next/link";

import { signIn, signUp, type AuthFormState } from "@/lib/auth/actions";

const INITIAL: AuthFormState = { error: null, message: null };

const fieldClass =
  "desk-interactive h-10 w-full border border-line-strong bg-void-inset px-3 text-sm text-platinum placeholder:text-platinum-faint hover:border-cyan/60 focus:border-cyan";

export function AuthForm({
  mode,
  next,
  showSignupLink = true,
}: {
  mode: "login" | "signup";
  next: string;
  showSignupLink?: boolean;
}) {
  const action = mode === "login" ? signIn : signUp;
  const [state, formAction, pending] = useActionState(action, INITIAL);
  const otherHref =
    mode === "login"
      ? `/signup?next=${encodeURIComponent(next)}`
      : `/login?next=${encodeURIComponent(next)}`;

  return (
    <div className="bg-line-strong p-px wf-chamfer">
      <form action={formAction} className="flex flex-col gap-4 bg-void-raised p-6 wf-chamfer">
        <input type="hidden" name="next" value={next} />
        <label className="flex flex-col gap-1.5 text-sm font-medium text-platinum-dim">
          Email
          <input
            className={fieldClass}
            type="email"
            name="email"
            autoComplete="email"
            required
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-platinum-dim">
          <span className="flex items-center justify-between">
            <span>Password</span>
            {mode === "login" ? (
              <Link
                href="/forgot-password"
                className="desk-interactive caption-1 font-medium hover:text-cyan"
              >
                Forgot password?
              </Link>
            ) : null}
          </span>
          <input
            className={fieldClass}
            type="password"
            name="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "signup" ? 10 : 1}
            required
          />
        </label>
        {state.error ? <p className="text-sm text-red">{state.error}</p> : null}
        {state.message ? <p className="text-sm text-amber">{state.message}</p> : null}
        <button
          type="submit"
          disabled={pending}
          className="desk-interactive font-display min-h-10 bg-cyan px-4 text-xs font-bold tracking-wider text-void uppercase wf-chamfer-sm hover:bg-cyan-bright disabled:opacity-50"
        >
          {pending ? "Working…" : mode === "login" ? "Sign in" : "Create account"}
        </button>
        {mode === "signup" || showSignupLink ? (
          <p className="body-1">
            {mode === "login" ? "No account yet?" : "Already have one?"}{" "}
            <Link href={otherHref} className="font-semibold text-cyan hover:underline">
              {mode === "login" ? "Create one" : "Sign in"}
            </Link>
          </p>
        ) : null}
      </form>
    </div>
  );
}
