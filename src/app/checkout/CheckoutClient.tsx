"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createOrderAction, type OrderActionState } from "@/app/actions/order";
import { formatIDR } from "@/lib/format";
import { CATEGORY_LABEL, CategoryValue, STATUS_LABEL } from "@/lib/config";
import { formatDateID } from "@/lib/date";
import { useToast } from "@/components/Toast";

type MenuLite = {
  id: string;
  name: string;
  category: string;
  pricePerPortion: number;
  minOrder: number;
  imageUrl: string;
  description: string;
};

type CartItem = { menuId: string; quantity: number; specialNotes: string };
const CART_KEY = "catering_cart";

function normalizeCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x) => x && typeof (x as CartItem).menuId === "string")
    .map((x) => {
      const item = x as Partial<CartItem>;
      const qty = Number(item.quantity);
      return {
        menuId: String(item.menuId),
        quantity: Number.isFinite(qty) ? Math.max(0, Math.floor(qty)) : 0,
        specialNotes: typeof item.specialNotes === "string" ? item.specialNotes : "",
      };
    });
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

const initial: OrderActionState = { ok: false, message: "" };

export function CheckoutClient({ menus, minDate, leadDays, defaultAddress }: { menus: MenuLite[]; minDate: string; leadDays: number; defaultAddress: string }) {
  const { showToast } = useToast();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState(minDate);
  const [deliveryAddress, setDeliveryAddress] = useState(defaultAddress);
  const [deliveryNote, setDeliveryNote] = useState("");
  const [clientError, setClientError] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [dpFileName, setDpFileName] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState(createOrderAction, initial);

  useEffect(() => {
    if (!state.ok && state.message) {
      showToast(state.message, "error");
    }
  }, [state, showToast]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const stored = loadCart();
      const activeIds = new Set(menus.map((m) => m.id));
      const synced = stored.filter((c) => activeIds.has(c.menuId));
      if (synced.length !== stored.length) showToast("Sebagian item keranjang disesuaikan karena menu tidak aktif.", "info");
      setCart(synced);
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, [menus, showToast]);
  useEffect(() => {
    if (loaded) saveCart(cart);
  }, [cart, loaded]);

  const menuMap = useMemo(() => new Map(menus.map((m) => [m.id, m])), [menus]);

  const lines = useMemo(() => {
    return cart
      .map((c) => {
        const menu = menuMap.get(c.menuId);
        if (!menu) return null;
        return { ...c, menu, subtotal: c.quantity * menu.pricePerPortion };
      })
      .filter(Boolean) as Array<CartItem & { menu: MenuLite; subtotal: number }>;
  }, [cart, menuMap]);

  const total = lines.reduce((s, l) => s + l.subtotal, 0);
  const totalPortions = lines.reduce((s, l) => s + l.quantity, 0);

  function updateQty(menuId: string, qty: number) {
    setCart((prev) => prev.map((p) => (p.menuId === menuId ? { ...p, quantity: Math.max(0, Math.floor(qty) || 0) } : p)));
  }
  function stepQty(menuId: string, delta: number) {
    setCart((prev) => prev.map((p) => (p.menuId === menuId ? { ...p, quantity: Math.max(0, p.quantity + delta) } : p)));
  }
  function updateNote(menuId: string, note: string) {
    setCart((prev) => prev.map((p) => (p.menuId === menuId ? { ...p, specialNotes: note } : p)));
  }
  function removeItem(menuId: string) {
    const item = lines.find((l) => l.menuId === menuId);
    setCart((prev) => prev.filter((p) => p.menuId !== menuId));
    showToast(item ? `"${item.menu.name}" dihapus dari keranjang.` : "Item dihapus dari keranjang.", "info");
  }

  function validateClient(): string | null {
    if (lines.length === 0) return "Keranjang masih kosong. Tambahkan paket menu terlebih dahulu.";
    for (const l of lines) {
      if (!Number.isInteger(l.quantity) || l.quantity <= 0) {
        return `Jumlah porsi "${l.menu.name}" harus lebih dari 0.`;
      }
      if (l.quantity < l.menu.minOrder) {
        return `Jumlah porsi "${l.menu.name}" minimal ${l.menu.minOrder} porsi (saat ini ${l.quantity}). Gunakan tombol penyesuaian ke minimal.`;
      }
    }
    if (!deliveryDate) return "Tanggal pengiriman wajib diisi.";
    if (deliveryDate < minDate) return `Tanggal pengiriman minimal H-${leadDays}. Paling awal: ${minDate}.`;
    if (deliveryAddress.trim().length < 10) return "Alamat pengiriman minimal 10 karakter.";
    return null;
  }

  function handleOpenReview(e: React.FormEvent) {
    e.preventDefault();
    const err = validateClient();
    if (err) {
      setClientError(err);
      setShowReview(false);
      showToast(err, "error");
      return;
    }
    setClientError(null);
    setShowReview(true);
    showToast("Ringkasan pesanan siap dikonfirmasi.", "info");
    window.setTimeout(() => document.getElementById("review-panel")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const err = validateClient();
    if (err) {
      e.preventDefault();
      setClientError(err);
      setShowReview(false);
      showToast(err, "error");
      return;
    }
    setClientError(null);
    // allow submit
  }

  const itemsJson = JSON.stringify(lines.map((l) => ({ menuId: l.menuId, quantity: l.quantity, specialNotes: l.specialNotes })));

  const deliveryDateObj = deliveryDate ? new Date(deliveryDate + "T00:00:00") : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_0.95fr]">
      <div className="space-y-4">
        <div className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-stone-900">1. Item Pesanan</h2>
              <p className="text-sm text-stone-500">Atur porsi per paket (minimal sesuai ketentuan) dan catatan alergi/request.</p>
            </div>
            <Link href="/" className="text-sm font-medium text-amber-800 hover:underline">+ Tambah menu</Link>
          </div>

          {!loaded ? (
            <p className="mt-4 text-sm text-stone-500">Memuat keranjang...</p>
          ) : lines.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center">
              <p className="font-semibold text-stone-800">Keranjang Anda kosong</p>
              <p className="mt-1 text-sm text-stone-500">Pilih paket menu dulu dari katalog.</p>
              <Link href="/" className="btn btn-primary btn-sm mt-4">Buka Katalog</Link>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {lines.map((l) => {
                const belowMin = l.quantity < l.menu.minOrder;
                return (
                  <div key={l.menuId} className="rounded-xl border border-stone-200 p-4">
                    <div className="flex gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.menu.imageUrl} alt={l.menu.name} className="h-24 w-24 rounded-lg object-cover bg-stone-100 flex-none" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="badge bg-stone-100 text-stone-700 border-stone-200">{CATEGORY_LABEL[l.menu.category as CategoryValue] || l.menu.category}</span>
                              <span className="text-xs text-stone-500">Min. order {l.menu.minOrder} porsi</span>
                            </div>
                            <h3 className="mt-1 font-semibold text-stone-900">{l.menu.name}</h3>
                            <p className="text-sm text-stone-500 mt-0.5">{formatIDR(l.menu.pricePerPortion)} / porsi</p>
                          </div>
                          <button type="button" onClick={() => removeItem(l.menuId)} className="text-xs font-medium text-red-600 hover:underline">Hapus</button>
                        </div>

                        <div className="mt-3 grid gap-3 sm:grid-cols-[220px_1fr]">
                          <div>
                            <label className="label" htmlFor={`qty-${l.menuId}`}>Jumlah porsi *</label>
                            <div className="flex items-center gap-2">
                              <button type="button" onClick={() => stepQty(l.menuId, -1)} className="btn btn-outline btn-sm !px-3" aria-label="Kurangi porsi">−</button>
                              <input
                                id={`qty-${l.menuId}`}
                                type="number"
                                min={0}
                                step={1}
                                inputMode="numeric"
                                value={l.quantity}
                                onChange={(e) => updateQty(l.menuId, Number(e.target.value))}
                                className={`input text-center !px-2 ${belowMin ? "border-red-400 bg-red-50" : ""}`}
                              />
                              <button type="button" onClick={() => stepQty(l.menuId, 1)} className="btn btn-outline btn-sm !px-3" aria-label="Tambah porsi">+</button>
                            </div>
                            {belowMin ? (
                              <div className="mt-1">
                                <p className="field-error">Minimal {l.menu.minOrder} porsi untuk paket ini (saat ini {l.quantity}).</p>
                                <button type="button" onClick={() => { updateQty(l.menuId, l.menu.minOrder); showToast(`Jumlah "${l.menu.name}" disesuaikan ke ${l.menu.minOrder} porsi.`, "success"); }} className="mt-1 text-xs font-semibold text-amber-800 underline">
                                  Sesuaikan ke {l.menu.minOrder} porsi
                                </button>
                              </div>
                            ) : (
                              <p className="mt-1 text-xs text-emerald-700">Jumlah porsi sudah memenuhi minimal order.</p>
                            )}
                          </div>
                          <div>
                            <label className="label">Catatan alergi / request khusus (opsional)</label>
                            <input
                              type="text"
                              value={l.specialNotes}
                              onChange={(e) => updateNote(l.menuId, e.target.value)}
                              className="input"
                              placeholder="Contoh: tanpa kacang, alergi seafood, pisahkan sambal"
                              maxLength={300}
                            />
                            <p className="mt-1 text-xs text-stone-500">Catatan ini akan diteruskan ke dapur.</p>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 text-sm">
                          <span className="text-stone-600">Subtotal ({l.quantity} porsi)</span>
                          <span className="font-semibold text-stone-900">{formatIDR(l.subtotal)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Review panel */}
        {showReview && lines.length > 0 && !clientError && (
          <div id="review-panel" className="card p-5 border-amber-200 bg-amber-50/40">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-amber-800">2. Konfirmasi Pesanan</p>
                <h2 className="font-display text-xl font-bold text-stone-900">Tinjau Ringkasan Sebelum Kirim</h2>
                <p className="text-sm text-stone-600 mt-1">Pastikan detail pesanan sudah benar. Setelah dikonfirmasi, pesanan akan dibuat dengan status <span className="font-semibold">{STATUS_LABEL.MENUNGGU_KONFIRMASI}</span>.</p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-white border border-stone-200 p-4">
                <h3 className="font-semibold text-stone-900 mb-3">Detail Pengiriman</h3>
                <dl className="space-y-2 text-sm">
                  <div><dt className="text-stone-500">Tanggal kirim</dt><dd className="font-medium text-stone-900">{deliveryDateObj ? formatDateID(deliveryDateObj) : "-"}</dd></div>
                  <div><dt className="text-stone-500">Alamat</dt><dd className="text-stone-800 whitespace-pre-wrap">{deliveryAddress || "-"}</dd></div>
                  <div><dt className="text-stone-500">Catatan pengiriman</dt><dd className="text-stone-800">{deliveryNote || "-"}</dd></div>
                  <div><dt className="text-stone-500">Bukti DP</dt><dd className="text-stone-800">{dpFileName ? <span className="text-emerald-700 font-medium">Siap diunggah: {dpFileName}</span> : <span className="text-stone-500">Belum diunggah (opsional)</span>}</dd></div>
                </dl>
              </div>
              <div className="rounded-xl bg-white border border-stone-200 p-4">
                <h3 className="font-semibold text-stone-900 mb-3">Ringkasan Biaya</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-stone-600">Jumlah paket</span><span>{lines.length} paket</span></div>
                  <div className="flex justify-between"><span className="text-stone-600">Total porsi</span><span>{totalPortions} porsi</span></div>
                  <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold"><span>Total tagihan</span><span className="text-amber-800">{formatIDR(total)}</span></div>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-white border border-stone-200 p-4">
              <h3 className="font-semibold text-stone-900 mb-3">Item yang Dipesan</h3>
              <div className="space-y-3">
                {lines.map((l) => (
                  <div key={l.menuId} className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3 last:border-0 last:pb-0 text-sm">
                    <div>
                      <p className="font-medium text-stone-900">{l.menu.name} <span className="text-stone-500 font-normal">({CATEGORY_LABEL[l.menu.category as CategoryValue]})</span></p>
                      <p className="text-stone-600">{l.quantity} porsi x {formatIDR(l.menu.pricePerPortion)}</p>
                      {l.specialNotes ? <p className="text-amber-800 text-xs mt-1">Catatan: {l.specialNotes}</p> : <p className="text-stone-400 text-xs mt-1">Tanpa catatan khusus</p>}
                    </div>
                    <p className="font-semibold text-stone-900 whitespace-nowrap">{formatIDR(l.subtotal)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="card p-5">
          <h2 className="font-display text-xl font-bold text-stone-900">2. Detail Pengiriman & Pembayaran</h2>
          <p className="text-sm text-stone-500 mt-1">Lengkapi data, lalu tinjau konfirmasi sebelum pesanan dibuat.</p>
          <form action={formAction} onSubmit={handleSubmit} className="mt-4 space-y-4">
            <input type="hidden" name="itemsJson" value={itemsJson} />

            {(clientError || (!state.ok && state.message)) && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                <p className="font-semibold">{clientError || state.message}</p>
                {state.errors && state.errors.length > 0 && (
                  <ul className="mt-1 list-disc pl-5 space-y-0.5">
                    {state.errors.map((er, i) => <li key={i}>{er}</li>)}
                  </ul>
                )}
              </div>
            )}

            <div>
              <label className="label" htmlFor="deliveryDate">Tanggal pengiriman <span className="text-red-500">*</span></label>
              <input
                id="deliveryDate"
                name="deliveryDate"
                type="date"
                className="input"
                min={minDate}
                value={deliveryDate}
                onChange={(e) => { setDeliveryDate(e.target.value); setShowReview(false); }}
                required
              />
              <p className="mt-1 text-xs text-stone-500">Minimal H-{leadDays} dari hari ini. Paling awal: <span className="font-medium">{minDate}</span>.</p>
            </div>

            <div>
              <label className="label" htmlFor="deliveryAddress">Alamat pengiriman / penerima <span className="text-red-500">*</span></label>
              <textarea
                id="deliveryAddress"
                name="deliveryAddress"
                className="input"
                rows={3}
                required
                minLength={10}
                maxLength={300}
                placeholder="Nama penerima, jalan, nomor rumah/gedung, patokan"
                value={deliveryAddress}
                onChange={(e) => { setDeliveryAddress(e.target.value); setShowReview(false); }}
              />
            </div>

            <div>
              <label className="label" htmlFor="deliveryNote">Catatan pengiriman (opsional)</label>
              <input
                id="deliveryNote"
                name="deliveryNote"
                className="input"
                placeholder="Contoh: titip satpam, antar sebelum jam 11.00"
                value={deliveryNote}
                onChange={(e) => { setDeliveryNote(e.target.value); setShowReview(false); }}
                maxLength={300}
              />
            </div>

            <div>
              <label className="label" htmlFor="dpProof">Bukti pembayaran DP (opsional)</label>
              <input id="dpProof" name="dpProof" type="file" accept="image/png,image/jpeg,image/webp" className="input text-sm file:mr-3 file:rounded-md file:border-0 file:bg-amber-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-amber-800" onChange={(e) => { setDpFileName(e.target.files?.[0]?.name || null); setShowReview(false); }} />
              <p className="mt-1 text-xs text-stone-500">JPG/PNG/WebP, maks. 3MB. Bisa diunggah nanti dari halaman detail pesanan.</p>
            </div>

            <div className="border-t border-stone-200 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-stone-600"><span>Jumlah paket</span><span>{lines.length}</span></div>
              <div className="flex justify-between text-stone-600"><span>Total porsi</span><span>{totalPortions} porsi</span></div>
              <div className="flex justify-between text-base font-bold text-stone-900 pt-1"><span>Total tagihan</span><span className="text-amber-800">{formatIDR(total)}</span></div>
              <p className="text-xs text-stone-500">*Total dihitung otomatis dari harga per porsi saat ini dan divalidasi ulang di server.</p>
            </div>

            {!showReview ? (
              <button type="button" onClick={handleOpenReview} className="btn btn-primary w-full" disabled={lines.length === 0}>
                Tinjau Konfirmasi Pesanan
              </button>
            ) : (
              <div className="space-y-2">
                <button type="submit" className="btn btn-primary w-full" disabled={pending || lines.length === 0}>
                  {pending ? "Memproses pesanan..." : "Konfirmasi & Buat Pesanan"}
                </button>
                <button type="button" onClick={() => setShowReview(false)} className="btn btn-outline w-full" disabled={pending}>
                  Kembali Ubah Data
                </button>
              </div>
            )}
            <p className="text-[11px] text-stone-500 text-center">Dengan memesan, Anda menyetujui ketentuan minimal order dan jadwal pengiriman H-{leadDays}. Status awal pesanan: <span className="font-medium">Menunggu Konfirmasi</span>.</p>
          </form>
        </div>
      </div>
    </div>
  );
}
