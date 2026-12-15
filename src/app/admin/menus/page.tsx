import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatIDR } from "@/lib/format";
import { CATEGORY_LABEL, CategoryValue } from "@/lib/config";
import { deleteMenuAction, toggleMenuActiveAction } from "@/app/actions/menu";
import { MenuForm } from "./MenuForm";
import { AdminMenuThumb } from "@/components/AdminMenuThumb";
import { AdminDeleteMenuButton } from "./DeleteMenuButton";


export default async function AdminMenusPage({ searchParams }: { searchParams: Promise<{ edit?: string; saved?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/menus");
  if (user.role !== "ADMIN") redirect("/");

  const sp = await searchParams;
  const menus = await prisma.menus.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }], include: { _count: { select: { order_items: true } } } });
  const editing = sp.edit ? menus.find((m) => m.id === sp.edit) ?? null : null;
  const saved = sp.saved === "1";

  return (
    <div className="container-shell py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="text-sm text-amber-800 hover:underline">← Dashboard Admin</Link>
          <h1 className="mt-2 font-display text-3xl font-bold text-stone-900">Kelola Paket Menu</h1>
          <p className="mt-1 text-sm text-stone-600">Tambah, edit, aktif/nonaktifkan, atau hapus paket menu katering.</p>
          {saved && <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Perubahan menu berhasil disimpan. Katalog pelanggan akan menampilkan data terbaru.</p>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="card p-5">
          <h2 className="font-display text-xl font-bold text-stone-900">{editing ? "Edit Paket Menu" : "Tambah Paket Menu Baru"}</h2>
          <p className="text-sm text-stone-500 mt-1">{editing ? `Mengubah: ${editing.name}` : "Isi semua field wajib. Foto bisa URL atau upload file."}</p>
          <div className="mt-4">
            <MenuForm key={editing?.id || "new"} menu={editing ? {
              id: editing.id,
              name: editing.name,
              description: editing.description,
              category: editing.category,
              pricePerPortion: editing.pricePerPortion,
              minOrder: editing.minOrder,
              imageUrl: editing.imageUrl,
              isActive: editing.isActive,
            } : null} />
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-display text-xl font-bold text-stone-900">Daftar Menu ({menus.length})</h2>
          <div className="mt-4 space-y-3">
            {menus.map((m) => (
              <div key={m.id} className={`rounded-xl border p-3 ${m.isActive ? "border-stone-200 bg-white" : "border-stone-200 bg-stone-50 opacity-80"}`}>
                <div className="flex gap-3">
                  <AdminMenuThumb src={m.imageUrl} alt={m.name} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-stone-900">{m.name}</h3>
                          <span className="badge bg-stone-100 text-stone-700 border-stone-200">{CATEGORY_LABEL[m.category as CategoryValue]}</span>
                          {!m.isActive && <span className="badge bg-red-50 text-red-700 border-red-200">Nonaktif</span>}
                        </div>
                        <p className="text-xs text-stone-500 mt-1 line-clamp-2">{m.description}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="font-semibold text-amber-800">{formatIDR(m.pricePerPortion)}/porsi</span>
                      <span className="text-stone-500">Min. {m.minOrder} porsi</span>
                      <span className="text-stone-400">{m._count.order_items} item pesanan</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link href={`/admin/menus?edit=${m.id}`} className="btn btn-outline btn-sm">Edit</Link>
                      <form action={toggleMenuActiveAction}>
                        <input type="hidden" name="id" value={m.id} />
                        <input type="hidden" name="active" value={String(m.isActive)} />
                        <button type="submit" className="btn btn-outline btn-sm">{m.isActive ? "Nonaktifkan" : "Aktifkan"}</button>
                      </form>
                      <form action={deleteMenuAction}>
                        <input type="hidden" name="id" value={m.id} />
                        <AdminDeleteMenuButton hasOrders={m._count.order_items > 0} />
                      </form>
                    </div>
                    {m._count.order_items > 0 && <p className="mt-2 text-[11px] text-stone-500">*Menu sudah pernah dipesan: tombol hapus akan menonaktifkan menu agar histori pesanan aman.</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
