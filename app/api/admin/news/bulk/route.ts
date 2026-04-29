import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const role = (session.user as any).role;
  if (role !== "ADMIN" && role !== "EDITOR") return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });

  const { ids, action } = await req.json();

  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json({ error: "Geçersiz ID listesi" }, { status: 400 });
  }

  const numericIds: number[] = ids.map((id: any) => parseInt(id, 10)).filter((n: number) => !isNaN(n));

  try {
    if (action === "delete") {
      // Soft delete
      await prisma.newsPost.updateMany({
        where: { id: { in: numericIds } },
        data: { deletedAt: new Date() },
      });
    } else if (["PUBLISHED", "DRAFT", "ARCHIVED", "PENDING_REVIEW"].includes(action)) {
      await prisma.newsPost.updateMany({
        where: { id: { in: numericIds }, deletedAt: null },
        data: {
          status: action as any,
          publishedAt: action === "PUBLISHED" ? new Date() : undefined,
        },
      });
    } else {
      return NextResponse.json({ error: "Geçersiz işlem" }, { status: 400 });
    }

    return NextResponse.json({ success: true, count: numericIds.length });
  } catch {
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
