"use client";

import { useActionState, useEffect } from "react";
import { loginAction, type ActionState } from "@/app/actions/auth";
import { useToast } from "@/components/Toast";

const initial: ActionState = { ok: false, message: "" };

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initial);
  const { showToast } = useToast();

  useEffect(() => {
    if (state.message && !state.ok) showToast(state.message, "error");
  }, [state, showToast]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      {state.message && !state.ok && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{state.message}</div>
      )}
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" required placeholder="nama@email.com" autoComplete="email" />
        {state.fieldErrors?.email && <p className="field-error">{state.fieldErrors.email[0]}</p>}
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input className="input" id="password" name="password" type="password" required placeholder="Masukkan password" autoComplete="current-password" />
        {state.fieldErrors?.password && <p className="field-error">{state.fieldErrors.password[0]}</p>}
      </div>
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Memproses..." : "Masuk"}
      </button>
    </form>
  );
}
