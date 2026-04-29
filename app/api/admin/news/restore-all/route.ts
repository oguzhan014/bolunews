import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "ADMIN")
    return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });

  try {
    await prisma.newsPost.updateMany({
      where: { deletedAt: { not: null } },
      data: { deletedAt: null, status: "DRAFT" },
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
