"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORY_LABEL, CategoryValue, LEAD_TIME_DAYS } from "@/lib/config";
import { formatIDR } from "@/lib/format";
import { useToast } from "@/components/Toast";
import { createQuickOrderAction } from "@/app/actions/quick-order";

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  category: CategoryValue;
  pricePerPortion: number;
  minOrder: number;
  imageUrl: string;
  isActive: boolean;
};

type CartItem = { menuId: string; quantity: number; specialNotes: string };

const CART_KEY = "catering_cart";
const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'>
    <defs>
      <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0%' stop-color='#f5efe6'/>
        <stop offset='100%' stop-color='#e7dccb'/>
      </linearGradient>
    </defs>
    <rect width='800' height='600' fill='url(#g)'/>
    <circle cx='400' cy='250' r='86' fill='#d6c7ae'/>
    <path d='M340 270c18 28 42 42 60 42s42-14 60-42' fill='none' stroke='#8a6a43' stroke-width='10' stroke-linecap='round'/>
    <circle cx='370' cy='235' r='8' fill='#8a6a43'/>
    <circle cx='430' cy='235' r='8' fill='#8a6a43'/>
    <text x='400' y='390' text-anchor='middle' font-family='Georgia, serif' font-size='34' fill='#7c5a36'>Foto menu belum tersedia</text>
    <text x='400' y='430' text-anchor='middle' font-family='Arial, sans-serif' font-size='20' fill='#8a7a66'>Dapur Rasa Catering</text>
  </svg>`);

function normalizeCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x) => x && typeof (x as CartItem).menuId === "string")
    .map((x) => {
      const item = x as Partial<CartItem>;
      const qty = Number(item.quantity);
      return {
        menuId: String(item.menuId),
        // keep user's chosen qty (including 1/2/3) without forcing minOrder silently
        quantity: Number.isFinite(qty) ? Math.max(0, Math.floor(qty)) : 0,
        specialNotes: typeof item.specialNotes === "string" ? item.specialNotes : "",
      };
    })
    .filter((x) => x.quantity > 0 || x.specialNotes);
}

function loadCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    return normalizeCart(JSON.parse(raw));
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

function parseComposition(description: string): string[] {
  return description
    .split(/\n|•|- |\u2022|;/)
    .map((s) => s.replace(/^[\s\-*•]+/, "").trim())
    .filter((s) => s.length > 0);
}

function MenuImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgSrc = !src || failedSrc === src ? FALLBACK_IMAGE : src;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        if (src) setFailedSrc(src);
      }}
    />
  );
}

type SortKey = "recommended" | "name" | "price_asc" | "price_desc";

export function CatalogClient({ menus }: { menus: MenuItem[] }) {
  const { showToast } = useToast();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"ALL" | CategoryValue>("ALL");
  const [sort, setSort] = useState<SortKey>("recommended");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [draftQty, setDraftQty] = useState<Record<string, number>>({});
  const [confirmMenu, setConfirmMenu] = useState<MenuItem | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const stored = loadCart();
      // Sync with active menu list: drop items for menus no longer available.
      const activeIds = new Set(menus.map((m) => m.id));
      const synced = stored.filter((c) => activeIds.has(c.menuId));
      if (synced.length !== stored.length) {
        showToast("Sebagian item keranjang dihapus karena menu tidak lagi tersedia.", "info");
      }
      setCart(synced);
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, [menus, showToast]);

  useEffect(() => {
    if (loaded) saveCart(cart);
  }, [cart, loaded]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = menus.filter((m) => {
      if (category !== "ALL" && m.category !== category) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        CATEGORY_LABEL[m.category].toLowerCase().includes(q)
      );
    });
    list = [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name, "id");
      if (sort === "price_asc") return a.pricePerPortion - b.pricePerPortion || a.name.localeCompare(b.name, "id");
      if (sort === "price_desc") return b.pricePerPortion - a.pricePerPortion || a.name.localeCompare(b.name, "id");
      return a.category.localeCompare(b.category) || a.name.localeCompare(b.name, "id");
    });
    return list;
  }, [menus, query, category, sort]);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  function qtyInCart(menuId: string) {
    return cart.find((c) => c.menuId === menuId)?.quantity ?? 0;
  }

  function getDraftQty(menu: MenuItem) {
    if (draftQty[menu.id] != null) return draftQty[menu.id];
    const inCart = cart.find((c) => c.menuId === menu.id);
    // default to 1 so user can choose 1/2/3 naturally; minOrder warning is shown clearly if below.
    return inCart ? inCart.quantity : 1;
  }

  function setMenuDraft(menuId: string, value: number) {
    const safe = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
    setDraftQty((prev) => ({ ...prev, [menuId]: safe }));
  }

  function addOrUpdateCart(menu: MenuItem) {
    const qty = Math.max(0, Math.floor(Number(getDraftQty(menu)) || 0));
    if (qty <= 0) {
      setNotice(`Masukkan jumlah porsi untuk "${menu.name}".`);
      showToast(`Jumlah porsi "${menu.name}" belum diisi.`, "error");
      window.setTimeout(() => setNotice(null), 2600);
      return;
    }
    if (qty < menu.minOrder) {
      setNotice(`"${menu.name}" belum ditambahkan. Minimal order ${menu.minOrder} porsi (saat ini ${qty}).`);
      showToast(`"${menu.name}" minimal ${menu.minOrder} porsi. Anda bisa klik "Set ke ${menu.minOrder}".`, "error");
      window.setTimeout(() => setNotice(null), 3200);
      return;
    }
    // Tampilkan konfirmasi Yes/No sebelum menyimpan pesanan ke DB.
    setConfirmMenu(menu);
  }

  async function confirmAddOrder() {
    if (!confirmMenu) return;
    const menu = confirmMenu;
    const qty = Math.max(0, Math.floor(Number(getDraftQty(menu)) || 0));
    if (qty < menu.minOrder) {
      showToast(`"${menu.name}" minimal ${menu.minOrder} porsi.`, "error");
      setConfirmMenu(null);
      return;
    }
    setSubmitting(true);
    try {
      const res = await createQuickOrderAction({ menuId: menu.id, quantity: qty });
      if (!res.ok) {
        showToast(res.message, "error");
        // Jika belum login/alamat belum lengkap, arahkan ke tempat yang sesuai.
        if (res.message.toLowerCase().includes("login")) {
          router.push(`/login?next=${encodeURIComponent("/")}`);
        } else if (res.message.toLowerCase().includes("alamat profil")) {
          router.push("/checkout");
        }
        return;
      }

      // Simpan juga ke keranjang lokal sebagai jejak pilihan user (tanpa menimpa data pesanan DB).
      setCart((prev) => {
        const idx = prev.findIndex((p) => p.menuId === menu.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: qty };
          return next;
        }
        return [...prev, { menuId: menu.id, quantity: qty, specialNotes: "" }];
      });
      setDraftQty((prev) => ({ ...prev, [menu.id]: qty }));
      setNotice(`${menu.name} berhasil dipesan (${qty} porsi).`);
      showToast(res.message, "success");
      setConfirmMenu(null);
      router.push("/orders?toast=order-created");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  function removeFromCart(menu: MenuItem) {
    setCart((prev) => prev.filter((p) => p.menuId !== menu.id));
    setDraftQty((prev) => ({ ...prev, [menu.id]: 1 }));
    setNotice(`"${menu.name}" dihapus dari keranjang.`);
    showToast(`"${menu.name}" dihapus dari keranjang.`, "info");
    window.setTimeout(() => setNotice(null), 2000);
  }

  const categories: Array<"ALL" | CategoryValue> = ["ALL", "HARIAN", "PRASMANAN", "NASI_BOX"];

  return (
    <div className="space-y-6">
      <div className="card p-4 sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-3 flex-1">
            <div className="grid gap-3 md:grid-cols-[1fr_220px]">
              <div>
                <label className="label" htmlFor="search">Cari paket menu</label>
                <input
                  id="search"
                  className="input"
                  placeholder="Cari nama paket atau isi lauk... (mis. ayam, rendang, sambal)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="sort">Urutkan</label>
                <select id="sort" className="input" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                  <option value="recommended">Rekomendasi</option>
                  <option value="name">Nama (A-Z)</option>
                  <option value="price_asc">Harga terendah</option>
                  <option value="price_desc">Harga tertinggi</option>
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                    category === c
                      ? "border-amber-700 bg-amber-700 text-white"
                      : "border-stone-200 bg-white text-stone-700 hover:border-amber-300"
                  }`}
                >
                  {c === "ALL" ? "Semua" : CATEGORY_LABEL[c]}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950 border border-amber-100">
            <div>
              <div className="font-semibold">Keranjang</div>
              <div className="text-amber-800">{cartCount} porsi dipilih</div>
            </div>
            <Link href="/checkout" className="btn btn-primary btn-sm">Lihat & Checkout</Link>
          </div>
        </div>
        {notice && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 border border-emerald-100">{notice}</p>}
      </div>

      <div className="flex items-center justify-between text-sm text-stone-600">
        <p>Menampilkan <span className="font-semibold text-stone-800">{filtered.length}</span> paket menu.</p>
        <p className="hidden sm:block">Atur porsi langsung di kartu menu, lalu klik Tambah/Update.</p>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-lg font-semibold text-stone-800">Menu tidak ditemukan</p>
          <p className="mt-1 text-stone-500">Coba kata kunci lain atau pilih kategori &quot;Semua&quot;.</p>
        </div>
      ) : (
        <div className="grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((menu) => {
            const inCart = qtyInCart(menu.id);
            const draft = getDraftQty(menu);
            const belowMin = draft > 0 && draft < menu.minOrder;
            const subtotal = Math.max(0, draft) * menu.pricePerPortion;
            return (
              <article key={menu.id} className="card flex h-full flex-col overflow-hidden">
                <button type="button" onClick={() => setSelected(menu)} className="relative block h-48 w-full flex-none overflow-hidden bg-stone-100 text-left">
                  <MenuImage src={menu.imageUrl} alt={menu.name} className="h-full w-full object-cover object-center" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                    <span className="badge bg-white/95 text-stone-800 border-stone-200 shadow-sm">{CATEGORY_LABEL[menu.category]}</span>
                    <span className="badge bg-emerald-50/95 text-emerald-800 border-emerald-200 shadow-sm">Tersedia</span>
                  </div>
                </button>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl font-bold leading-snug text-stone-900">{menu.name}</h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-stone-600 line-clamp-2 min-h-[2.75rem]">{menu.description}</p>
                    <div className="mt-3 space-y-1 rounded-lg border border-stone-100 bg-stone-50 px-3 py-2 text-xs text-stone-600">
                      <p><span className="font-medium text-stone-700">Min. order:</span> <span className="tabular-nums">{menu.minOrder}</span> porsi</p>
                      <p><span className="font-medium text-stone-700">Lead time:</span> minimal H-{LEAD_TIME_DAYS} sebelum pengiriman</p>
                    </div>
                    <div className="mt-3 flex min-h-[28px] flex-wrap items-center gap-2 text-xs">
                      {inCart > 0 && <span className="rounded-md border border-amber-100 bg-amber-50 px-2 py-1 text-amber-800">Di keranjang: <span className="tabular-nums">{inCart}</span> porsi</span>}
                    </div>
                  </div>

                  <div className="mt-auto border-t border-stone-100 pt-4">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <div className="text-xs text-stone-500">Harga per porsi</div>
                        <div className="text-lg font-bold tabular-nums text-amber-800">{formatIDR(menu.pricePerPortion)}</div>
                      </div>
                      <button onClick={() => setSelected(menu)} className="btn btn-outline btn-sm shrink-0">Lihat Detail</button>
                    </div>

                    <div className="mt-3">
                      <label className="label" htmlFor={`qty-${menu.id}`}>Jumlah porsi</label>
                      <div className="flex items-center gap-2">
                        <button type="button" className="btn btn-outline btn-sm h-10 w-10 !px-0 shrink-0" onClick={() => setMenuDraft(menu.id, draft - 1)} aria-label={`Kurangi porsi ${menu.name}`}>−</button>
                        <input
                          id={`qty-${menu.id}`}
                          type="number"
                          min={0}
                          step={1}
                          inputMode="numeric"
                          className={`input h-10 min-w-0 flex-1 px-2 text-center tabular-nums ${belowMin ? "border-red-400 bg-red-50" : ""}`}
                          value={draft}
                          onChange={(e) => setMenuDraft(menu.id, Number(e.target.value))}
                        />
                        <button type="button" className="btn btn-outline btn-sm h-10 w-10 !px-0 shrink-0" onClick={() => setMenuDraft(menu.id, draft + 1)} aria-label={`Tambah porsi ${menu.name}`}>+</button>
                      </div>
                      <div className="mt-2 min-h-[2.5rem] text-xs">
                        {belowMin ? (
                          <div className="rounded-md border border-red-100 bg-red-50 px-2 py-1.5 text-red-700 leading-relaxed">
                            Minimal <span className="font-semibold tabular-nums">{menu.minOrder}</span> porsi (saat ini <span className="tabular-nums">{draft}</span>).{" "}
                            <button type="button" className="font-semibold underline underline-offset-2" onClick={() => setMenuDraft(menu.id, menu.minOrder)}>
                              Set ke {menu.minOrder}
                            </button>
                          </div>
                        ) : (
                          <p className="px-0.5 py-1.5 text-stone-500">Subtotal: <span className="font-semibold tabular-nums text-stone-800">{formatIDR(subtotal)}</span></p>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex items-stretch gap-2">
                      <button onClick={() => addOrUpdateCart(menu)} className="btn btn-primary btn-sm min-h-10 flex-1">
                        {inCart > 0 ? "Update Keranjang" : "Tambah"}
                      </button>
                      {inCart > 0 && (
                        <button onClick={() => removeFromCart(menu)} className="btn btn-outline btn-sm min-h-10 shrink-0">
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={`Detail ${selected.name}`}>
          <div className="absolute inset-0 bg-stone-900/45" onClick={() => setSelected(null)} />
          <div className="relative z-10 max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white border border-stone-200 shadow-xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-stone-200 bg-white/95 px-5 py-4 backdrop-blur">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="badge bg-amber-50 text-amber-800 border-amber-200">{CATEGORY_LABEL[selected.category]}</span>
                  <span className="badge bg-emerald-50 text-emerald-800 border-emerald-200">Tersedia</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-stone-900">{selected.name}</h2>
                <p className="text-sm text-stone-500 mt-0.5">Informasi lengkap paket menu.</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="btn btn-outline btn-sm">Tutup</button>
            </div>

            <div className="grid gap-6 p-5 md:grid-cols-[1fr_1fr]">
              <div>
                <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                  <MenuImage src={selected.imageUrl} alt={selected.name} className="w-full aspect-[4/3] object-cover" />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-stone-50 border border-stone-200 p-3">
                    <p className="text-stone-500 text-xs">Harga per porsi</p>
                    <p className="font-bold text-amber-800 text-lg">{formatIDR(selected.pricePerPortion)}</p>
                  </div>
                  <div className="rounded-lg bg-stone-50 border border-stone-200 p-3">
                    <p className="text-stone-500 text-xs">Minimal order</p>
                    <p className="font-bold text-stone-900 text-lg">{selected.minOrder} porsi</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-stone-900">Deskripsi & Isi Paket</h3>
                  <p className="mt-2 text-sm text-stone-700 leading-relaxed">{selected.description}</p>
                  <ul className="mt-3 space-y-1.5 text-sm text-stone-700">
                    {parseComposition(selected.description).map((item, i) => (
                      <li key={i} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-600 flex-none" /><span>{item}</span></li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4">
                  <h3 className="font-semibold text-stone-900 mb-2">Ketentuan Pemesanan</h3>
                  <ul className="text-sm text-stone-700 space-y-1.5">
                    <li>• Kategori: <span className="font-medium">{CATEGORY_LABEL[selected.category]}</span>.</li>
                    <li>• Minimal pemesanan paket ini: <span className="font-semibold">{selected.minOrder} porsi</span>.</li>
                    <li>• Lead time pengiriman: <span className="font-semibold">minimal H-{LEAD_TIME_DAYS}</span> sebelum tanggal kirim.</li>
                    <li>• Harga dihitung per porsi/satuan (Rupiah) dan total dikalkulasi otomatis.</li>
                    <li>• Catatan alergi/request khusus dapat diisi per item saat checkout.</li>
                  </ul>
                </div>

                <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-700">
                  <p className="font-medium text-stone-900">Cara memesan paket ini</p>
                  <p className="mt-1">Tutup detail ini, lalu atur jumlah porsi pada kartu menu, kemudian klik <span className="font-semibold">Tambah</span>. Anda akan diminta konfirmasi <span className="font-semibold">Yes / No</span> sebelum pesanan disimpan.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmMenu && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Konfirmasi tambah pesanan">
          <div className="absolute inset-0 bg-stone-900/45" onClick={() => !submitting && setConfirmMenu(null)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-stone-200 bg-white p-5 shadow-xl">
            <p className="text-sm font-semibold text-amber-700">Konfirmasi Pesanan</p>
            <h3 className="mt-1 font-display text-xl font-bold text-stone-900">Tambah pesanan ini?</h3>
            <p className="mt-2 text-sm text-stone-600">
              Anda akan memesan <span className="font-semibold text-stone-900">{confirmMenu.name}</span> sebanyak <span className="font-semibold text-stone-900 tabular-nums">{getDraftQty(confirmMenu)}</span> porsi.
            </p>
            <div className="mt-3 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-700 space-y-1">
              <p>Harga/porsi: <span className="font-semibold tabular-nums">{formatIDR(confirmMenu.pricePerPortion)}</span></p>
              <p>Estimasi total: <span className="font-semibold tabular-nums text-amber-800">{formatIDR(confirmMenu.pricePerPortion * Math.max(0, getDraftQty(confirmMenu)))}</span></p>
              <p className="text-xs text-stone-500">Pesanan akan disimpan ke database dengan status Menunggu Konfirmasi.</p>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button type="button" className="btn btn-outline" onClick={() => setConfirmMenu(null)} disabled={submitting}>No</button>
              <button type="button" className="btn btn-primary" onClick={confirmAddOrder} disabled={submitting}>
                {submitting ? "Menyimpan..." : "Yes, Pesan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
