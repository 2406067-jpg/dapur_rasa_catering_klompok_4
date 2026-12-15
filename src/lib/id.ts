import crypto from "crypto";

export function createId(prefix = ""): string {
  const raw = crypto.randomUUID().replace(/-/g, "").slice(0, 24);
  const id = prefix ? `${prefix}_${raw}` : raw;
  return id.slice(0, 30);
}
