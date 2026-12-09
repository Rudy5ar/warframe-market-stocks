"use client";

import { useActionState } from "react";
import Link from "next/link";

import { requestPasswordReset, type AuthFormState } from "@/lib/auth/actions";

const INITIAL: AuthFormState = { error: null, message: null };

const fieldClass =
  "desk-interactive h-10 w-full border border-line-strong bg-void-inset px-3 text-sm text-platinum placeholder:text-platinum-faint hover:border-cyan/60 focus:border-cyan";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, INITIAL);

  return (
    <div className="bg-line-strong p-px wf-chamfer">
      <form action={formAction} className="flex flex-col gap-4 bg-void-raised p-6 wf-chamfer">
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
        {state.error ? <p className="text-sm text-red">{state.error}</p> : null}
        {state.message ? <p className="text-sm text-amber">{state.message}</p> : null}
        <button
          type="submit"
          disabled={pending}
          className="desk-interactive font-display min-h-10 bg-cyan px-4 text-xs font-bold tracking-wider text-void uppercase wf-chamfer-sm hover:bg-cyan-bright disabled:opacity-50"
        >
          {pending ? "Sending…" : "Send reset link"}
        </button>
        <p className="body-1">
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-cyan hover:underline">
            Back to sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
