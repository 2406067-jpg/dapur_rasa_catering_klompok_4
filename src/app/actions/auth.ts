"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, clearSession, hashPassword, verifyPassword } from "@/lib/auth";
import { loginSchema, registerSchema } from "@/lib/validators";
import { createId } from "@/lib/id";

export type ActionState = { ok: boolean; message: string; fieldErrors?: Record<string, string[]> };

type Role = "ADMIN" | "CUSTOMER";

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = {
    name: String(formData.get("name") || ""),
    email: String(formData.get("email") || ""),
    phone: String(formData.get("phone") || ""),
    address: String(formData.get("address") || ""),
    password: String(formData.get("password") || ""),
  };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Periksa kembali data pendaftaran.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { name, email, phone, address, password } = parsed.data;

  const existing = await prisma.users.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, message: "Email sudah terdaftar. Silakan login." };
  }

  const user = await prisma.users.create({
    data: {
      id: createId("usr"),
      name,
      email,
      phone: phone || null,
      address: address || null,
      passwordHash: await hashPassword(password),
      role: "CUSTOMER",
    },
  });

  await createSession({ userId: user.id, role: user.role as Role, email: user.email, name: user.name });
  redirect("/?toast=registered");
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = {
    email: String(formData.get("email") || ""),
    password: String(formData.get("password") || ""),
  };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Periksa kembali email dan password.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { email, password } = parsed.data;
  const user = await prisma.users.findUnique({ where: { email } });
  if (!user) {
    return { ok: false, message: "Email atau password salah." };
  }
  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return { ok: false, message: "Email atau password salah." };
  }
  await createSession({ userId: user.id, role: user.role as Role, email: user.email, name: user.name });
  const next = String(formData.get("next") || "");
  if (user.role === "ADMIN") {
    const dest = next.startsWith("/admin") ? next : "/admin";
    redirect(dest.includes("?") ? `${dest}&toast=login` : `${dest}?toast=login`);
  }
  const dest = next && next.startsWith("/") && !next.startsWith("/admin") ? next : "/";
  redirect(dest.includes("?") ? `${dest}&toast=login` : `${dest}?toast=login`);
}

export async function logoutAction() {
  await clearSession();
  redirect("/login?toast=logout");
}

/** Form action helper for non-JS fallback (POSTs to same page/action context). */
export async function logoutToHomeAction() {
  await clearSession();
  redirect("/?toast=logout");
}
