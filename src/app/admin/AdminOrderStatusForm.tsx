"use client";

import { useActionState } from "react";
import { useEffect, useState } from "react";
import { ORDER_STATUSES, STATUS_LABEL } from "@/lib/config";
import { useToast } from "@/components/Toast";

type State = { ok: boolean; message: string };

async function updateStatusClientAction(_prev: State, formData: FormData): Promise<State> {
  const res = await fetch("/api/orders/status", {
    method: "POST",
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, message: data.message || "Gagal memperbarui status." };
  return { ok: true, message: data.message || "Status berhasil diperbarui." };
}

export function AdminOrderStatusForm({ orderId, currentStatus }: { orderId: string; currentStatus: string }) {
  const { showToast } = useToast();
  const idx = ORDER_STATUSES.indexOf(currentStatus as typeof ORDER_STATUSES[number]);
  const nextOptions = ORDER_STATUSES.filter((_, i) => i >= idx);
  const [selected, setSelected] = useState(currentStatus);
  const [state, formAction, pending] = useActionState(updateStatusClientAction, { ok: false, message: "" });

  useEffect(() => {
    if (state.ok) {
      showToast(state.message, "success");
      window.setTimeout(() => window.location.reload(), 700);
    } else if (state.message) {
      showToast(state.message, "error");
    }
  }, [state.ok, state.message, showToast]);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (selected === currentStatus) {
      e.preventDefault();
      return;
    }
    const label = STATUS_LABEL[selected as keyof typeof STATUS_LABEL] || selected;
    const ok = window.confirm(`Ubah status pesanan menjadi "${label}"?`);
    if (!ok) e.preventDefault();
  }

  return (
    <form action={formAction} onSubmit={onSubmit} className="space-y-1">
      <input type="hidden" name="orderId" value={orderId} />
      <div className="flex items-center gap-2">
        <select name="status" value={selected} onChange={(e) => setSelected(e.target.value)} className="input !py-1.5 !text-xs min-w-[170px]" disabled={pending}>
          {nextOptions.map((s) => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-outline btn-sm" disabled={pending || selected === currentStatus}>
          {pending ? "..." : "Update"}
        </button>
      </div>
      {state.message && <p className={`text-[11px] ${state.ok ? "text-emerald-700" : "text-red-600"}`}>{state.message}</p>}
    </form>
  );
}
