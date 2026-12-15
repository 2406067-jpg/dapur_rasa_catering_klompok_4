import Link from "next/link";
import { LoginForm } from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; registered?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="container-shell py-10">
      <div className="mx-auto max-w-md">
        <div className="card p-6 sm:p-8">
          <p className="text-sm font-semibold text-amber-700">Selamat datang kembali</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-stone-900">Masuk</h1>
          <p className="mt-2 text-sm text-stone-600">Masuk untuk melanjutkan pemesanan atau mengelola dapur.</p>
          {sp.registered === "1" && (
            <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Pendaftaran berhasil. Silakan masuk.</p>
          )}
          <div className="mt-6">
            <LoginForm nextPath={sp.next || ""} />
          </div>
          <p className="mt-5 text-sm text-stone-600">
            Belum punya akun? <Link href="/register" className="font-semibold text-amber-800 hover:underline">Daftar pelanggan</Link>
          </p>
          <div className="mt-6 rounded-lg bg-stone-50 border border-stone-200 p-3 text-xs text-stone-600">
            <p className="font-semibold text-stone-700 mb-1">Akun demo:</p>
            <p>Admin: <span className="font-mono">admin@catering.test</span> / <span className="font-mono">Admin123!</span></p>
            <p>Pelanggan: <span className="font-mono">customer@catering.test</span> / <span className="font-mono">Customer123!</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
