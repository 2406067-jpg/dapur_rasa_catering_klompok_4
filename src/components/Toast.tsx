"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export type ToastTone = "success" | "error" | "info";
export type ToastItem = { id: string; message: string; tone: ToastTone };

type ToastContextValue = {
  showToast: (message: string, tone?: ToastTone) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

function toneClasses(tone: ToastTone) {
  if (tone === "success") return "border-emerald-200 bg-emerald-50 text-emerald-900";
  if (tone === "error") return "border-red-200 bg-red-50 text-red-800";
  return "border-stone-200 bg-white text-stone-800";
}

function toneIcon(tone: ToastTone) {
  if (tone === "success") return "✓";
  if (tone === "error") return "!";
  return "i";
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, tone: ToastTone = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setItems((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[70] flex w-[min(92vw,380px)] flex-col gap-2 no-print" aria-live="polite" aria-atomic="true">
        {items.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${toneClasses(t.tone)}`}
            role="status"
          >
            <span className={`mt-0.5 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full text-[11px] font-bold ${t.tone === "success" ? "bg-emerald-600 text-white" : t.tone === "error" ? "bg-red-600 text-white" : "bg-stone-700 text-white"}`}>
              {toneIcon(t.tone)}
            </span>
            <p className="flex-1 text-sm leading-relaxed">{t.message}</p>
            <button type="button" onClick={() => remove(t.id)} className="text-xs text-stone-500 hover:text-stone-800" aria-label="Tutup notifikasi">✕</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

const toastMessages: Record<string, { message: string; tone: ToastTone }> = {
  login: { message: "Login berhasil. Selamat datang!", tone: "success" },
  logout: { message: "Anda berhasil logout.", tone: "success" },
  registered: { message: "Pendaftaran berhasil. Silakan masuk.", tone: "success" },
  "order-created": { message: "Pesanan berhasil dibuat dan menunggu konfirmasi.", tone: "success" },
  "menu-saved": { message: "Data menu berhasil disimpan.", tone: "success" },
  "menu-deleted": { message: "Menu berhasil diproses (dihapus/nonaktif).", tone: "success" },
  "menu-toggled": { message: "Status aktif menu berhasil diperbarui.", tone: "success" },
  "dp-uploaded": { message: "Bukti DP berhasil diunggah.", tone: "success" },
  "order-deleted": { message: "Pesanan berhasil dihapus.", tone: "success" },
  forbidden: { message: "Akses ditolak. Silakan login dengan akun yang sesuai.", tone: "error" },
};

export function ToastFromQuery() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { showToast } = useToast();

  useEffect(() => {
    const key = searchParams.get("toast");
    if (!key) return;
    const entry = toastMessages[key];
    if (entry) showToast(entry.message, entry.tone);
    // clean up the query param without navigation noise
    const url = new URL(window.location.href);
    url.searchParams.delete("toast");
    window.history.replaceState({}, "", url.pathname + (url.search ? url.search : "") + url.hash);
  }, [searchParams, pathname, showToast]);

  return null;
}
