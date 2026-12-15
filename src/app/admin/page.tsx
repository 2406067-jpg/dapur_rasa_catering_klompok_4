import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatIDR } from "@/lib/format";
import { formatDateShortID, formatDateTimeID } from "@/lib/date";
import { STATUS_COLOR, STATUS_LABEL, OrderStatusValue, ORDER_STATUSES } from "@/lib/config";
import { AdminOrderStatusForm } from "./AdminOrderStatusForm";
import { LogoutButton } from "@/components/LogoutButton";
import { DeleteOrderButton } from "@/components/DeleteOrderButton";
import { AdminPendingBadge } from "@/components/AdminPendingBadge";


export default async function AdminPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; date?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/");

  const sp = await searchParams;
  const statusFilter = (sp.status || "").toUpperCase();
  const q = (sp.q || "").trim().toLowerCase();
  const dateFilter = (sp.date || "").trim();

  const where: Record<string, unknown> = {};
  if (ORDER_STATUSES.includes(statusFilter as OrderStatusValue)) {
    where.status = statusFilter;
  }
  if (dateFilter && /^\d{4}-\d{2}-\d{2}$/.test(dateFilter)) {
    const [y, m, d] = dateFilter.split("-").map(Number);
    const start = new Date(y, m - 1, d, 0, 0, 0, 0);
    const end = new Date(y, m - 1, d, 23, 59, 59, 999);
    where.deliveryDate = { gte: start, lte: end };
  }

  const [orders, menuCount, activeMenuCount, pendingCount, processingCount] = await Promise.all([
    prisma.orders.findMany({
      where,
      include: { users: { select: { name: true, email: true, phone: true } }, order_items: { include: { menus: true } } },
      orderBy: [{ deliveryDate: "asc" }, { createdAt: "desc" }],
    }),
    prisma.menus.count(),
    prisma.menus.count({ where: { isActive: true } }),
    prisma.orders.count({ where: { status: "MENUNGGU_KONFIRMASI" } }),
    prisma.orders.count({ where: { status: "DIPROSES" } }),
  ]);

  const filtered = q
    ? orders.filter((o) =>
        o.code.toLowerCase().includes(q) ||
        o.users.name.toLowerCase().includes(q) ||
        o.users.email.toLowerCase().includes(q)
      )
    : orders;

  const totalRevenue = orders.filter((o) => o.status !== "MENUNGGU_KONFIRMASI").reduce((s, o) => s + o.totalPrice, 0);

  return (
    <div className="container-shell py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-amber-700">Panel Admin Dapur</p>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-3xl font-bold text-stone-900">Dashboard Admin</h1>
            <AdminPendingBadge initialCount={pendingCount} className="text-xs px-2 py-1" />
          </div>
          <p className="mt-1 text-sm text-stone-600">Kelola menu, konfirmasi pesanan, dan pantau produksi. Notifikasi merah menunjukkan pesanan yang belum di-ACC.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/menus" className="btn btn-outline">Kelola Menu</Link>
          <Link href="/admin/production" className="btn btn-primary">Rekap Produksi</Link>
          <LogoutButton className="btn btn-outline" label="Logout" redirectTo="/login" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-8">
        <div className="card p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-stone-500">Menunggu Konfirmasi</p>
            {pendingCount > 0 && <span className="inline-flex h-2.5 w-2.5 rounded-full bg-red-500" aria-hidden="true" />}
          </div>
          <p className="mt-1 text-2xl font-bold text-amber-800 tabular-nums">{pendingCount}</p>
          <p className="text-xs text-stone-500 mt-1">Perlu ditindaklanjuti (belum di-ACC)</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-stone-500">Sedang Diproses</p>
          <p className="mt-1 text-2xl font-bold text-blue-700">{processingCount}</p>
          <p className="text-xs text-stone-500 mt-1">Pesanan aktif di dapur</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-stone-500">Menu Aktif</p>
          <p className="mt-1 text-2xl font-bold text-stone-900">{activeMenuCount}<span className="text-base font-normal text-stone-400">/{menuCount}</span></p>
          <p className="text-xs text-stone-500 mt-1">Paket tersedia di katalog</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-stone-500">Omzet (terfilter, non-pending)</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{formatIDR(totalRevenue)}</p>
          <p className="text-xs text-stone-500 mt-1">Dari pesanan yang ditampilkan</p>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-xl font-bold text-stone-900">Pesanan Masuk</h2>
              {pendingCount > 0 && <span className="badge bg-red-50 text-red-700 border-red-200">{pendingCount} belum di-ACC</span>}
            </div>
            <p className="text-sm text-stone-500">Konfirmasi, perbarui status, atau hapus pesanan bila diperlukan.</p>
          </div>
          <form className="flex flex-col gap-2 sm:flex-row sm:items-end sm:flex-wrap">
            <div>
              <label className="label">Filter status</label>
              <select name="status" defaultValue={statusFilter} className="input min-w-44">
                <option value="">Semua status</option>
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Tanggal kirim</label>
              <input type="date" name="date" defaultValue={sp.date || ""} className="input" />
            </div>
            <div>
              <label className="label">Cari (kode/nama/email)</label>
              <input name="q" defaultValue={sp.q || ""} className="input min-w-52" placeholder="ORD-... / nama / email" />
            </div>
            <button type="submit" className="btn btn-outline">Terapkan</button>
            {(statusFilter || q || dateFilter) && <Link href="/admin" className="btn btn-outline">Reset</Link>}
          </form>
        </div>

        <div className="mt-4 table-wrap">
          <table>
            <thead>
              <tr>
                <th>Pesanan</th>
                <th>Pelanggan</th>
                <th>Tgl Kirim</th>
                <th>Item & Catatan</th>
                <th>Total</th>
                <th>Bukti DP</th>
                <th>Status / Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-8 text-center text-stone-500">Tidak ada pesanan untuk filter ini.</td></tr>
              ) : filtered.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/orders/${o.id}`} className="font-semibold text-amber-800 hover:underline">{o.code}</Link>
                    <div className="text-xs text-stone-500">Dipesan: {formatDateTimeID(o.createdAt)}</div>
                    <div className="text-xs text-stone-500 mt-1 line-clamp-2">{o.deliveryAddress}</div>
                  </td>
                  <td>
                    <div className="font-medium text-stone-800">{o.users.name}</div>
                    <div className="text-xs text-stone-500">{o.users.email}</div>
                    {o.users.phone && <div className="text-xs text-stone-500">{o.users.phone}</div>}
                  </td>
                  <td className="text-sm whitespace-nowrap">{formatDateShortID(o.deliveryDate)}</td>
                  <td className="text-sm">
                    <div className="space-y-2">
                      {o.order_items.map((it) => (
                        <div key={it.id} className="rounded-md bg-stone-50 border border-stone-100 px-2 py-1">
                          <div><span className="text-stone-800 font-medium">{it.menus.name}</span> <span className="text-stone-500">x{it.quantity} porsi</span></div>
                          <div className="text-[11px] text-stone-500">@ {formatIDR(it.unitPrice)} = {formatIDR(it.subtotal)}</div>
                          {it.specialNotes ? <div className="text-[11px] text-amber-800 mt-0.5">Catatan: {it.specialNotes}</div> : <div className="text-[11px] text-stone-400 mt-0.5">Tanpa catatan khusus</div>}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="whitespace-nowrap">
                    <div className="font-medium text-stone-900">{formatIDR(o.totalPrice)}</div>
                    <div className="text-xs text-stone-500 mt-1">Total {o.order_items.reduce((s, it) => s + it.quantity, 0)} porsi</div>
                  </td>
                  <td>
                    {o.dpProofUrl ? (
                      <div className="space-y-1">
                        <a href={o.dpProofUrl} target="_blank" rel="noreferrer" className="block">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={o.dpProofUrl} alt={`Bukti DP ${o.code}`} className="h-14 w-20 rounded-md border border-stone-200 object-cover bg-stone-50" />
                        </a>
                        <a href={o.dpProofUrl} target="_blank" rel="noreferrer" className="text-[11px] text-amber-800 hover:underline">Lihat bukti</a>
                      </div>
                    ) : (
                      <span className="text-xs text-stone-400">Belum ada</span>
                    )}
                    {o.dpNote && <div className="text-[11px] text-stone-500 mt-1">{o.dpNote}</div>}
                  </td>
                  <td>
                    <div className="space-y-2 min-w-[190px]">
                      <span className={`badge border ${STATUS_COLOR[o.status as OrderStatusValue]}`}>{STATUS_LABEL[o.status as OrderStatusValue]}</span>
                      <AdminOrderStatusForm orderId={o.id} currentStatus={o.status} />
                      <p className="text-[11px] text-stone-500">Konfirmasi/update status akan tampil ke pelanggan.</p>
                      <DeleteOrderButton orderId={o.id} mode="admin" orderCode={o.code} className="btn btn-danger btn-sm w-full" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
