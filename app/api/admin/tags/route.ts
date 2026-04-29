import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  
  const role = (session.user as any).role;
  if (role !== "ADMIN" && role !== "EDITOR") return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });

  try {
    const { name, slug } = await req.json();
    if (!name || !slug) return NextResponse.json({ error: "Eksik bilgi" }, { status: 400 });

    const tag = await prisma.tag.create({
      data: { name, slug }
    });

    return NextResponse.json(tag);
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Bu URL (slug) zaten kullanılıyor" }, { status: 400 });
    }
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
