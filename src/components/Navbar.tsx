import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/config";
import { LogoutButton } from "@/components/LogoutButton";
import { prisma } from "@/lib/prisma";
import { AdminPendingBadge } from "@/components/AdminPendingBadge";

export async function Navbar() {
  const user = await getCurrentUser();
  const pendingCount = user?.role === "ADMIN"
    ? await prisma.orders.count({ where: { status: "MENUNGGU_KONFIRMASI" } })
    : 0;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#e7e2da] bg-[#faf8f5]/95 backdrop-blur">
      <div className="container-shell flex flex-wrap items-center justify-between gap-3 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-700 text-sm font-bold text-white">DR</span>
          <div className="leading-tight">
            <div className="font-display text-lg font-bold text-stone-900">{APP_NAME}</div>
            <div className="text-[11px] text-stone-500">Pesan katering harian & acara</div>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-2 text-sm ml-auto">
          <Link href="/" className="rounded-lg px-3 py-2 text-stone-700 hover:bg-stone-100">Katalog</Link>
          {user?.role === "CUSTOMER" && (
            <>
              <Link href="/checkout" className="rounded-lg px-3 py-2 text-stone-700 hover:bg-stone-100">Keranjang & Checkout</Link>
              <Link href="/orders" className="rounded-lg px-3 py-2 text-stone-700 hover:bg-stone-100">Pesanan Saya</Link>
            </>
          )}
          {user?.role === "ADMIN" && (
            <>
              <Link href="/admin" className="relative rounded-lg px-3 py-2 text-stone-700 hover:bg-stone-100 inline-flex items-center gap-2">
                <span>Dashboard Admin</span>
                <AdminPendingBadge initialCount={pendingCount} />
              </Link>
              <Link href="/admin/production" className="rounded-lg px-3 py-2 text-stone-700 hover:bg-stone-100">Rekap Produksi</Link>
            </>
          )}
          {!user ? (
            <>
              <Link href="/login" className="btn btn-outline btn-sm">Masuk</Link>
              <Link href="/register" className="btn btn-primary btn-sm">Daftar</Link>
            </>
          ) : (
            <div className="flex items-center gap-2 pl-1 sm:pl-2 sm:border-l sm:border-stone-200">
              <div className="hidden sm:flex flex-col items-end leading-tight mr-1">
                <span className="text-xs font-medium text-stone-700 max-w-[180px] truncate">{user.name}</span>
                <span className="text-[10px] font-semibold text-stone-500">{user.role === "ADMIN" ? "Admin" : "Pelanggan"}</span>
              </div>
              <span className="sm:hidden text-[10px] font-semibold text-stone-600 rounded bg-stone-100 px-1.5 py-1">{user.role === "ADMIN" ? "Admin" : "Pelanggan"}</span>
              <LogoutButton className="btn btn-outline btn-sm" label="Logout" redirectTo="/login" />
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
