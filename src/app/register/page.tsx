import Link from "next/link";
import { RegisterForm } from "./RegisterForm";

export default function RegisterPage() {
  return (
    <div className="container-shell py-10">
      <div className="mx-auto max-w-lg">
        <div className="card p-6 sm:p-8">
          <p className="text-sm font-semibold text-amber-700">Buat akun pelanggan</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-stone-900">Daftar</h1>
          <p className="mt-2 text-sm text-stone-600">Daftar untuk memesan paket catering dan memantau status pesanan Anda.</p>
          <div className="mt-6">
            <RegisterForm />
          </div>
          <p className="mt-5 text-sm text-stone-600">
            Sudah punya akun? <Link href="/login" className="font-semibold text-amber-800 hover:underline">Masuk</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
