"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";

export function LogoutButton({
  className = "btn btn-outline btn-sm",
  label = "Logout",
  redirectTo = "/login",
}: {
  className?: string;
  label?: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("logout failed");
      showToast("Logout berhasil. Sampai jumpa!", "success");
    } catch {
      showToast("Logout diproses, mengalihkan...", "info");
    } finally {
      const url = redirectTo.includes("?") ? `${redirectTo}&toast=logout` : `${redirectTo}?toast=logout`;
      router.push(url);
      router.refresh();
      setLoading(false);
    }
  }

  return (
    <button type="button" onClick={handleLogout} className={className} disabled={loading} aria-label="Logout">
      {loading ? "Keluar..." : label}
    </button>
  );
}
