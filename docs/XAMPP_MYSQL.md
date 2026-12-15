# Panduan MySQL XAMPP — Dapur Rasa Catering

Dokumen ini menjelaskan cara menggunakan database MySQL (XAMPP) untuk project ini, baik dengan **import SQL manual** maupun dengan **menjalankan aplikasi langsung ke MySQL via Prisma**.

## A. Import SQL ke MySQL XAMPP (phpMyAdmin)

File SQL siap import: `database/catering_xampp.sql`

1. Jalankan **XAMPP Control Panel** → start **Apache** dan **MySQL**.
2. Buka phpMyAdmin: `http://localhost/phpmyadmin`.
3. Buat database (opsional, karena file SQL sudah menyertakan `CREATE DATABASE IF NOT EXISTS`):
   - Klik **New** → nama: `pemesanan_catering` → collation: `utf8mb4_unicode_ci` → Create.
4. Import file SQL:
   - Pilih database `pemesanan_catering`.
   - Tab **Import** → pilih file `database/catering_xampp.sql` → klik **Go/Import**.
5. Pastikan tabel terbentuk: `users`, `menus`, `orders`, `order_items` beserta data seed.

### Import via MySQL CLI (alternatif)
```bash
# sesuaikan path mysql XAMPP Anda
/Applications/XAMPP/xamppfiles/bin/mysql -u root < database/catering_xampp.sql
# jika ada password: tambahkan -p
```

## B. Menjalankan Aplikasi Langsung ke MySQL XAMPP (Prisma)

Secara default project ini memakai **SQLite** (`provider = "sqlite"`). Untuk menjalankan aplikasi ke MySQL XAMPP:

### 1) Buat database kosong di XAMPP
Buat database `pemesanan_catering` (utf8mb4) lewat phpMyAdmin (lihat langkah A.1-A.3), atau biarkan Prisma membuat tabel setelah DB ada.

### 2) Ubah `.env`
```env
# DATABASE_URL="file:./dev.db"
DATABASE_URL="mysql://root:@127.0.0.1:3306/pemesanan_catering"
SESSION_SECRET="ganti-dengan-string-acak-panjang"
```
> Catatan XAMPP default: user `root`, password kosong. Jika password ada, gunakan `mysql://root:password@127.0.0.1:3306/pemesanan_catering`.

### 3) Ubah `prisma/schema.prisma` menjadi MySQL
Ubah datasource provider:
```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}
```

**Penting (konsistensi nama tabel):** file SQL manual menggunakan nama tabel `users/menus/orders/order_items`. Sedangkan Prisma (tanpa mapping) akan membuat tabel sesuai nama model (`User`, `Menu`, `Order`, `OrderItem`). Pilih **salah satu** pendekatan:

#### Pendekatan 1 (disarankan, paling simpel): biarkan Prisma yang buat tabel MySQL
- Ubah provider ke `mysql` + set `DATABASE_URL`.
- Jangan import `catering_xampp.sql`.
- Jalankan:
```bash
npm run db:generate
npm run db:push
npm run db:seed
```
Prisma akan membuat tabel sesuai schema (nama model) dan seed akan mengisi data.

#### Pendekatan 2: pakai SQL manual `catering_xampp.sql` (nama tabel users/menus/orders/order_items)
- Import `database/catering_xampp.sql` ke XAMPP.
- Ubah provider ke `mysql` dan tambahkan `@@map` pada tiap model agar cocok dengan nama tabel SQL:

```prisma
model User {
  // ...field sama...
  orders Order[]
  @@map("users")
}

model Menu {
  // ...field sama...
  orderItems OrderItem[]
  @@map("menus")
}

model Order {
  // ...field sama...
  items OrderItem[]
  @@map("orders")
}

model OrderItem {
  // ...field sama...
  @@map("order_items")
}
```
- Lalu jalankan:
```bash
npm run db:generate
npm run dev
```
(Tidak perlu `db:push/db:seed` karena data sudah di-import dari SQL.)

### 4) Jalankan aplikasi
```bash
npm run dev
```
Buka `http://localhost:3000`.

## C. Akun Seed
- Admin: `admin@catering.test` / `Admin123!`
- Pelanggan: `customer@catering.test` / `Customer123!`

## D. Catatan Penting
- Default project ini tetap **SQLite** agar bisa langsung jalan tanpa dependency server DB.
- File `database/catering_xampp.sql` dibuat untuk MySQL/MariaDB XAMPP (`InnoDB`, `utf8mb4`), berisi tabel `users`, `menus`, `orders`, `order_items` + PK/FK/index/check + data seed (8 menu, 4 pesanan, 2 akun).
- Validasi bisnis (minimal porsi, tanggal H-2, kalkulasi total) tetap ditegakkan oleh aplikasi (server-side) saat menggunakan MySQL.
