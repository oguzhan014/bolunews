import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
    }

    const id = parseInt(params.id);
    if (isNaN(id)) return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });

    const body = await req.json();
    
    // Sadece admin kendini pasife alamasın / rolünü değiştiremesin diye ufak bir koruma
    if (session.user.id === params.id) {
       return NextResponse.json({ error: "Kendi hesabınızı değiştiremezsiniz" }, { status: 400 });
    }

    const updateData: any = {};
    if (body.role) updateData.role = body.role;
    if (body.isActive !== undefined) updateData.isActive = body.isActive;

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, user: { id: user.id } });
  } catch (error) {
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
