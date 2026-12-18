import { prisma } from "@/lib/prisma";
import { CatalogClient, type MenuItem } from "@/components/CatalogClient";
import { ChefMascot } from "@/components/ChefMascot";
import { APP_NAME, LEAD_TIME_DAYS } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const menus = await prisma.menus.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  const items: MenuItem[] = menus.map((m) => ({
    id: m.id,
    name: m.name,
    description: m.description,
    category: m.category as MenuItem["category"],
    pricePerPortion: m.pricePerPortion,
    minOrder: m.minOrder,
    imageUrl: m.imageUrl,
    isActive: m.isActive,
  }));

  const highlights = [
    {
      title: "Bahan Segar Setiap Pagi",
      desc: "Belanja langsung dari pemasok tepercaya di hari produksi agar rasa dan kualitas tetap terjaga.",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
      ),
    },
    {
      title: "Higienis & Terstandar",
      desc: "Proses memasak hingga pengemasan mengikuti standar kebersihan dapur rumahan profesional.",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
    {
      title: "Tepat Waktu ke Lokasi",
      desc: "Jadwal pengantaran terencana sesuai jam acara Anda agar makanan tiba dalam kondisi hangat.",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
          <path d="M15 18H9" />
          <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
          <circle cx="17" cy="18" r="2" />
          <circle cx="7" cy="18" r="2" />
        </svg>
      ),
    },
    {
      title: "Catatan Alergi & Request",
      desc: "Bebas sesuaikan catatan khusus per item seperti tanpa pedas, bebas kacang, atau lauk tertentu.",
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
          <path d="M9 12h6" />
          <path d="M9 16h6" />
        </svg>
      ),
    },
  ];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-[#e7e2da] bg-[radial-gradient(circle_at_top_right,#fef3c7_0%,#fffaf2_40%,#faf8f5_100%)]">
        <div className="container-shell grid gap-10 py-10 md:grid-cols-[1.15fr_0.85fr] md:items-center md:py-16">
          {/* Left Content */}
          <div className="relative z-10">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50/90 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-amber-800 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
              Catering rumahan & acara • Segar setiap hari
            </p>
            <h1 className="font-display text-4xl font-bold leading-tight text-stone-900 md:text-5xl lg:text-[3.4rem]">
              Pesan paket makanan
              <span className="block bg-gradient-to-r from-amber-700 to-orange-600 bg-clip-text text-transparent">
                tanpa ribet untuk acara & harian.
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-stone-600 leading-relaxed">
              Pilih paket Harian, Prasmanan, atau Nasi Box dari {APP_NAME}. Atur porsi, tambahkan catatan alergi, tentukan tanggal kirim, dan pantau status pesanan Anda sampai selesai.
            </p>

            {/* Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#katalog"
                className="rounded-full bg-gradient-to-r from-amber-700 to-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-amber-900/15 transition hover:-translate-y-0.5 hover:from-amber-800 hover:to-orange-700 hover:shadow-lg"
              >
                Lihat Katalog Menu
              </a>
              <a
                href="#tentang"
                className="rounded-full border border-stone-300 bg-white/90 px-6 py-3 text-sm font-semibold text-stone-700 transition hover:border-amber-300 hover:bg-amber-50/50 hover:text-amber-800"
              >
                Tentang Dapur Rasa
              </a>
            </div>

            {/* Value Props */}
            <div className="mt-8 grid gap-3 sm:grid-cols-3 text-sm">
              <div className="rounded-xl border border-stone-200/80 bg-white/90 px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md">
                <div className="font-semibold text-stone-900">Minimal H-{LEAD_TIME_DAYS}</div>
                <div className="text-stone-500 text-xs mt-0.5">Pemesanan aman untuk dapur</div>
              </div>
              <div className="rounded-xl border border-stone-200/80 bg-white/90 px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md">
                <div className="font-semibold text-stone-900">Harga transparan</div>
                <div className="text-stone-500 text-xs mt-0.5">Total tagihan otomatis</div>
              </div>
              <div className="rounded-xl border border-stone-200/80 bg-white/90 px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md">
                <div className="font-semibold text-stone-900">Catatan alergi</div>
                <div className="text-stone-500 text-xs mt-0.5">Request per item tercatat</div>
              </div>
            </div>
          </div>

          {/* Right Content: Mascot */}
          <div className="flex flex-col items-center justify-center">
            <ChefMascot />
          </div>
        </div>

        {/* How to Order Strip */}
        <div className="border-t border-[#e7e2da]/80 bg-white/60 backdrop-blur-sm">
          <div className="container-shell py-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-800 shadow-sm">
                  1
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-stone-900">Pilih paket menu</h2>
                  <p className="mt-0.5 text-xs text-stone-600 leading-relaxed">
                    Masukkan menu ke keranjang sesuai minimal porsi.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-800 shadow-sm">
                  2
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-stone-900">Atur jadwal & catatan</h2>
                  <p className="mt-0.5 text-xs text-stone-600 leading-relaxed">
                    Isi tanggal kirim (min. H-{LEAD_TIME_DAYS}), alamat, dan alergi.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-800 shadow-sm">
                  3
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-stone-900">Checkout & pantau</h2>
                  <p className="mt-0.5 text-xs text-stone-600 leading-relaxed">
                    Unggah bukti DP (opsional) dan pantau status sampai selesai.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Tentang Dapur Rasa Catering */}
      <section id="tentang" className="border-b border-[#e7e2da] bg-white py-14 md:py-16">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            {/* Story */}
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">
                Tentang Kami
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold leading-snug text-stone-900 md:text-4xl">
                Cita rasa rumahan yang disajikan rapi untuk setiap momen.
              </h2>
              <p className="mt-4 text-stone-600 leading-relaxed">
                <strong className="font-semibold text-stone-800">{APP_NAME}</strong> hadir untuk memudahkan keluarga, kantor, dan penyelenggara acara dalam memesan hidangan lezat tanpa repot. Kami memadukan resep rumahan autentik dengan pengelolaan dapur yang terukur, sehingga setiap porsi tiba segar, bersih, dan memuaskan.
              </p>
              <p className="mt-3 text-stone-600 leading-relaxed">
                Mulai dari makan siang harian yang praktis, nasi box untuk rapat & syukuran, hingga sajian prasmanan untuk acara spesial—semuanya bisa diatur langsung dari satu halaman dengan harga yang jelas.
              </p>

              {/* Stats Row */}
              <div className="mt-7 grid grid-cols-3 gap-4 border-t border-[#e7e2da] pt-6">
                <div>
                  <div className="font-display text-2xl font-bold text-amber-800 md:text-3xl">
                    3+
                  </div>
                  <div className="mt-0.5 text-xs text-stone-500">
                    Kategori paket fleksibel
                  </div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-amber-800 md:text-3xl">
                    100%
                  </div>
                  <div className="mt-0.5 text-xs text-stone-500">
                    Masak segar per pesanan
                  </div>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold text-amber-800 md:text-3xl">
                    H-{LEAD_TIME_DAYS}
                  </div>
                  <div className="mt-0.5 text-xs text-stone-500">
                    Persiapan dapur optimal
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Pillars Grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              {highlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#e7e2da] bg-[#faf8f5]/80 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-white hover:shadow-md"
                >
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100/80 text-amber-800">
                    {item.icon}
                  </div>
                  <h3 className="text-sm font-bold text-stone-900">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Catalog Section */}
      <section id="katalog" className="container-shell py-12 md:py-14">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">
              Menu Pilihan
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-stone-900 md:text-3xl">
              Katalog Paket Menu
            </h2>
            <p className="text-stone-600 text-sm mt-1">
              Filter kategori atau cari berdasarkan nama dan isi lauk favorit Anda.
            </p>
          </div>
        </div>
        <CatalogClient menus={items} />
      </section>

      {/* 4. Bottom Elegant CTA Banner */}
      <section className="container-shell pb-14">
        <div className="relative overflow-hidden rounded-3xl border border-amber-200/80 bg-gradient-to-br from-stone-900 via-stone-800 to-amber-950 px-6 py-10 text-center text-white shadow-xl md:px-12 md:py-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-orange-500/20 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
              Siap Melayani Acara Anda
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold md:text-3xl">
              Rencanakan hidangan spesial bersama {APP_NAME}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-300">
              Pilih paket sesuai kebutuhan Anda, tentukan tanggal pengiriman minimal H-{LEAD_TIME_DAYS}, dan biarkan tim dapur kami menyiapkan hidangan terbaik untuk tamu Anda.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#katalog"
                className="rounded-full bg-amber-500 px-6 py-2.5 text-sm font-semibold text-stone-950 transition hover:bg-amber-400"
              >
                Pilih Paket Sekarang
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}