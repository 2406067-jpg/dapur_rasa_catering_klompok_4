import { z } from "zod";
import { CATEGORIES, ORDER_STATUSES } from "./config";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  email: z.string().trim().toLowerCase().email("Format email tidak valid"),
  phone: z.string().trim().min(8, "Nomor HP minimal 8 digit").max(20).optional().or(z.literal("")),
  address: z.string().trim().max(200).optional().or(z.literal("")),
  password: z.string().min(6, "Password minimal 6 karakter").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const menuSchema = z.object({
  name: z.string().trim().min(2, "Nama paket wajib diisi").max(100),
  description: z.string().trim().min(5, "Deskripsi isi lauk minimal 5 karakter").max(500),
  category: z.enum(CATEGORIES, { message: "Kategori tidak valid" }),
  pricePerPortion: z.coerce.number().int("Harga harus bilangan bulat").positive("Harga per porsi harus lebih dari 0"),
  minOrder: z.coerce.number().int("Minimal order harus bilangan bulat").min(1, "Minimal order minimal 1 porsi"),
  imageUrl: z.string().trim().min(1, "Foto menu wajib diisi"),
  isActive: z.coerce.boolean().optional().default(true),
});

export const orderItemInputSchema = z.object({
  menuId: z.string().min(1),
  quantity: z.coerce.number().int().positive(),
  specialNotes: z.string().trim().max(300).optional().or(z.literal("")),
});

export const checkoutSchema = z.object({
  deliveryDate: z.string().min(1, "Tanggal pengiriman wajib diisi"),
  deliveryAddress: z.string().trim().min(10, "Alamat pengiriman minimal 10 karakter").max(300),
  deliveryNote: z.string().trim().max(300).optional().or(z.literal("")),
  items: z.array(orderItemInputSchema).min(1, "Keranjang tidak boleh kosong"),
});

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});
