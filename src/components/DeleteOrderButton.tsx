"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import { deleteOwnOrderAction, adminDeleteOrderAction, type DeleteOrderState } from "@/app/actions/order";

const initial: DeleteOrderState = { ok: false, message: "" };

export function DeleteOrderButton({
  orderId,
  mode,
  orderCode,
  className = "btn btn-danger btn-sm",
  redirectTo,
}: {
  orderId: string;
  mode: "customer" | "admin";
  orderCode: string;
  className?: string;
  redirectTo?: string;
}) {
  const action = mode === "admin" ? adminDeleteOrderAction : deleteOwnOrderAction;
  const [state, formAction, pending] = useActionState(action, initial);
  const { showToast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!state.message) return;
    showToast(state.message, state.ok ? "success" : "error");
    if (state.ok) {
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    }
  }, [state, showToast, router, redirectTo]);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        const msg =
          mode === "admin"
            ? `Hapus pesanan ${orderCode}? Data pesanan dan itemnya akan dihapus dari database.`
            : `Hapus pesanan ${orderCode}? Pesanan yang belum di-ACC admin akan dihapus permanen.`;
        if (!window.confirm(msg)) e.preventDefault();
      }}
    >
      <input type="hidden" name="orderId" value={orderId} />
      <button type="submit" className={className} disabled={pending}>
        {pending ? "Menghapus..." : "Hapus Pesanan"}
      </button>
    </form>
  );
}
