"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser, requireAdmin } from "@/lib/auth";
import { validateAndPriceOrder, generateOrderCode } from "@/lib/order";
import { saveUploadedImage } from "@/lib/upload";
import { ORDER_STATUSES } from "@/lib/config";
import { createId } from "@/lib/id";

export type OrderActionState = { ok: boolean; message: string; errors?: string[] };

export async function createOrderAction(_prev: OrderActionState, formData: FormData): Promise<OrderActionState> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return { ok: false, message: "Silakan login untuk melakukan pemesanan.", errors: ["Anda harus login sebagai pelanggan."] };
  }
  if (user.role !== "CUSTOMER") {
    return { ok: false, message: "Hanya akun pelanggan yang dapat membuat pesanan.", errors: ["Akun admin tidak dapat membuat pesanan."] };
  }

  const deliveryDate = String(formData.get("deliveryDate") || "");
  const deliveryAddress = String(formData.get("deliveryAddress") || "");
  const deliveryNote = String(formData.get("deliveryNote") || "");
  const itemsJson = String(formData.get("itemsJson") || "[]");
  let items: Array<{ menuId: string; quantity: number; specialNotes?: string }> = [];
  try {
    items = JSON.parse(itemsJson);
    if (!Array.isArray(items)) throw new Error("bad");
  } catch {
    return { ok: false, message: "Data keranjang tidak valid.", errors: ["Format item pesanan tidak valid."] };
  }

  const result = await validateAndPriceOrder({ deliveryDate, deliveryAddress, items });
  if (!result.ok) {
    return { ok: false, message: "Pesanan tidak dapat diproses. Periksa kembali data Anda.", errors: result.errors };
  }

  let dpProofUrl: string | null = null;
  const dpFile = formData.get("dpProof");
  if (dpFile instanceof File && dpFile.size > 0) {
    try {
      dpProofUrl = await saveUploadedImage(dpFile, "dp");
    } catch (e: unknown) {
      return { ok: false, message: e instanceof Error ? e.message : "Gagal mengunggah bukti DP.", errors: [e instanceof Error ? e.message : "Upload gagal"] };
    }
  }

  // ensure unique code
  let code = generateOrderCode();
  for (let i = 0; i < 5; i++) {
    const exists = await prisma.orders.findUnique({ where: { code } });
    if (!exists) break;
    code = generateOrderCode();
  }

  const order = await prisma.orders.create({
    data: {
      id: createId("ord"),
      code,
      userId: user.id,
      deliveryDate: result.date,
      deliveryAddress: result.address,
      deliveryNote: deliveryNote.trim() || null,
      status: "MENUNGGU_KONFIRMASI",
      totalPrice: result.totalPrice,
      dpProofUrl,
      order_items: {
        create: result.pricedItems.map((it) => ({
          id: createId("oit"),
          menuId: it.menuId,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          subtotal: it.subtotal,
          specialNotes: it.specialNotes,
        })),
      },
    },
  });

  revalidatePath("/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/production");
  redirect(`/orders/${order.id}?created=1&toast=order-created`);
}

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const orderId = String(formData.get("orderId") || "");
  const status = String(formData.get("status") || "");
  if (!orderId || !ORDER_STATUSES.includes(status as typeof ORDER_STATUSES[number])) return;
  const existing = await prisma.orders.findUnique({ where: { id: orderId } });
  if (!existing) return;

  // enforce forward/simple flow; allow same or next or any forward step
  const orderFlow = ["MENUNGGU_KONFIRMASI", "DIPROSES", "DIKIRIM", "SELESAI"];
  const from = orderFlow.indexOf(existing.status);
  const to = orderFlow.indexOf(status);
  if (to < 0) return;
  // allow admin to move forward; also allow staying same (no-op). prevent going backward.
  if (to < from) return;

  await prisma.orders.update({ where: { id: orderId }, data: { status: status as typeof ORDER_STATUSES[number] } });
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
  revalidatePath("/admin/production");
}

export async function updateDpNoteAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const orderId = String(formData.get("orderId") || "");
  const dpNote = String(formData.get("dpNote") || "").trim();
  if (!orderId) return;
  await prisma.orders.update({ where: { id: orderId }, data: { dpNote: dpNote || null } });
  revalidatePath("/admin");
  revalidatePath(`/orders/${orderId}`);
}

export async function uploadDpForOrderAction(_prev: OrderActionState, formData: FormData): Promise<OrderActionState> {
  let user;
  try { user = await requireUser(); } catch { return { ok: false, message: "Silakan login." }; }
  const orderId = String(formData.get("orderId") || "");
  const order = await prisma.orders.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== user.id) return { ok: false, message: "Pesanan tidak ditemukan." };
  if (order.status === "SELESAI") return { ok: false, message: "Pesanan sudah selesai, bukti DP tidak dapat diubah." };
  const file = formData.get("dpProof");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Pilih file bukti DP terlebih dahulu." };
  try {
    const url = await saveUploadedImage(file, "dp");
    await prisma.orders.update({ where: { id: orderId }, data: { dpProofUrl: url } });
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/orders");
    revalidatePath("/admin");
    return { ok: true, message: "Bukti DP berhasil diunggah." };
  } catch (e: unknown) {
    return { ok: false, message: e instanceof Error ? e.message : "Gagal mengunggah bukti DP." };
  }
}

export type DeleteOrderState = { ok: boolean; message: string };

export async function deleteOwnOrderAction(_prev: DeleteOrderState, formData: FormData): Promise<DeleteOrderState> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return { ok: false, message: "Silakan login untuk menghapus pesanan." };
  }
  if (user.role !== "CUSTOMER") {
    return { ok: false, message: "Hanya pelanggan pemilik pesanan yang dapat menghapus pesanan ini." };
  }

  const orderId = String(formData.get("orderId") || "");
  if (!orderId) return { ok: false, message: "ID pesanan tidak valid." };

  const order = await prisma.orders.findUnique({ where: { id: orderId }, select: { id: true, userId: true, status: true, code: true } });
  if (!order || order.userId !== user.id) {
    return { ok: false, message: "Pesanan tidak ditemukan atau bukan milik Anda." };
  }
  if (order.status !== "MENUNGGU_KONFIRMASI") {
    return { ok: false, message: `Pesanan ${order.code} sudah di-ACC/diproses admin sehingga tidak dapat dihapus.` };
  }

  await prisma.$transaction([
    prisma.order_items.deleteMany({ where: { orderId: order.id } }),
    prisma.orders.delete({ where: { id: order.id } }),
  ]);

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/admin");
  revalidatePath("/admin/production");
  return { ok: true, message: `Pesanan ${order.code} berhasil dihapus.` };
}

export async function adminDeleteOrderAction(_prev: DeleteOrderState, formData: FormData): Promise<DeleteOrderState> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, message: "Akses ditolak. Hanya admin yang dapat menghapus pesanan." };
  }

  const orderId = String(formData.get("orderId") || "");
  if (!orderId) return { ok: false, message: "ID pesanan tidak valid." };

  const order = await prisma.orders.findUnique({ where: { id: orderId }, select: { id: true, code: true } });
  if (!order) {
    return { ok: false, message: "Pesanan tidak ditemukan. Mungkin sudah dihapus." };
  }

  await prisma.$transaction([
    prisma.order_items.deleteMany({ where: { orderId: order.id } }),
    prisma.orders.delete({ where: { id: order.id } }),
  ]);

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/admin");
  revalidatePath("/admin/production");
  return { ok: true, message: `Pesanan ${order.code} berhasil dihapus.` };
}
