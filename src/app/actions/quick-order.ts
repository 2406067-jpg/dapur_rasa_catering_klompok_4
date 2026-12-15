"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { generateOrderCode, validateAndPriceOrder } from "@/lib/order";
import { createId } from "@/lib/id";
import { minDeliveryDate, toDateInputValue } from "@/lib/date";
import { LEAD_TIME_DAYS } from "@/lib/config";

export type QuickOrderState = { ok: boolean; message: string; orderId?: string };

export async function createQuickOrderAction(input: {
  menuId: string;
  quantity: number;
}): Promise<QuickOrderState> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return { ok: false, message: "Silakan login sebagai pelanggan untuk membuat pesanan." };
  }
  if (user.role !== "CUSTOMER") {
    return { ok: false, message: "Hanya akun pelanggan yang dapat membuat pesanan." };
  }

  const deliveryDate = toDateInputValue(minDeliveryDate(LEAD_TIME_DAYS));
  const deliveryAddress = (user.address || "").trim();
  if (deliveryAddress.length < 10) {
    return {
      ok: false,
      message: "Alamat profil belum lengkap (minimal 10 karakter). Lengkapi profil atau gunakan halaman Keranjang & Checkout.",
    };
  }

  const result = await validateAndPriceOrder({
    deliveryDate,
    deliveryAddress,
    items: [{ menuId: input.menuId, quantity: input.quantity }],
  });

  if (!result.ok) {
    return {
      ok: false,
      message: result.errors[0] || "Pesanan tidak valid. Periksa jumlah porsi/minimal order.",
    };
  }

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
      deliveryNote: null,
      status: "MENUNGGU_KONFIRMASI",
      totalPrice: result.totalPrice,
      dpProofUrl: null,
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

  return { ok: true, message: `Pesanan ${code} berhasil dibuat. Menunggu konfirmasi admin.`, orderId: order.id };
}
