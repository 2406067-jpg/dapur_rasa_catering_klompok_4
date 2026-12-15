import { LEAD_TIME_DAYS } from "./config";
import { isPastOrTooSoon, parseDateInput } from "./date";
import { prisma } from "./prisma";

export type CartItemInput = {
  menuId: string;
  quantity: number;
  specialNotes?: string | null;
};

export function generateOrderCode() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).toUpperCase().slice(2, 7);
  return `ORD-${y}${m}${day}-${rand}`;
}

export async function validateAndPriceOrder(input: {
  deliveryDate: string;
  deliveryAddress: string;
  items: CartItemInput[];
}) {
  const errors: string[] = [];
  const date = parseDateInput(input.deliveryDate);
  if (!date) {
    errors.push("Format tanggal pengiriman tidak valid.");
  } else {
    const dateErr = isPastOrTooSoon(date, LEAD_TIME_DAYS);
    if (dateErr) errors.push(dateErr);
  }

  const address = (input.deliveryAddress || "").trim();
  if (address.length < 10) errors.push("Alamat pengiriman minimal 10 karakter.");

  if (!input.items || input.items.length === 0) {
    errors.push("Keranjang tidak boleh kosong.");
  }

  // merge duplicate menu ids
  const merged = new Map<string, { quantity: number; specialNotes: string }>();
  for (const item of input.items) {
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      errors.push("Jumlah porsi harus berupa angka bulat lebih dari 0.");
      continue;
    }
    const prev = merged.get(item.menuId);
    const note = (item.specialNotes || "").trim();
    if (prev) {
      prev.quantity += qty;
      if (note) prev.specialNotes = prev.specialNotes ? `${prev.specialNotes}; ${note}` : note;
    } else {
      merged.set(item.menuId, { quantity: qty, specialNotes: note });
    }
  }

  const menuIds = Array.from(merged.keys());
  const menus = await prisma.menus.findMany({
    where: { id: { in: menuIds } },
  });
  const menuMap = new Map(menus.map((m) => [m.id, m]));

  const pricedItems: Array<{
    menuId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    specialNotes: string | null;
    minOrder: number;
  }> = [];

  for (const [menuId, v] of merged.entries()) {
    const menu = menuMap.get(menuId);
    if (!menu) {
      errors.push("Ada paket menu yang tidak ditemukan. Silakan muat ulang katalog.");
      continue;
    }
    if (!menu.isActive) {
      errors.push(`Paket "${menu.name}" sedang tidak tersedia.`);
      continue;
    }
    if (v.quantity < menu.minOrder) {
      errors.push(
        `Jumlah porsi "${menu.name}" minimal ${menu.minOrder} porsi (saat ini ${v.quantity}).`
      );
    }
    const unitPrice = menu.pricePerPortion;
    const subtotal = unitPrice * v.quantity;
    pricedItems.push({
      menuId: menu.id,
      name: menu.name,
      quantity: v.quantity,
      unitPrice,
      subtotal,
      specialNotes: v.specialNotes || null,
      minOrder: menu.minOrder,
    });
  }

  const totalPrice = pricedItems.reduce((s, it) => s + it.subtotal, 0);

  return {
    ok: errors.length === 0 && !!date,
    errors,
    date: date!,
    address,
    pricedItems,
    totalPrice,
  };
}
