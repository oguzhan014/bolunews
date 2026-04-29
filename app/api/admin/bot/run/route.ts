import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { runNewsBot } from "@/lib/news-bot";

export async function POST(req: NextRequest) {
  try {
    // Sadece ADMIN ve EDITOR yetkisi olanlar botu çalıştırabilir
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }
    const role = (session.user as any).role;
    if (role !== "ADMIN" && role !== "EDITOR") {
      return NextResponse.json({ error: "Bu işlem için yetkiniz yok" }, { status: 403 });
    }

    // Botu çalıştır, test için feed başına 1 haber (toplam 6 haber max) çekecek
    const result = await runNewsBot({ limitPerFeed: 1 });

    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        count: result.count, 
        message: result.message 
      });
    } else {
      return NextResponse.json({ 
        error: "Bot çalıştırılırken hata oluştu" 
      }, { status: 500 });
    }
  } catch (error) {
    console.error("Bot API Error:", error);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
