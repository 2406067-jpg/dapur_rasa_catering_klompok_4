"use client";

import { useFormStatus } from "react-dom";

export function AdminDeleteMenuButton({ hasOrders }: { hasOrders: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="btn btn-danger btn-sm"
      disabled={pending}
      onClick={(e) => {
        const msg = hasOrders
          ? "Menu ini sudah pernah dipesan. Tindakan ini akan menonaktifkannya agar histori pesanan aman. Lanjutkan?"
          : "Hapus menu ini secara permanen?";
        if (!window.confirm(msg)) e.preventDefault();
      }}
    >
      {pending ? "Memproses..." : hasOrders ? "Hapus (nonaktifkan)" : "Hapus"}
    </button>
  );
}
