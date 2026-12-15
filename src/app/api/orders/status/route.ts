import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ORDER_STATUSES, STATUS_LABEL, OrderStatusValue } from "@/lib/config";
import { revalidatePath } from "next/cache";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ ok: false, message: "Akses ditolak. Login admin diperlukan." }, { status: 403 });
  }

  const form = await request.formData();
  const orderId = String(form.get("orderId") || "");
  const status = String(form.get("status") || "");

  if (!orderId || !ORDER_STATUSES.includes(status as OrderStatusValue)) {
    return NextResponse.json({ ok: false, message: "Data status tidak valid." }, { status: 400 });
  }

  const existing = await prisma.orders.findUnique({ where: { id: orderId } });
  if (!existing) {
    return NextResponse.json({ ok: false, message: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  const flow = ORDER_STATUSES as readonly string[];
  const from = flow.indexOf(existing.status);
  const to = flow.indexOf(status);
  if (to < from) {
    return NextResponse.json({ ok: false, message: "Status tidak boleh mundur ke tahap sebelumnya." }, { status: 400 });
  }
  if (to === from) {
    return NextResponse.json({ ok: true, message: "Status sudah sama, tidak ada perubahan." });
  }

  await prisma.orders.update({ where: { id: orderId }, data: { status: status as OrderStatusValue } });

  revalidatePath("/admin");
  revalidatePath("/admin/production");
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);

  return NextResponse.json({
    ok: true,
    message: `Status diperbarui ke "${STATUS_LABEL[status as OrderStatusValue]}".`,
  });
}
