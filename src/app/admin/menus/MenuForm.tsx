"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createMenuAction, updateMenuAction, type MenuActionState } from "@/app/actions/menu";
import { CATEGORY_LABEL, CATEGORIES } from "@/lib/config";
import { useToast } from "@/components/Toast";

type MenuData = {
  id: string;
  name: string;
  description: string;
  category: string;
  pricePerPortion: number;
  minOrder: number;
  imageUrl: string;
  isActive: boolean;
} | null;

const initial: MenuActionState = { ok: false, message: "" };

export function MenuForm({ menu }: { menu: MenuData }) {
  const router = useRouter();
  const { showToast } = useToast();
  const action = menu ? updateMenuAction : createMenuAction;
  const [state, formAction, pending] = useActionState(action, initial);
  const [preview, setPreview] = useState(menu?.imageUrl || "");

  useEffect(() => {
    if (state.ok) {
      showToast(state.message || "Data menu berhasil disimpan.", "success");
      // Refresh server data so the new/updated menu appears in catalog/admin list.
      router.push("/admin/menus?saved=1");
      router.refresh();
    } else if (state.message) {
      showToast(state.message, "error");
    }
  }, [state.ok, state.message, router, showToast]);

  return (
    <form action={formAction} className="space-y-4">
      {menu && <input type="hidden" name="id" value={menu.id} />}
      {state.message && (
        <div className={`rounded-lg border px-3 py-2 text-sm ${state.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>
          {state.message}
        </div>
      )}

      <div>
        <label className="label" htmlFor="name">Nama paket *</label>
        <input className="input" id="name" name="name" required defaultValue={menu?.name || ""} placeholder="Contoh: Nasi Box Ayam Geprek" />
        {state.fieldErrors?.name && <p className="field-error">{state.fieldErrors.name[0]}</p>}
      </div>

      <div>
        <label className="label" htmlFor="description">Deskripsi / rincian isi lauk *</label>
        <textarea className="input" id="description" name="description" required rows={4} defaultValue={menu?.description || ""} placeholder="Contoh: Nasi putih, ayam bakar madu, lalapan segar, sambal terasi, tempe goreng." />
        <p className="mt-1 text-xs text-stone-500">Tip: tulis komponen menu dipisah koma/enter agar rincian isi paket tampil jelas di katalog (contoh: nasi, lauk utama, sayur, pelengkap).</p>
        {state.fieldErrors?.description && <p className="field-error">{state.fieldErrors.description[0]}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="category">Kategori *</label>
          <select className="input" id="category" name="category" defaultValue={menu?.category || "HARIAN"} required>
            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
          {state.fieldErrors?.category && <p className="field-error">{state.fieldErrors.category[0]}</p>}
        </div>
        <div>
          <label className="label" htmlFor="pricePerPortion">Harga per porsi (Rp) *</label>
          <input className="input" id="pricePerPortion" name="pricePerPortion" type="number" min={1} required defaultValue={menu?.pricePerPortion ?? ""} placeholder="contoh: 25000" />
          {state.fieldErrors?.pricePerPortion && <p className="field-error">{state.fieldErrors.pricePerPortion[0]}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="minOrder">Minimal order (porsi) *</label>
          <input className="input" id="minOrder" name="minOrder" type="number" min={1} required defaultValue={menu?.minOrder ?? 1} />
          {state.fieldErrors?.minOrder && <p className="field-error">{state.fieldErrors.minOrder[0]}</p>}
        </div>
        <div className="flex items-end pb-2">
          <label className="inline-flex items-center gap-2 text-sm text-stone-700">
            <input type="checkbox" name="isActive" defaultChecked={menu?.isActive ?? true} className="h-4 w-4 rounded border-stone-300" />
            Menu aktif (tampil di katalog)
          </label>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="imageUrl">URL foto menu (opsional jika upload file)</label>
        <input className="input" id="imageUrl" name="imageUrl" defaultValue={menu?.imageUrl?.startsWith("http") ? menu.imageUrl : ""} placeholder="https://..." onChange={(e) => setPreview(e.target.value)} />
        <p className="mt-1 text-xs text-stone-500">Bisa isi URL gambar, atau unggah file di bawah (upload akan dipakai jika diisi).</p>
      </div>

      <div>
        <label className="label" htmlFor="imageFile">Upload foto menu {menu ? "(opsional saat edit)" : "*"}</label>
        <input className="input text-sm file:mr-3 file:rounded-md file:border-0 file:bg-amber-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-amber-800" id="imageFile" name="imageFile" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) setPreview(URL.createObjectURL(f));
        }} />
        {state.fieldErrors?.imageUrl && <p className="field-error">{state.fieldErrors.imageUrl[0]}</p>}
      </div>

      {preview && (
        <div>
          <p className="label">Preview foto</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Preview" className="h-36 w-full max-w-sm rounded-lg object-cover border border-stone-200 bg-stone-50" />
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-2">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Menyimpan..." : menu ? "Simpan Perubahan" : "Tambah Menu"}
        </button>
        {menu && (
          <button type="button" className="btn btn-outline" onClick={() => router.push("/admin/menus")}>Batal Edit</button>
        )}
      </div>
    </form>
  );
}
