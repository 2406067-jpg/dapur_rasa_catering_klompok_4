"use client";

import { useActionState, useEffect } from "react";
import { registerAction, type ActionState } from "@/app/actions/auth";
import { useToast } from "@/components/Toast";

const initial: ActionState = { ok: false, message: "" };

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initial);
  const { showToast } = useToast();

  useEffect(() => {
    if (state.message && !state.ok) showToast(state.message, "error");
  }, [state, showToast]);

  return (
    <form action={formAction} className="space-y-4">
      {state.message && !state.ok && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{state.message}</div>
      )}
      <div>
        <label className="label" htmlFor="name">Nama lengkap</label>
        <input className="input" id="name" name="name" required placeholder="Nama Anda" />
        {state.fieldErrors?.name && <p className="field-error">{state.fieldErrors.name[0]}</p>}
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" required placeholder="nama@email.com" autoComplete="email" />
        {state.fieldErrors?.email && <p className="field-error">{state.fieldErrors.email[0]}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="phone">No. HP (opsional)</label>
          <input className="input" id="phone" name="phone" placeholder="08xxxxxxxxxx" />
          {state.fieldErrors?.phone && <p className="field-error">{state.fieldErrors.phone[0]}</p>}
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input className="input" id="password" name="password" type="password" required minLength={6} placeholder="Min. 6 karakter" autoComplete="new-password" />
          {state.fieldErrors?.password && <p className="field-error">{state.fieldErrors.password[0]}</p>}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="address">Alamat (opsional)</label>
        <textarea className="input" id="address" name="address" rows={2} placeholder="Alamat pengiriman default" />
        {state.fieldErrors?.address && <p className="field-error">{state.fieldErrors.address[0]}</p>}
      </div>
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Mendaftarkan..." : "Daftar & Masuk"}
      </button>
    </form>
  );
}
