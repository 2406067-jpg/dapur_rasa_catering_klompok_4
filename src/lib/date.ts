import { LEAD_TIME_DAYS } from "./config";

export function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function parseDateInput(value: string): Date | null {
  // value: YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  dt.setHours(0, 0, 0, 0);
  return dt;
}

export function minDeliveryDate(leadDays: number = LEAD_TIME_DAYS): Date {
  const d = startOfDay(new Date());
  d.setDate(d.getDate() + leadDays);
  return d;
}

export function toDateInputValue(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatDateID(d: Date | string): string {
  const dt = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(dt);
}

export function formatDateShortID(d: Date | string): string {
  const dt = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(dt);
}

/**
 * Deterministic server/client datetime formatter (fixed timezone) to avoid hydration mismatch.
 * Example: "15 Des 2026, 22.42 WIB"
 */
export function formatDateTimeID(d: Date | string): string {
  const dt = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(dt.getTime())) return "-";
  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Jakarta",
  }).formatToParts(dt);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  const monthMap: Record<string, string> = {
    Jan: "Jan", Feb: "Feb", Mar: "Mar", Apr: "Apr", May: "Mei", Jun: "Jun",
    Jul: "Jul", Aug: "Agu", Sep: "Sep", Oct: "Okt", Nov: "Nov", Dec: "Des",
  };
  const day = get("day");
  const mon = monthMap[get("month")] || get("month");
  const year = get("year");
  const hour = get("hour").padStart(2, "0");
  const minute = get("minute").padStart(2, "0");
  return `${day} ${mon} ${year}, ${hour}.${minute} WIB`;
}

export function isPastOrTooSoon(date: Date, leadDays: number = LEAD_TIME_DAYS): string | null {
  const min = minDeliveryDate(leadDays);
  const today = startOfDay(new Date());
  const target = startOfDay(date);
  if (target < today) return "Tanggal pengiriman tidak boleh tanggal yang sudah lewat.";
  if (target.getTime() === today.getTime()) {
    return `Tanggal pengiriman tidak boleh hari ini (H-0). Minimal H-${leadDays} (paling awal ${formatDateShortID(min)}).`;
  }
  if (target < min) {
    return `Tanggal pengiriman minimal H-${leadDays} dari hari ini. Paling awal: ${formatDateShortID(min)}.`;
  }
  return null;
}
