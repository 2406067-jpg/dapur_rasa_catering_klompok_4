import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { APP_NAME } from "@/lib/config";
import { ToastProvider, ToastFromQuery } from "@/components/Toast";

export const metadata: Metadata = {
  title: `${APP_NAME} - Pemesanan Catering & Paket Makanan Harian`,
  description: "Platform pemesanan catering harian, prasmanan, dan nasi box untuk rumah, kantor, dan acara.",
};

function Footer() {
  return (
    <footer className="no-print border-t border-[#e7e2da] bg-white/60 py-6 text-sm text-stone-500">
      <div className="container-shell flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 {APP_NAME}. Makanan segar, pesan mudah.</p>
        <p>Minimal order & jadwal pengiriman mengikuti ketentuan tiap paket (default H-2).</p>
      </div>
    </footer>
  );
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <ToastProvider>
          <Suspense fallback={null}>
            <ToastFromQuery />
          </Suspense>
          <Suspense fallback={<div className="border-b border-[#e7e2da] bg-[#faf8f5] h-[72px]" />}>
            <Navbar />
          </Suspense>
          <main className="min-h-[calc(100vh-72px)]">{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}