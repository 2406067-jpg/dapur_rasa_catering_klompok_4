import { prisma } from "@/lib/prisma";
import { CatalogClient, type MenuItem } from "@/components/CatalogClient";
import { LEAD_TIME_DAYS } from "@/lib/config";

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

  return (
    <div>
      <section className="border-b border-[#e7e2da] bg-[linear-gradient(180deg,#fffaf2_0%,#faf8f5_100%)]">
        <div className="container-shell grid gap-8 py-10 md:grid-cols-[1.2fr_0.8fr] md:items-end md:py-14">
          <div>
            <p className="mb-3 inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold tracking-wide text-amber-800">
              Catering rumahan & acara • Segar setiap hari
            </p>
            <h1 className="font-display text-4xl font-bold leading-tight text-stone-900 md:text-5xl">
              Pesan paket makanan
              <span className="block text-amber-800">tanpa ribet untuk acara & harian.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-stone-600 leading-relaxed">
              Pilih paket Harian, Prasmanan, atau Nasi Box. Atur porsi, tambahkan catatan alergi, tentukan tanggal kirim, dan pantau status pesanan Anda sampai selesai.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <div className="rounded-xl border border-stone-200 bg-white px-4 py-3">
                <div className="font-semibold text-stone-900">Minimal H-{LEAD_TIME_DAYS}</div>
                <div className="text-stone-500">Pemesanan aman untuk persiapan dapur</div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white px-4 py-3">
                <div className="font-semibold text-stone-900">Harga transparan</div>
                <div className="text-stone-500">Total tagihan dihitung otomatis</div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-white px-4 py-3">
                <div className="font-semibold text-stone-900">Catatan alergi</div>
                <div className="text-stone-500">Permintaan khusus per item tercatat</div>
              </div>
            </div>
          </div>
          <div className="card p-5 bg-white/80">
            <h2 className="font-semibold text-stone-900">Cara pesan</h2>
            <ol className="mt-3 space-y-3 text-sm text-stone-700">
              <li className="flex gap-3"><span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">1</span><span>Pilih paket menu dan tambahkan ke keranjang (perhatikan minimal porsi).</span></li>
              <li className="flex gap-3"><span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">2</span><span>Isi tanggal kirim (minimal H-{LEAD_TIME_DAYS}), alamat, dan catatan alergi/request.</span></li>
              <li className="flex gap-3"><span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">3</span><span>Checkout, unggah bukti DP (opsional), lalu pantau status sampai selesai.</span></li>
            </ol>
          </div>
        </div>
      </section>

      <section className="container-shell py-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-stone-900">Katalog Paket Menu</h2>
            <p className="text-stone-600 text-sm mt-1">Filter kategori atau cari berdasarkan nama/isi lauk.</p>
          </div>
        </div>
        <CatalogClient menus={items} />
      </section>
    </div>
  );
}