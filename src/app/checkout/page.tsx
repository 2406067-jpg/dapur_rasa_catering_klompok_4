import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { CheckoutClient } from "./CheckoutClient";
import { LEAD_TIME_DAYS } from "@/lib/config";
import { minDeliveryDate, toDateInputValue } from "@/lib/date";


export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/checkout");
  if (user.role !== "CUSTOMER") redirect("/admin");

  const menus = await prisma.menus.findMany({
    where: { isActive: true },
    select: { id: true, name: true, category: true, pricePerPortion: true, minOrder: true, imageUrl: true, description: true },
    orderBy: { name: "asc" },
  });

  const minDate = toDateInputValue(minDeliveryDate(LEAD_TIME_DAYS));

  return (
    <div className="container-shell py-8">
      <div className="mb-6">
        <p className="text-sm font-semibold text-amber-700">Langkah terakhir</p>
        <h1 className="font-display text-3xl font-bold text-stone-900">Keranjang & Checkout</h1>
        <p className="mt-1 text-stone-600 text-sm">Periksa porsi, isi catatan alergi/request, pilih tanggal kirim (minimal H-{LEAD_TIME_DAYS}), lalu kirim pesanan.</p>
      </div>
      <CheckoutClient menus={menus} minDate={minDate} leadDays={LEAD_TIME_DAYS} defaultAddress={user.address || ""} />
    </div>
  );
}
