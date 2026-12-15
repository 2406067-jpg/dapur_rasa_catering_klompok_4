import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();
const id = (p: string) => `${p}_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`.slice(0, 30);

async function main() {
  await prisma.order_items.deleteMany();
  await prisma.orders.deleteMany();
  await prisma.menus.deleteMany();
  await prisma.users.deleteMany();

  const adminPass = await bcrypt.hash("Admin123!", 10);
  const customerPass = await bcrypt.hash("Customer123!", 10);

  const admin = await prisma.users.create({
    data: {
      id: id("usr"),
      name: "Admin Dapur Rasa",
      email: "admin@catering.test",
      passwordHash: adminPass,
      role: "ADMIN",
      phone: "081200000001",
      address: "Dapur Pusat, Jl. Melati No. 10, Bandung",
    },
  });

  const customer = await prisma.users.create({
    data: {
      id: id("usr"),
      name: "Budi Pelanggan",
      email: "customer@catering.test",
      passwordHash: customerPass,
      role: "CUSTOMER",
      phone: "081200000002",
      address: "Jl. Kenanga No. 5, Bandung",
    },
  });

  const menus = await Promise.all([
    prisma.menus.create({
      data: {
        id: id("mnu"),
        name: "Paket Nasi Ayam Bakar Harian",
        description: "Nasi putih, ayam bakar madu, lalapan segar, sambal terasi, tempe goreng.",
        category: "HARIAN",
        pricePerPortion: 28000,
        minOrder: 5,
        imageUrl: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=800&q=80&auto=format&fit=crop",
        isActive: true,
      },
    }),
    prisma.menus.create({
      data: {
        id: id("mnu"),
        name: "Paket Nasi Ikan Kembung Harian",
        description: "Nasi putih, ikan kembung goreng, tumis kangkung, sambal ijo, tahu bacem.",
        category: "HARIAN",
        pricePerPortion: 25000,
        minOrder: 5,
        imageUrl: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=800&q=80&auto=format&fit=crop",
        isActive: true,
      },
    }),
    prisma.menus.create({
      data: {
        id: id("mnu"),
        name: "Paket Nasi Rendang Harian",
        description: "Nasi putih, rendang sapi, sayur nangka, sambal lado, kerupuk.",
        category: "HARIAN",
        pricePerPortion: 35000,
        minOrder: 5,
        imageUrl: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80&auto=format&fit=crop",
        isActive: true,
      },
    }),
    prisma.menus.create({
      data: {
        id: id("mnu"),
        name: "Paket Prasmanan Nusantara",
        description: "Nasi putih, ayam goreng serundeng, capcay sayur, mie goreng, sambal, kerupuk, buah potong.",
        category: "PRASMANAN",
        pricePerPortion: 55000,
        minOrder: 20,
        imageUrl: "https://images.unsplash.com/photo-1555244162-803834f70033?w=800&q=80&auto=format&fit=crop",
        isActive: true,
      },
    }),
    prisma.menus.create({
      data: {
        id: id("mnu"),
        name: "Paket Prasmanan Premium",
        description: "Nasi putih & nasi kuning, daging sapi lada hitam, ayam bakar, udang tepung, tumis buncis, salad, puding.",
        category: "PRASMANAN",
        pricePerPortion: 85000,
        minOrder: 30,
        imageUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80&auto=format&fit=crop",
        isActive: true,
      },
    }),
    prisma.menus.create({
      data: {
        id: id("mnu"),
        name: "Nasi Box Ayam Geprek",
        description: "Nasi putih, ayam geprek sambal bawang, lalapan, tahu/tempe, air mineral cup.",
        category: "NASI_BOX",
        pricePerPortion: 27000,
        minOrder: 10,
        imageUrl: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&q=80&auto=format&fit=crop",
        isActive: true,
      },
    }),
    prisma.menus.create({
      data: {
        id: id("mnu"),
        name: "Nasi Box Bento Spesial",
        description: "Nasi putih, ayam teriyaki, telur balado, tumis sayur, mie goreng, kerupuk, pisang.",
        category: "NASI_BOX",
        pricePerPortion: 32000,
        minOrder: 10,
        imageUrl: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=800&q=80&auto=format&fit=crop",
        isActive: true,
      },
    }),
    prisma.menus.create({
      data: {
        id: id("mnu"),
        name: "Nasi Box Ikan Bakar",
        description: "Nasi putih, ikan bakar bumbu kecap, tumis buncis, sambal dabu-dabu, kerupuk, air mineral cup.",
        category: "NASI_BOX",
        pricePerPortion: 30000,
        minOrder: 10,
        imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80&auto=format&fit=crop",
        isActive: true,
      },
    }),
  ]);

  const [harian1, , harian3, prasmanan1, , nasiBox1, nasiBox2] = menus;
  const today = new Date();
  const d = (offset: number) => {
    const x = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    x.setDate(x.getDate() + offset);
    x.setHours(0, 0, 0, 0);
    return x;
  };

  await prisma.orders.create({
    data: {
      id: id("ord"),
      code: "ORD-SEED-0001",
      userId: customer.id,
      deliveryDate: d(3),
      deliveryAddress: "Jl. Kenanga No. 5, Bandung (kantor lantai 2)",
      deliveryNote: "Tolong antar sebelum jam 11.00",
      status: "MENUNGGU_KONFIRMASI",
      totalPrice: 10 * nasiBox1.pricePerPortion + 10 * nasiBox2.pricePerPortion,
      order_items: {
        create: [
          { id: id("oit"), menuId: nasiBox1.id, quantity: 10, unitPrice: nasiBox1.pricePerPortion, subtotal: 10 * nasiBox1.pricePerPortion, specialNotes: "2 porsi tanpa sambal (alergi pedas)" },
          { id: id("oit"), menuId: nasiBox2.id, quantity: 10, unitPrice: nasiBox2.pricePerPortion, subtotal: 10 * nasiBox2.pricePerPortion, specialNotes: "Pisahkan saus teriyaki" },
        ],
      },
    },
  });

  await prisma.orders.create({
    data: {
      id: id("ord"),
      code: "ORD-SEED-0002",
      userId: customer.id,
      deliveryDate: d(2),
      deliveryAddress: "Jl. Kenanga No. 5, Bandung",
      deliveryNote: "Acara arisan RT",
      status: "DIPROSES",
      totalPrice: 25 * prasmanan1.pricePerPortion,
      dpProofUrl: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80&auto=format&fit=crop",
      dpNote: "DP 50% sudah diterima (transfer BCA).",
      order_items: {
        create: [
          { id: id("oit"), menuId: prasmanan1.id, quantity: 25, unitPrice: prasmanan1.pricePerPortion, subtotal: 25 * prasmanan1.pricePerPortion, specialNotes: "Tanpa kacang pada capcay, ada tamu alergi kacang" },
        ],
      },
    },
  });

  await prisma.orders.create({
    data: {
      id: id("ord"),
      code: "ORD-SEED-0003",
      userId: customer.id,
      deliveryDate: d(1),
      deliveryAddress: "Gedung Serbaguna RW 05, Bandung",
      deliveryNote: "Untuk makan siang rapat",
      status: "DIKIRIM",
      totalPrice: 10 * harian1.pricePerPortion,
      dpProofUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80&auto=format&fit=crop",
      dpNote: "Lunas.",
      order_items: {
        create: [
          { id: id("oit"), menuId: harian1.id, quantity: 10, unitPrice: harian1.pricePerPortion, subtotal: 10 * harian1.pricePerPortion, specialNotes: "3 porsi tanpa sambal terasi" },
        ],
      },
    },
  });

  await prisma.orders.create({
    data: {
      id: id("ord"),
      code: "ORD-SEED-0004",
      userId: customer.id,
      deliveryDate: d(-1),
      deliveryAddress: "Jl. Kenanga No. 5, Bandung",
      status: "SELESAI",
      totalPrice: 5 * harian3.pricePerPortion,
      order_items: {
        create: [
          { id: id("oit"), menuId: harian3.id, quantity: 5, unitPrice: harian3.pricePerPortion, subtotal: 5 * harian3.pricePerPortion, specialNotes: null },
        ],
      },
    },
  });

  console.log("Seed selesai.");
  console.log("Admin:", admin.email, "/ Admin123!");
  console.log("Customer:", customer.email, "/ Customer123!");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
