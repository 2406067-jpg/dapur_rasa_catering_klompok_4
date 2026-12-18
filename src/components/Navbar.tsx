import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/config";
import { LogoutButton } from "@/components/LogoutButton";
import { prisma } from "@/lib/prisma";
import { AdminPendingBadge } from "@/components/AdminPendingBadge";

function MascotLogo() {
  return (
    <div className="relative flex h-10 w-10 flex-none items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-amber-600 to-orange-700 p-1.5 shadow-md shadow-amber-900/20 ring-1 ring-white/40 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        aria-hidden="true"
      >
        {/* Topi Koki */}
        <path
          d="M18 28C13 26 12 18 18 16C19 10 27 8 32 12C37 8 45 10 46 16C52 18 51 26 46 28H18Z"
          fill="#FFFFFF"
          stroke="#44403C"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <rect
          x="18"
          y="26"
          width="28"
          height="7"
          rx="2.5"
          fill="#FFFBEB"
          stroke="#44403C"
          strokeWidth="2.6"
        />
        {/* Wajah */}
        <circle
          cx="32"
          cy="43"
          r="13"
          fill="#FED7AA"
          stroke="#44403C"
          strokeWidth="2.8"
        />
        {/* Pipi */}
        <ellipse cx="25" cy="46" rx="2.5" ry="1.4" fill="#FB7185" opacity="0.65" />
        <ellipse cx="39" cy="46" rx="2.5" ry="1.4" fill="#FB7185" opacity="0.65" />
        {/* Mata */}
        <circle cx="27.5" cy="41.5" r="2" fill="#292524" />
        <circle cx="36.5" cy="41.5" r="2" fill="#292524" />
        {/* Senyum */}
        <path
          d="M28.5 47C29.8 49 34.2 49 35.5 47"
          stroke="#44403C"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export async function Navbar() {
  const user = await getCurrentUser();
  const pendingCount =
    user?.role === "ADMIN"
      ? await prisma.orders.count({ where: { status: "MENUNGGU_KONFIRMASI" } })
      : 0;

  return (
    <header className="no-print sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className="container-shell flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e7e2da]/80 bg-white/80 px-4 py-2.5 shadow-[0_8px_30px_rgba(120,53,15,0.06)] backdrop-blur-md">
        {/* Brand + Mascot Logo */}
        <Link href="/" className="group flex items-center gap-3">
          <MascotLogo />
          <div className="leading-tight">
            <div className="font-display text-lg font-bold tracking-tight text-stone-900 transition-colors group-hover:text-amber-800">
              {APP_NAME}
            </div>
            <div className="text-[11px] font-medium text-stone-500">
              Katering harian & acara
            </div>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="ml-auto flex flex-wrap items-center gap-1.5 text-sm">
          {/* Pill Container untuk Link Menu */}
          <div className="flex flex-wrap items-center gap-1 rounded-full border border-stone-200/70 bg-[#faf8f5]/90 p-1">
            <Link
              href="/"
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-stone-700 transition-all hover:bg-white hover:text-amber-800 hover:shadow-sm"
            >
              Katalog
            </Link>

            {user?.role === "CUSTOMER" && (
              <>
                <Link
                  href="/checkout"
                  className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-stone-700 transition-all hover:bg-white hover:text-amber-800 hover:shadow-sm"
                >
                  Keranjang
                </Link>
                <Link
                  href="/orders"
                  className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-stone-700 transition-all hover:bg-white hover:text-amber-800 hover:shadow-sm"
                >
                  Pesanan Saya
                </Link>
              </>
            )}

            {user?.role === "ADMIN" && (
              <>
                <Link
                  href="/admin"
                  className="relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-stone-700 transition-all hover:bg-white hover:text-amber-800 hover:shadow-sm"
                >
                  <span>Dashboard</span>
                  <AdminPendingBadge initialCount={pendingCount} />
                </Link>
                <Link
                  href="/admin/production"
                  className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-stone-700 transition-all hover:bg-white hover:text-amber-800 hover:shadow-sm"
                >
                  Produksi
                </Link>
              </>
            )}
          </div>

          {/* Auth Actions */}
          {!user ? (
            <div className="ml-1 flex items-center gap-1.5">
              <Link
                href="/login"
                className="rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition-all hover:border-amber-300 hover:text-amber-800"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-gradient-to-r from-amber-700 to-orange-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-amber-900/20 transition-all hover:-translate-y-0.5 hover:from-amber-800 hover:to-orange-700 hover:shadow-md"
              >
                Daftar
              </Link>
            </div>
          ) : (
            <div className="ml-1 flex items-center gap-2.5 pl-2 sm:border-l sm:border-stone-200/80">
              <div className="hidden flex-col items-end leading-tight sm:flex">
                <span className="max-w-[160px] truncate text-xs font-semibold text-stone-800">
                  {user.name}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-700">
                  {user.role === "ADMIN" ? "Admin" : "Pelanggan"}
                </span>
              </div>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 sm:hidden">
                {user.role === "ADMIN" ? "Admin" : "Pelanggan"}
              </span>
              <LogoutButton
                className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                label="Logout"
                redirectTo="/login"
              />
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}