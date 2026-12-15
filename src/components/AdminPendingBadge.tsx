"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type Props = {
  initialCount: number;
  className?: string;
};

export function AdminPendingBadge({ initialCount, className = "" }: Props) {
  const [count, setCount] = useState(initialCount);
  const pathname = usePathname();

  useEffect(() => {
    setCount(initialCount);
  }, [initialCount, pathname]);

  useEffect(() => {
    let cancelled = false;

    const fetchCount = async () => {
      try {
        const res = await fetch("/api/orders/pending-count", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { count?: number };
        if (!cancelled && typeof data.count === "number") setCount(data.count);
      } catch {
        // ignore transient sync errors
      }
    };

    fetchCount();
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") fetchCount();
    }, 15000);

    const onFocus = () => fetchCount();
    const onVisibility = () => {
      if (document.visibilityState === "visible") fetchCount();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  if (count <= 0) return null;

  return (
    <span
      className={`inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-sm ring-2 ring-white ${className}`}
      aria-label={`${count} pesanan menunggu konfirmasi`}
      title={`${count} pesanan menunggu konfirmasi`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
