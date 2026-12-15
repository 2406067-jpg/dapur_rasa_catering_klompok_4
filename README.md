# Dapur Rasa Catering — Platform Pemesanan Catering & Paket Makanan Harian

Aplikasi web full-stack untuk pemesanan catering/paket makanan harian. Dibangun dengan **Next.js (App Router) + TypeScript + Tailwind CSS + Prisma + SQLite**.

## Fitur Utama

### Wajib (sudah diimplementasikan)
- **Autentikasi & RBAC**: register pelanggan, login/logout (password di-hash `bcryptjs`), session JWT di cookie httpOnly, proteksi route `/admin/*`, `/orders/*`, `/checkout` via `src/proxy.ts` + pengecekan server-side.
- **Role**:
  - **Guest**: lihat katalog, cari, filter kategori, tambah ke keranjang (localStorage).
  - **Pelanggan (customer)**: checkout, pilih tanggal kirim, catatan alergi/request per item, upload bukti DP, lihat riwayat & detail pesanan sendiri.
  - **Admin**: CRUD paket menu (tambah/edit/hapus/aktif-nonaktif + upload foto), kelola pesanan masuk, konfirmasi & ubah status produksi, lihat bukti DP, rekap produksi dapur.
- **CRUD Paket Menu**: nama, deskripsi isi lauk, kategori (`Harian`/`Prasmanan`/`Nasi Box`), harga per porsi (>0), minimal order (>=1), foto (upload file / URL). Menu yang sudah punya histori pesanan tidak dihapus paksa (di-nonaktifkan) agar histori aman.
- **Katalog**: filter kategori + pencarian real-time (nama/isi lauk/kategori), tampilan harga per porsi, minimal order, foto.
- **Checkout & Validasi (client + server)**:
  - Validasi **minimal porsi per item** sesuai `min_order` menu.
  - Validasi **tanggal pengiriman minimal H-2** (konfigurasi di `src/lib/config.ts` `LEAD_TIME_DAYS`), menolak tanggal lewat / hari ini / kurang dari H-2 dengan pesan error spesifik (menyebut tanggal paling awal).
  - Kalkulasi **subtotal & total tagihan di server** (snapshot harga saat pesan disimpan di `order_items`).
- **Status pesanan**: `Menunggu Konfirmasi` → `Diproses` → `Dikirim` → `Selesai` (admin update, pelanggan melihat di riwayat/detail).
- **Riwayat pesanan pelanggan**: daftar pesanan milik sendiri (terbaru), status, item, catatan, bukti DP, total.

### Pengembangan (juga diimplementasikan)
- **Upload bukti pembayaran DP**: saat checkout atau upload ulang dari detail pesanan (sebelum selesai). File disimpan di `public/uploads/dp/` dan tampil di detail pelanggan & admin.
- **Catatan alergi/request khusus per item**: input per item di checkout, disimpan di `order_items.specialNotes`, tampil di detail pesanan dan rekap dapur.
- **Rekap Produksi Harian Dapur** (`/admin/production`): filter tanggal pengiriman & status, rekap total porsi per paket menu dan per kategori, total seluruh porsi, daftar catatan alergi/request khusus, tombol **Cetak/Print**.

## Struktur Data (Prisma/SQLite)
- `users`: id, name, email(unique), passwordHash, role (`ADMIN`/`CUSTOMER`), phone?, address?, timestamps
- `menus`: id, name, description, category, pricePerPortion, minOrder, imageUrl, isActive, timestamps
- `orders`: id, code(unique), userId, deliveryDate, deliveryAddress, deliveryNote?, status, totalPrice, dpProofUrl?, dpNote?, timestamps
- `order_items`: id, orderId, menuId, quantity, unitPrice(snapshot), subtotal, specialNotes?

## Akun Seed
- Admin: `admin@catering.test` / `Admin123!`
- Pelanggan: `customer@catering.test` / `Customer123!`

## Setup & Menjalankan (Lokal)

### Prasyarat
- Node.js 20+ (disarankan sesuai environment Next.js)

### 1) Install dependensi
```bash
npm install
```

### 2) Siapkan environment
```bash
cp .env.example .env
```
Edit `SESSION_SECRET` dengan string acak yang panjang untuk produksi.

> **Default:** SQLite (`file:./dev.db`). Untuk MySQL XAMPP, lihat bagian "MySQL XAMPP" di bawah.

### 3) Migrasi/Push schema + seed data
```bash
npm run db:setup
```
Perintah ini menjalankan: `prisma generate` + `prisma db push --force-reset` + seed.

Atau langkah manual:
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 4) Jalankan aplikasi
```bash
npm run dev
```
Buka `http://localhost:3000`.

### Build produksi
```bash
npm run build
npm run start
```

## MySQL XAMPP (siap import)

Project ini juga menyiapkan dukungan MySQL/XAMPP:

