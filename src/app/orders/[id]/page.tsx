import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatIDR } from "@/lib/format";
import { formatDateID, formatDateTimeID } from "@/lib/date";
import { STATUS_COLOR, STATUS_LABEL, OrderStatusValue, CATEGORY_LABEL, CategoryValue } from "@/lib/config";
import { ClearCartOnSuccess } from "./ClearCartOnSuccess";
import { DpUploadForm } from "./DpUploadForm";
import { DeleteOrderButton } from "@/components/DeleteOrderButton";


export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/orders");
  const { id } = await params;
  const sp = await searchParams;

  const order = await prisma.orders.findUnique({
    where: { id },
    include: {
      users: { select: { name: true, email: true, phone: true } },
      order_items: { include: { menus: true } },
    },
  });
  if (!order) notFound();
  if (user.role !== "ADMIN" && order.userId !== user.id) notFound();

  const status = order.status as OrderStatusValue;
  const steps: OrderStatusValue[] = ["MENUNGGU_KONFIRMASI", "DIPROSES", "DIKIRIM", "SELESAI"];
  const currentIdx = steps.indexOf(status);

  return (
    <div className="container-shell py-8">
      {sp.created === "1" && <ClearCartOnSuccess />}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href={user.role === "ADMIN" ? "/admin" : "/orders"} className="text-sm text-amber-800 hover:underline">← Kembali</Link>
          <p className="mt-2 text-sm font-semibold text-amber-700">Detail Pesanan</p>
          <h1 className="font-display text-3xl font-bold text-stone-900">{order.code}</h1>
          <p className="mt-1 text-sm text-stone-600">Dipesan pada: <span className="font-medium text-stone-800">{formatDateTimeID(order.createdAt)}</span></p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`badge border text-sm px-3 py-1 ${STATUS_COLOR[status]}`}>{STATUS_LABEL[status]}</span>
          {user.role === "CUSTOMER" && user.id === order.userId && order.status === "MENUNGGU_KONFIRMASI" && (
            <DeleteOrderButton orderId={order.id} mode="customer" orderCode={order.code} redirectTo="/orders?toast=order-deleted" />
          )}
          {user.role === "ADMIN" && (
            <DeleteOrderButton orderId={order.id} mode="admin" orderCode={order.code} redirectTo="/admin?toast=order-deleted" />
          )}
        </div>
      </div>

      {sp.created === "1" && (
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800">
          <p className="font-semibold">Pesanan berhasil dibuat!</p>
          <p className="text-sm">Pesanan Anda sedang menunggu konfirmasi admin. Anda dapat memantau statusnya di halaman ini.</p>
        </div>
      )}
      {user.role === "CUSTOMER" && order.status !== "MENUNGGU_KONFIRMASI" && (
        <div className="mb-6 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-stone-700 text-sm">
          Pesanan ini sudah di-ACC/diproses admin, sehingga tidak dapat dihapus oleh pelanggan.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="font-semibold text-stone-900 mb-4">Status Produksi</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {steps.map((s, i) => {
                const done = i <= currentIdx;
                return (
                  <div key={s} className={`rounded-lg border p-3 text-center ${done ? "border-amber-200 bg-amber-50" : "border-stone-200 bg-stone-50"}`}>
                    <div className={`mx-auto mb-2 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-amber-700 text-white" : "bg-stone-200 text-stone-500"}`}>{i + 1}</div>
                    <div className={`text-xs font-semibold ${done ? "text-amber-900" : "text-stone-500"}`}>{STATUS_LABEL[s]}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-stone-900 mb-4">Rincian Item</h2>
            <div className="space-y-4">
              {order.order_items.map((it) => (
                <div key={it.id} className="flex gap-4 border-b border-stone-100 pb-4 last:border-0 last:pb-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={it.menus.imageUrl} alt={it.menus.name} className="h-20 w-24 rounded-lg object-cover bg-stone-100 flex-none" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-stone-500">{CATEGORY_LABEL[it.menus.category as CategoryValue]}</p>
                        <p className="font-semibold text-stone-900">{it.menus.name}</p>
                        <p className="text-sm text-stone-600">{it.quantity} porsi x {formatIDR(it.unitPrice)}</p>
                      </div>
                      <p className="font-semibold text-stone-900">{formatIDR(it.subtotal)}</p>
                    </div>
                    {it.specialNotes ? (
                      <p className="mt-2 rounded-md bg-amber-50 border border-amber-100 px-2 py-1.5 text-xs text-amber-900">
                        <span className="font-semibold">Catatan/request:</span> {it.specialNotes}
                      </p>
                    ) : (
                      <p className="mt-2 text-xs text-stone-400">Tidak ada catatan khusus.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-stone-200 pt-4 flex items-center justify-between">
              <span className="font-semibold text-stone-900">Total Tagihan</span>
              <span className="text-xl font-bold text-amber-800">{formatIDR(order.totalPrice)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="font-semibold text-stone-900 mb-3">Info Pengiriman</h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-stone-500">Tanggal kirim</dt>
                <dd className="font-medium text-stone-900">{formatDateID(order.deliveryDate)}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Alamat</dt>
                <dd className="text-stone-800 whitespace-pre-wrap">{order.deliveryAddress}</dd>
              </div>
              {order.deliveryNote && (
                <div>
                  <dt className="text-stone-500">Catatan pengiriman</dt>
                  <dd className="text-stone-800">{order.deliveryNote}</dd>
                </div>
              )}
              <div>
                <dt className="text-stone-500">Pemesan</dt>
                <dd className="text-stone-800">{order.users.name} ({order.users.email}){order.users.phone ? ` • ${order.users.phone}` : ""}</dd>
              </div>
            </dl>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-stone-900 mb-3">Bukti Pembayaran DP</h2>
            {order.dpProofUrl ? (
              <div className="space-y-3">
                <a href={order.dpProofUrl} target="_blank" rel="noreferrer" className="block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={order.dpProofUrl} alt="Bukti DP" className="w-full rounded-lg border border-stone-200 object-contain max-h-64 bg-stone-50" />
                </a>
                <p className="text-xs text-stone-500">Klik gambar untuk melihat ukuran penuh.</p>
                {order.dpNote && <p className="text-sm text-stone-700"><span className="font-medium">Catatan admin:</span> {order.dpNote}</p>}
              </div>
            ) : (
              <p className="text-sm text-stone-500 mb-3">Belum ada bukti DP yang diunggah.</p>
            )}
            {user.role === "CUSTOMER" && user.id === order.userId && order.status !== "SELESAI" && (
              <div className="mt-4 border-t border-stone-100 pt-4">
                <p className="text-sm font-medium text-stone-800 mb-2">{order.dpProofUrl ? "Ganti bukti DP" : "Unggah bukti DP"}</p>
                <DpUploadForm orderId={order.id} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
