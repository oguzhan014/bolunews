import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { unlink } from "fs/promises";
import { join } from "path";

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  
  const role = (session.user as any).role;
  if (role !== "ADMIN" && role !== "EDITOR") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const name = searchParams.get("name");

  if (!name) {
    return NextResponse.json({ error: "Dosya adı eksik" }, { status: 400 });
  }

  // Güvenlik: name içinde "/" veya "\" olmamalı (Directory traversal engelleme)
  if (name.includes("/") || name.includes("\\") || name.includes("..")) {
    return NextResponse.json({ error: "Geçersiz dosya adı" }, { status: 400 });
  }

  try {
    const filePath = join(process.cwd(), "public", "uploads", name);
    await unlink(filePath);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Dosya silme hatası:", error);
    
    if (error.code === 'ENOENT') {
      return NextResponse.json({ error: "Dosya zaten bulunamadı" }, { status: 404 });
    }
    
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
