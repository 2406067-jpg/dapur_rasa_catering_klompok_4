export const APP_NAME = "Dapur Rasa Catering";
export const LEAD_TIME_DAYS = 2; // minimal H-2 (bisa diubah ke 1 untuk H-1)

export const ORDER_STATUSES = [
  "MENUNGGU_KONFIRMASI",
  "DIPROSES",
  "DIKIRIM",
  "SELESAI",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatusValue, string> = {
  MENUNGGU_KONFIRMASI: "Menunggu Konfirmasi",
  DIPROSES: "Diproses",
  DIKIRIM: "Dikirim",
  SELESAI: "Selesai",
};

export const STATUS_COLOR: Record<OrderStatusValue, string> = {
  MENUNGGU_KONFIRMASI: "bg-amber-100 text-amber-800 border-amber-200",
  DIPROSES: "bg-blue-100 text-blue-800 border-blue-200",
  DIKIRIM: "bg-violet-100 text-violet-800 border-violet-200",
  SELESAI: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export const CATEGORIES = ["HARIAN", "PRASMANAN", "NASI_BOX"] as const;
export type CategoryValue = (typeof CATEGORIES)[number];

export const CATEGORY_LABEL: Record<CategoryValue, string> = {
  HARIAN: "Harian",
  PRASMANAN: "Prasmanan",
  NASI_BOX: "Nasi Box",
};