- **File SQL siap import:** `database/catering_xampp.sql` (MySQL/MariaDB, `InnoDB`, `utf8mb4`) berisi `CREATE TABLE` + PK/FK/index/check untuk `users`, `menus`, `orders`, `order_items` serta seed data (2 akun, 8 menu, 4 pesanan).
- **Contoh env MySQL:** ada di `.env.example` (`mysql://root:@127.0.0.1:3306/pemesanan_catering`).
- **Panduan lengkap:** lihat [`docs/XAMPP_MYSQL.md`](docs/XAMPP_MYSQL.md).

Ringkas cara pakai:
1. Jalankan Apache + MySQL di XAMPP, buka `http://localhost/phpmyadmin`.
2. Import `database/catering_xampp.sql` ke database `pemesanan_catering` (file sudah include `CREATE DATABASE IF NOT EXISTS`).
3. Untuk menjalankan aplikasi langsung ke MySQL: set `DATABASE_URL` MySQL di `.env`, ubah `provider` di `prisma/schema.prisma` menjadi `"mysql"`, lalu jalankan `npm run db:generate` (+ `db:push`/`db:seed` jika tabel dibuat oleh Prisma). Detail & catatan konsistensi nama tabel ada di `docs/XAMPP_MYSQL.md`.

## Konfigurasi Penting
- `src/lib/config.ts`
  - `LEAD_TIME_DAYS = 2` (minimal H-2). Ubah ke `1` untuk aturan H-1.
  - Label/status/kategori.
- `src/proxy.ts` — proteksi route (admin/customer/login).
- Upload disimpan lokal di `public/uploads/menus` dan `public/uploads/dp` (maks 3MB, JPG/PNG/WebP).

## Panduan Pengujian Manual (Skenario Utama)

1. **Login admin & customer**
   - Login sebagai `admin@catering.test` / `Admin123!` → masuk ke `/admin`.
   - Logout, login sebagai `customer@catering.test` / `Customer123!` → bisa akses `/orders` & `/checkout`.
   - Coba akses `/admin` sebagai customer → diarahkan ke `/`.
2. **Katalog (filter & search)**
   - Di `/` pilih kategori `Harian/Prasmanan/Nasi Box/Semua`.
   - Ketik kata kunci (mis. "ayam", "rendang") → hasil terfilter real-time.
   - Klik `+ Tambah` untuk memasukkan ke keranjang.
3. **Checkout: validasi minimal porsi**
   - Buka `/checkout`, ubah jumlah porsi menjadi di bawah `minOrder` paket → tampil error dan submit ditolak (client & server).
4. **Checkout: validasi tanggal H-2**
   - Pilih tanggal hari ini / besok (H-1) saat rule H-2 → ditolak dengan pesan yang menyebut tanggal paling awal.
   - Pilih tanggal >= H-2 → lolos.
5. **Catatan alergi & upload DP**
   - Isi catatan khusus per item (mis. "Tanpa kacang, alergi seafood").
   - (Opsional) unggah bukti DP (JPG/PNG/WebP).
   - Submit pesanan → redirect ke detail pesanan, keranjang terbersihkan, item & catatan tersimpan.
6. **Riwayat & detail pesanan pelanggan**
   - Buka `/orders` → lihat daftar pesanan milik sendiri, status, total.
   - Buka detail → lihat item, catatan alergi, total, status timeline, dan bukti DP. Upload/ganti DP (selama belum selesai).
7. **Admin: kelola menu (CRUD)**
   - `/admin/menus`: tambah menu baru (isi semua field + foto). Edit menu. Nonaktifkan/aktifkan.
   - Hapus menu yang sudah pernah dipesan → sistem menonaktifkan (soft) agar histori aman; menu tanpa histori bisa dihapus.
8. **Admin: konfirmasi & update status pesanan**
   - `/admin`: lihat pesanan masuk, filter status/cari.
   - Ubah status `Menunggu Konfirmasi` → `Diproses` → `Dikirim` → `Selesai`.
   - Cek halaman detail pesanan pelanggan untuk memastikan status berubah.
9. **Rekap produksi dapur**
   - `/admin/production`: pilih tanggal pengiriman (coba tanggal H+2/H+3 dari seed) dan filter status.
   - Lihat total porsi per paket & per kategori, total seluruh porsi, dan daftar catatan alergi/request.
   - Klik **Cetak / Print** untuk tampilan cetak.

## Catatan Teknis
- Validasi bisnis dilakukan di **client dan server** (server sebagai sumber kebenaran).
- Total harga dihitung ulang di server dari data menu di DB (bukan dari input client) dan disimpan sebagai snapshot (`unitPrice`/`subtotal`) di `order_items`.
- Password di-hash dengan `bcryptjs`; session JWT (`jose`) disimpan di cookie httpOnly.
