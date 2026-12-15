-- ==========================================================
-- Dapur Rasa Catering - Database MySQL (XAMPP/MariaDB)
-- File: database/catering_xampp.sql
-- Import via phpMyAdmin atau MySQL CLI XAMPP
-- ==========================================================

-- (Opsional) buat database, lalu gunakan
CREATE DATABASE IF NOT EXISTS `pemesanan_catering`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE `pemesanan_catering`;

SET NAMES utf8mb4;
SET time_zone = '+07:00';
SET foreign_key_checks = 0;

DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `menus`;
DROP TABLE IF EXISTS `users`;

-- ----------------------------------------------------------
-- Tabel users
-- ----------------------------------------------------------
CREATE TABLE `users` (
  `id`           VARCHAR(30)  NOT NULL,
  `name`         VARCHAR(100) NOT NULL,
  `email`        VARCHAR(191) NOT NULL,
  `passwordHash` VARCHAR(191) NOT NULL,
  `role`         ENUM('ADMIN','CUSTOMER') NOT NULL DEFAULT 'CUSTOMER',
  `phone`        VARCHAR(30)  NULL,
  `address`      VARCHAR(255) NULL,
  `createdAt`    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt`    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_key` (`email`),
  KEY `users_role_idx` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- Tabel menus
-- ----------------------------------------------------------
CREATE TABLE `menus` (
  `id`              VARCHAR(30)  NOT NULL,
  `name`            VARCHAR(120) NOT NULL,
  `description`     TEXT         NOT NULL,
  `category`        ENUM('HARIAN','PRASMANAN','NASI_BOX') NOT NULL,
  `pricePerPortion` INT          NOT NULL,
  `minOrder`        INT          NOT NULL,
  `imageUrl`        VARCHAR(500) NOT NULL,
  `isActive`        TINYINT(1)   NOT NULL DEFAULT 1,
  `createdAt`       DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt`       DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `menus_category_idx` (`category`),
  KEY `menus_isActive_idx` (`isActive`),
  CONSTRAINT `menus_price_check` CHECK (`pricePerPortion` > 0),
  CONSTRAINT `menus_minOrder_check` CHECK (`minOrder` >= 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- Tabel orders
-- ----------------------------------------------------------
CREATE TABLE `orders` (
  `id`              VARCHAR(30)  NOT NULL,
  `code`            VARCHAR(40)  NOT NULL,
  `userId`          VARCHAR(30)  NOT NULL,
  `deliveryDate`    DATETIME(3)  NOT NULL,
  `deliveryAddress` VARCHAR(300) NOT NULL,
  `deliveryNote`    VARCHAR(300) NULL,
  `status`          ENUM('MENUNGGU_KONFIRMASI','DIPROSES','DIKIRIM','SELESAI') NOT NULL DEFAULT 'MENUNGGU_KONFIRMASI',
  `totalPrice`      INT          NOT NULL,
  `dpProofUrl`      VARCHAR(500) NULL,
  `dpNote`          VARCHAR(300) NULL,
  `createdAt`       DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt`       DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `orders_code_key` (`code`),
  KEY `orders_userId_idx` (`userId`),
  KEY `orders_status_idx` (`status`),
  KEY `orders_deliveryDate_idx` (`deliveryDate`),
  CONSTRAINT `orders_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `orders_totalPrice_check` CHECK (`totalPrice` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- Tabel order_items
-- ----------------------------------------------------------
CREATE TABLE `order_items` (
  `id`           VARCHAR(30)  NOT NULL,
  `orderId`      VARCHAR(30)  NOT NULL,
  `menuId`       VARCHAR(30)  NOT NULL,
  `quantity`     INT          NOT NULL,
  `unitPrice`    INT          NOT NULL,
  `subtotal`     INT          NOT NULL,
  `specialNotes` VARCHAR(300) NULL,
  PRIMARY KEY (`id`),
  KEY `order_items_orderId_idx` (`orderId`),
  KEY `order_items_menuId_idx` (`menuId`),
  CONSTRAINT `order_items_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `order_items_menuId_fkey`  FOREIGN KEY (`menuId`)  REFERENCES `menus`  (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `order_items_quantity_check` CHECK (`quantity` > 0),
  CONSTRAINT `order_items_unitPrice_check` CHECK (`unitPrice` >= 0),
  CONSTRAINT `order_items_subtotal_check` CHECK (`subtotal` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET foreign_key_checks = 1;

-- ==========================================================
-- SEED DATA
-- Password (bcrypt, 10 rounds):
--   admin@catering.test    -> Admin123!
--   customer@catering.test -> Customer123!
-- ==========================================================

INSERT INTO `users` (`id`, `name`, `email`, `passwordHash`, `role`, `phone`, `address`, `createdAt`, `updatedAt`) VALUES
('usr_admin_001',    'Admin Dapur Rasa', 'admin@catering.test',    '$2b$10$R0PPtgupwsrwiNQHlRW.j..StipQVhb2oK8UXzcVjUq9jnh5Qti5C', 'ADMIN',    '081200000001', 'Dapur Pusat, Jl. Melati No. 10, Bandung', '2026-04-01 08:00:00.000', '2026-04-01 08:00:00.000'),
('usr_customer_001', 'Budi Pelanggan',   'customer@catering.test', '$2b$10$TwnTLjaBZxCO7I6dvWzXgOLx4oT8dXSuQ2.28z2bW8q8B0uwWwye6', 'CUSTOMER', '081200000002', 'Jl. Kenanga No. 5, Bandung',               '2026-04-01 08:05:00.000', '2026-04-01 08:05:00.000');

INSERT INTO `menus` (`id`, `name`, `description`, `category`, `pricePerPortion`, `minOrder`, `imageUrl`, `isActive`, `createdAt`, `updatedAt`) VALUES
('menu_harian_001',    'Paket Nasi Ayam Bakar Harian', 'Nasi putih, ayam bakar madu, lalapan segar, sambal terasi, tempe goreng.',                                         'HARIAN',    28000,  5, 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=800&q=80&auto=format&fit=crop', 1, '2026-04-01 09:00:00.000', '2026-04-01 09:00:00.000'),
('menu_harian_002',    'Paket Nasi Ikan Kembung Harian','Nasi putih, ikan kembung goreng, tumis kangkung, sambal ijo, tahu bacem.',                                        'HARIAN',    25000,  5, 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=800&q=80&auto=format&fit=crop', 1, '2026-04-01 09:01:00.000', '2026-04-01 09:01:00.000'),
('menu_harian_003',    'Paket Nasi Rendang Harian',     'Nasi putih, rendang sapi, sayur nangka, sambal lado, kerupuk.',                                                   'HARIAN',    35000,  5, 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80&auto=format&fit=crop', 1, '2026-04-01 09:02:00.000', '2026-04-01 09:02:00.000'),
('menu_prasmanan_001', 'Paket Prasmanan Nusantara',     'Nasi putih, ayam goreng serundeng, capcay sayur, mie goreng, sambal, kerupuk, buah potong.',                     'PRASMANAN', 55000, 20, 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80&auto=format&fit=crop', 1, '2026-04-01 09:03:00.000', '2026-04-01 09:03:00.000'),
('menu_prasmanan_002', 'Paket Prasmanan Premium',       'Nasi putih & nasi kuning, daging sapi lada hitam, ayam bakar, udang tepung, tumis buncis, salad, puding.',        'PRASMANAN', 85000, 30, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80&auto=format&fit=crop', 1, '2026-04-01 09:04:00.000', '2026-04-01 09:04:00.000'),
('menu_nasibox_001',   'Nasi Box Ayam Geprek',          'Nasi putih, ayam geprek sambal bawang, lalapan, tahu/tempe, air mineral cup.',                                   'NASI_BOX',  27000, 10, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&q=80&auto=format&fit=crop', 1, '2026-04-01 09:05:00.000', '2026-04-01 09:05:00.000'),
('menu_nasibox_002',   'Nasi Box Bento Spesial',        'Nasi putih, ayam teriyaki, telur balado, tumis sayur, mie goreng, kerupuk, pisang.',                             'NASI_BOX',  32000, 10, 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=800&q=80&auto=format&fit=crop', 1, '2026-04-01 09:06:00.000', '2026-04-01 09:06:00.000'),
('menu_nasibox_003',   'Nasi Box Ikan Bakar',           'Nasi putih, ikan bakar bumbu kecap, tumis buncis, sambal dabu-dabu, kerupuk, air mineral cup.',                   'NASI_BOX',  30000, 10, 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80&auto=format&fit=crop', 1, '2026-04-01 09:07:00.000', '2026-04-01 09:07:00.000');

-- Contoh pesanan (tanggal contoh; silakan sesuaikan saat demo)
INSERT INTO `orders` (`id`, `code`, `userId`, `deliveryDate`, `deliveryAddress`, `deliveryNote`, `status`, `totalPrice`, `dpProofUrl`, `dpNote`, `createdAt`, `updatedAt`) VALUES
('ord_seed_001', 'ORD-SEED-0001', 'usr_customer_001', '2026-12-18 00:00:00.000', 'Jl. Kenanga No. 5, Bandung (kantor lantai 2)', 'Tolong antar sebelum jam 11.00', 'MENUNGGU_KONFIRMASI', 590000, NULL, NULL, '2026-12-15 08:00:00.000', '2026-12-15 08:00:00.000'),
('ord_seed_002', 'ORD-SEED-0002', 'usr_customer_001', '2026-12-17 00:00:00.000', 'Jl. Kenanga No. 5, Bandung',                   'Acara arisan RT',                'DIPROSES',            1375000, 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80&auto=format&fit=crop', 'DP 50% sudah diterima (transfer BCA).', '2026-12-14 09:00:00.000', '2026-12-14 10:00:00.000'),
('ord_seed_003', 'ORD-SEED-0003', 'usr_customer_001', '2026-12-16 00:00:00.000', 'Gedung Serbaguna RW 05, Bandung',             'Untuk makan siang rapat',        'DIKIRIM',              280000, 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80&auto=format&fit=crop', 'Lunas.', '2026-12-13 09:00:00.000', '2026-12-16 07:00:00.000'),
('ord_seed_004', 'ORD-SEED-0004', 'usr_customer_001', '2026-12-14 00:00:00.000', 'Jl. Kenanga No. 5, Bandung',                   NULL,                             'SELESAI',              175000, NULL, NULL, '2026-12-12 09:00:00.000', '2026-12-14 15:00:00.000');

INSERT INTO `order_items` (`id`, `orderId`, `menuId`, `quantity`, `unitPrice`, `subtotal`, `specialNotes`) VALUES
('oit_seed_001', 'ord_seed_001', 'menu_nasibox_001', 10, 27000, 270000, '2 porsi tanpa sambal (alergi pedas)'),
('oit_seed_002', 'ord_seed_001', 'menu_nasibox_002', 10, 32000, 320000, 'Pisahkan saus teriyaki'),
('oit_seed_003', 'ord_seed_002', 'menu_prasmanan_001', 25, 55000, 1375000, 'Tanpa kacang pada capcay, ada tamu alergi kacang'),
('oit_seed_004', 'ord_seed_003', 'menu_harian_001', 10, 28000, 280000, '3 porsi tanpa sambal terasi'),
('oit_seed_005', 'ord_seed_004', 'menu_harian_003',  5, 35000, 175000, NULL);

-- ==========================================================
-- SELESAI
-- Catatan:
-- - Aplikasi ini (Prisma schema saat ini) memakai provider SQLite.
--   Untuk menjalankan aplikasi langsung ke MySQL XAMPP, ikuti README/panduan.
-- - Nama tabel memakai format yang diminta (users/menus/orders/order_items).
--   Jika menjalankan aplikasi dengan Prisma, tambahkan @@map pada schema Prisma
--   (lihat README/panduan) ATAU sesuaikan nama tabel.
-- ==========================================================
