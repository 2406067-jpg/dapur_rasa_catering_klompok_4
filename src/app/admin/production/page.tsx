import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatDateID, formatDateShortID, toDateInputValue } from "@/lib/date";
import { CATEGORY_LABEL, CategoryValue, ORDER_STATUSES, STATUS_LABEL, OrderStatusValue } from "@/lib/config";
import { formatIDR } from "@/lib/format";
import { PrintButton } from "./PrintButton";


function defaultDate() {
  const d = new Date();
  d.setDate(d.getDate() + 2); // default H+2 (sesuai lead time) agar relevan
  d.setHours(0, 0, 0, 0);
  return toDateInputValue(d);
}

export default async function ProductionRecapPage({ searchParams }: { searchParams: Promise<{ date?: string; status?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/production");
  if (user.role !== "ADMIN") redirect("/");

  const sp = await searchParams;
  const dateStr = sp.date || defaultDate();
  const statusFilter = (sp.status || "ALL").toUpperCase();

  // Parse date range (full day)
  const [y, m, d] = dateStr.split("-").map(Number);
  const dayStart = new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
  const dayEnd = new Date(y, (m || 1) - 1, d || 1, 23, 59, 59, 999);
  const validDate = !isNaN(dayStart.getTime());

  const where: Record<string, unknown> = {};
  if (validDate) {
    where.deliveryDate = { gte: dayStart, lte: dayEnd };
  }
  if (statusFilter !== "ALL" && ORDER_STATUSES.includes(statusFilter as OrderStatusValue)) {
    where.status = statusFilter;
  } else if (statusFilter === "ALL") {
    // default recap excludes nothing, but user asked for filter option; "ALL" means all.
  }

  const orders = await prisma.orders.findMany({
    where,
    include: { users: { select: { name: true, phone: true } }, order_items: { include: { menus: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
  });

  // Aggregate per menu and per category
  const perMenu = new Map<string, { name: string; category: string; totalPortions: number; orderCount: number }>();
  const perCategory = new Map<string, number>();
  let totalPortions = 0;
  const notes: Array<{ orderCode: string; customer: string; menuName: string; quantity: number; note: string; status: string }> = [];

  for (const o of orders) {
    for (const it of o.order_items) {
      totalPortions += it.quantity;
      const key = it.menuId;
      const prev = perMenu.get(key) || { name: it.menus.name, category: it.menus.category, totalPortions: 0, orderCount: 0 };
      prev.totalPortions += it.quantity;
      prev.orderCount += 1;
      perMenu.set(key, prev);

      perCategory.set(it.menus.category, (perCategory.get(it.menus.category) || 0) + it.quantity);

      if (it.specialNotes && it.specialNotes.trim()) {
        notes.push({
          orderCode: o.code,
          customer: o.users.name,
          menuName: it.menus.name,
          quantity: it.quantity,
          note: it.specialNotes,
          status: o.status,
        });
      }
    }
  }

  const menuRows = Array.from(perMenu.values()).sort((a, b) => a.category.localeCompare(b.category) || b.totalPortions - a.totalPortions);
  const categoryRows = (["HARIAN", "PRASMANAN", "NASI_BOX"] as const).map((c) => ({
    category: c,
    label: CATEGORY_LABEL[c],
    total: perCategory.get(c) || 0,
  }));

  return (
    <div className="container-shell py-8">
      <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-sm text-amber-800 hover:underline">← Dashboard Admin</Link>
          <h1 className="mt-2 font-display text-3xl font-bold text-stone-900">Rekap Produksi Dapur</h1>
          <p className="mt-1 text-sm text-stone-600">Ringkasan porsi yang harus dimasak berdasarkan tanggal pengiriman.</p>
        </div>
        <PrintButton />
      </div>

      <div className="no-print card p-5 mb-6">
        <form className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div>
            <label className="label" htmlFor="date">Tanggal pengiriman</label>
            <input id="date" name="date" type="date" defaultValue={dateStr} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="status">Filter status</label>
            <select id="status" name="status" defaultValue={statusFilter} className="input min-w-52">
              <option value="ALL">Semua status</option>
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </div>
          <button type="submit" className="btn btn-primary">Tampilkan Rekap</button>
        </form>
        <p className="mt-2 text-xs text-stone-500">Tip: untuk persiapan dapur, biasanya filter ke status &quot;Menunggu Konfirmasi&quot; + &quot;Diproses&quot; secara bergantian, atau gunakan &quot;Semua status&quot; untuk melihat total hari itu.</p>
      </div>

      <div className="card p-5 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-4 mb-4">
          <div>
            <p className="text-sm text-stone-500">Rekap Produksi untuk Tanggal Pengiriman</p>
            <h2 className="font-display text-2xl font-bold text-stone-900">{validDate ? formatDateID(dayStart) : dateStr}</h2>
            <p className="text-sm text-stone-600 mt-1">Filter status: <span className="font-medium">{statusFilter === "ALL" ? "Semua status" : STATUS_LABEL[statusFilter as OrderStatusValue] || statusFilter}</span></p>
          </div>
          <div className="text-right">
            <p className="text-sm text-stone-500">Total porsi harus dimasak</p>
            <p className="text-4xl font-bold text-amber-800">{totalPortions}</p>
            <p className="text-sm text-stone-500">{orders.length} pesanan • {menuRows.length} jenis paket</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="font-semibold text-stone-900 mb-3">Rekap per Kategori</h3>
            <div className="space-y-2">
              {categoryRows.map((c) => (
                <div key={c.category} className="flex items-center justify-between rounded-lg bg-stone-50 border border-stone-200 px-3 py-2">
                  <span className="text-sm text-stone-700">{c.label}</span>
                  <span className="font-bold text-stone-900">{c.total} porsi</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-stone-900 mb-3">Rekap per Paket Menu</h3>
            {menuRows.length === 0 ? (
              <p className="text-sm text-stone-500 rounded-lg border border-dashed border-stone-300 p-4">Tidak ada data untuk tanggal/filter ini.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Paket Menu</th>
                      <th>Kategori</th>
                      <th>Total Porsi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menuRows.map((r) => (
                      <tr key={r.name + r.category}>
                        <td className="font-medium text-stone-800">{r.name}</td>
                        <td className="text-sm text-stone-600">{CATEGORY_LABEL[r.category as CategoryValue]}</td>
                        <td className="font-bold text-stone-900">{r.totalPortions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="font-semibold text-stone-900 mb-1">Daftar Catatan Alergi / Request Khusus</h3>
          <p className="text-sm text-stone-500 mb-4">Wajib diperhatikan tim dapur saat produksi.</p>
          {notes.length === 0 ? (
            <p className="text-sm text-stone-500 rounded-lg border border-dashed border-stone-300 p-4">Tidak ada catatan khusus pada pesanan yang difilter.</p>
          ) : (
            <div className="space-y-3">
              {notes.map((n, i) => (
                <div key={i} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-amber-800 mb-1">
                    <span className="font-semibold">{n.orderCode}</span>
                    <span>• {n.customer}</span>
                    <span>• {STATUS_LABEL[n.status as OrderStatusValue] || n.status}</span>
                  </div>
                  <p className="text-stone-800"><span className="font-medium">{n.menuName}</span> ({n.quantity} porsi): {n.note}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-stone-900 mb-1">Daftar Pesanan (Tanggal Ini)</h3>
          <p className="text-sm text-stone-500 mb-4">Referensi cepat untuk pengecekan.</p>
          {orders.length === 0 ? (
            <p className="text-sm text-stone-500 rounded-lg border border-dashed border-stone-300 p-4">Tidak ada pesanan.</p>
          ) : (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="rounded-lg border border-stone-200 p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-stone-900">{o.code}</span>
                      <span className="text-stone-500"> • {o.users.name}</span>
                    </div>
                    <span className="text-xs font-medium text-stone-600">{STATUS_LABEL[o.status as OrderStatusValue]}</span>
                  </div>
                  <div className="mt-1 text-stone-600">
                    {o.order_items.map((it) => `${it.menus.name} x${it.quantity} porsi`).join(", ")}
                  </div>
                  <div className="mt-1 text-xs text-stone-500">Total: {formatIDR(o.totalPrice)} • {o.order_items.reduce((s, it) => s + it.quantity, 0)} porsi</div>
                  <div className="mt-1 text-xs text-stone-500">Alamat: {o.deliveryAddress}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 text-xs text-stone-500 print:mt-8">
        <p>Dicetak dari sistem Dapur Rasa Catering • Tanggal kirim: {validDate ? formatDateShortID(dayStart) : dateStr}</p>
      </div>
    </div>
  );
}
