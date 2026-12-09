"use client";

import { useActionState } from "react";

import { updatePassword, type AuthFormState } from "@/lib/auth/actions";

const INITIAL: AuthFormState = { error: null, message: null };

const fieldClass =
  "desk-interactive h-10 w-full border border-line-strong bg-void-inset px-3 text-sm text-platinum placeholder:text-platinum-faint hover:border-cyan/60 focus:border-cyan";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(updatePassword, INITIAL);

  return (
    <div className="bg-line-strong p-px wf-chamfer">
      <form action={formAction} className="flex flex-col gap-4 bg-void-raised p-6 wf-chamfer">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-platinum-dim">
          New password
          <input
            className={fieldClass}
            type="password"
            name="password"
            autoComplete="new-password"
            minLength={10}
            required
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-platinum-dim">
          Confirm new password
          <input
            className={fieldClass}
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            minLength={10}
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
          {pending ? "Saving…" : "Update password"}
        </button>
      </form>
    </div>
  );
}
