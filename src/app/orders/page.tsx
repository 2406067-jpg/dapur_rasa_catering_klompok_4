import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatIDR } from "@/lib/format";
import { formatDateShortID, formatDateTimeID } from "@/lib/date";
import { STATUS_COLOR, STATUS_LABEL, OrderStatusValue } from "@/lib/config";
import { LogoutButton } from "@/components/LogoutButton";
import { DeleteOrderButton } from "@/components/DeleteOrderButton";


export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/orders");
  if (user.role !== "CUSTOMER") redirect("/admin");

  const orders = await prisma.orders.findMany({
    where: { userId: user.id },
    include: { order_items: { include: { menus: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container-shell py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-amber-700">Akun pelanggan</p>
          <h1 className="font-display text-3xl font-bold text-stone-900">Riwayat Pesanan Saya</h1>
          <p className="mt-1 text-sm text-stone-600">Pantau status pesanan, rincian tagihan, dan bukti DP Anda.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/" className="btn btn-primary">Pesan Lagi</Link>
          <LogoutButton className="btn btn-outline" label="Logout" redirectTo="/login" />
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-lg font-semibold text-stone-800">Belum ada pesanan</p>
          <p className="mt-1 text-stone-500">Pesanan Anda akan muncul di sini setelah checkout.</p>
          <Link href="/" className="btn btn-primary mt-4">Lihat Katalog</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="card p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-stone-900">{order.code}</h2>
                    <span className={`badge border ${STATUS_COLOR[order.status as OrderStatusValue]}`}>{STATUS_LABEL[order.status as OrderStatusValue]}</span>
                    {order.dpProofUrl && <span className="badge bg-stone-100 text-stone-700 border-stone-200">Bukti DP ada</span>}
                  </div>
                  <p className="mt-1 text-sm text-stone-600">
                    Dipesan: <span className="font-medium text-stone-800">{formatDateTimeID(order.createdAt)}</span>
                  </p>
                  <p className="mt-1 text-sm text-stone-600">
                    Kirim: <span className="font-medium text-stone-800">{formatDateShortID(order.deliveryDate)}</span>
                  </p>
                  <p className="mt-1 text-sm text-stone-500 line-clamp-1">Alamat: {order.deliveryAddress}</p>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-xs text-stone-500">Total tagihan</div>
                  <div className="text-lg font-bold text-amber-800">{formatIDR(order.totalPrice)}</div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 sm:justify-end">
                    <Link href={`/orders/${order.id}`} className="btn btn-outline btn-sm">Lihat detail</Link>
                    {order.status === "MENUNGGU_KONFIRMASI" ? (
                      <DeleteOrderButton orderId={order.id} mode="customer" orderCode={order.code} />
                    ) : (
                      <span className="text-[11px] text-stone-500">Pesanan sudah di-ACC/diproses admin</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 border-t border-stone-100 pt-3">
                <div className="flex flex-wrap gap-2 text-sm text-stone-600">
                  {order.order_items.map((it) => (
                    <span key={it.id} className="rounded-md bg-stone-50 border border-stone-200 px-2 py-1">
                      {it.menus.name} <span className="text-stone-500">x{it.quantity}</span>
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
