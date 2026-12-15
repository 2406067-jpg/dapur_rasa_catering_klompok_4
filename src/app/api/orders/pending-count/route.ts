import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ count: 0 }, { status: 403 });
  }

  const count = await prisma.orders.count({
    where: { status: "MENUNGGU_KONFIRMASI" },
  });

  return NextResponse.json({ count });
}
