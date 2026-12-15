"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { menuSchema } from "@/lib/validators";
import { saveUploadedImage } from "@/lib/upload";
import { createId } from "@/lib/id";

export type MenuActionState = { ok: boolean; message: string; fieldErrors?: Record<string, string[]> };

function parseMenuForm(formData: FormData) {
  return {
    name: String(formData.get("name") || ""),
    description: String(formData.get("description") || ""),
    category: String(formData.get("category") || ""),
    pricePerPortion: String(formData.get("pricePerPortion") || ""),
    minOrder: String(formData.get("minOrder") || ""),
    imageUrl: String(formData.get("imageUrl") || ""),
    isActive: formData.get("isActive") === "on" || formData.get("isActive") === "true",
  };
}

export async function createMenuAction(_prev: MenuActionState, formData: FormData): Promise<MenuActionState> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, message: "Akses ditolak. Silakan login sebagai admin." };
  }

  const raw = parseMenuForm(formData);
  const file = formData.get("imageFile");
  let imageUrl = raw.imageUrl;

  if (file instanceof File && file.size > 0) {
    try {
      imageUrl = await saveUploadedImage(file, "menus");
    } catch (e: unknown) {
      return { ok: false, message: e instanceof Error ? e.message : "Gagal mengunggah foto menu." };
    }
  }

  const parsed = menuSchema.safeParse({ ...raw, imageUrl });
  if (!parsed.success) {
    return { ok: false, message: "Periksa kembali data menu.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  await prisma.menus.create({ data: { id: createId("mnu"), ...parsed.data, imageUrl } });
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/menus");
  return { ok: true, message: "Paket menu berhasil ditambahkan." };
}

export async function updateMenuAction(_prev: MenuActionState, formData: FormData): Promise<MenuActionState> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, message: "Akses ditolak. Silakan login sebagai admin." };
  }
  const id = String(formData.get("id") || "");
  if (!id) return { ok: false, message: "ID menu tidak valid." };

  const existing = await prisma.menus.findUnique({ where: { id } });
  if (!existing) return { ok: false, message: "Menu tidak ditemukan." };

  const raw = parseMenuForm(formData);
  const file = formData.get("imageFile");
  let imageUrl = raw.imageUrl || existing.imageUrl;

  if (file instanceof File && file.size > 0) {
    try {
      imageUrl = await saveUploadedImage(file, "menus");
    } catch (e: unknown) {
      return { ok: false, message: e instanceof Error ? e.message : "Gagal mengunggah foto menu." };
    }
  }

  const parsed = menuSchema.safeParse({ ...raw, imageUrl, isActive: raw.isActive });
  if (!parsed.success) {
    return { ok: false, message: "Periksa kembali data menu.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  await prisma.menus.update({ where: { id }, data: { ...parsed.data, imageUrl } });
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/menus");
  return { ok: true, message: "Paket menu berhasil diperbarui." };
}

export async function deleteMenuAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
  } catch {
    redirect("/login?next=/admin/menus&toast=forbidden");
  }
  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin/menus?toast=menu-deleted");
  const used = await prisma.order_items.count({ where: { menuId: id } });
  if (used > 0) {
    // soft-disable instead of breaking history
    await prisma.menus.update({ where: { id }, data: { isActive: false } });
  } else {
    await prisma.menus.delete({ where: { id } });
  }
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/menus");
  redirect("/admin/menus?toast=menu-deleted");
}

export async function toggleMenuActiveAction(formData: FormData): Promise<void> {
  try {
    await requireAdmin();
  } catch {
    redirect("/login?next=/admin/menus&toast=forbidden");
  }
  const id = String(formData.get("id") || "");
  const active = String(formData.get("active") || "") === "true";
  if (!id) redirect("/admin/menus?toast=menu-toggled");
  await prisma.menus.update({ where: { id }, data: { isActive: !active } });
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/menus");
  redirect("/admin/menus?toast=menu-toggled");
}
