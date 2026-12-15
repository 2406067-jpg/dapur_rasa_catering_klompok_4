"use client";
import { useActionState, useEffect } from "react";
import { uploadDpForOrderAction, type OrderActionState } from "@/app/actions/order";
import { useToast } from "@/components/Toast";
import { useRouter } from "next/navigation";

const initial: OrderActionState = { ok: false, message: "" };

export function DpUploadForm({ orderId }: { orderId: string }) {
  const [state, formAction, pending] = useActionState(uploadDpForOrderAction, initial);
  const { showToast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (state.message) {
      showToast(state.message, state.ok ? "success" : "error");
      if (state.ok) router.refresh();
    }
  }, [state, showToast, router]);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <input name="dpProof" type="file" accept="image/png,image/jpeg,image/webp" className="input text-sm file:mr-3 file:rounded-md file:border-0 file:bg-amber-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-amber-800" required />
      {state.message && (
        <p className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-600"}`}>{state.message}</p>
      )}
      <button type="submit" className="btn btn-outline btn-sm" disabled={pending}>{pending ? "Mengunggah..." : "Unggah Bukti DP"}</button>
    </form>
  );
}
