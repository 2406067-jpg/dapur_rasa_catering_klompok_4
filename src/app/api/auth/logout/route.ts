import { NextRequest, NextResponse } from "next/server";
import { clearSession } from "@/lib/auth";

export async function POST() {
  await clearSession();
  return NextResponse.json({ ok: true, message: "Logout berhasil." });
}

export async function GET(request: NextRequest) {
  await clearSession();
  const loginUrl = new URL("/login", request.url);
  return NextResponse.redirect(loginUrl);
}
