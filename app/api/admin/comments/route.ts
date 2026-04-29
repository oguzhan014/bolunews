import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function checkAuth() {
  const session = await auth();
  if (!session?.user) return null;
  const role = (session.user as any).role;
  if (role !== "ADMIN" && role !== "EDITOR") return null;
  return session;
}

export async function GET(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const url = new URL(req.url);
  const status = url.searchParams.get("status") || "ALL"; // PENDING, APPROVED, REJECTED, ALL

  const whereClause: any = {};
  if (status !== "ALL") {
    whereClause.status = status;
  }

  const comments = await prisma.comment.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    include: {
      post: { select: { id: true, title: true, slug: true } }
    }
  });

  return NextResponse.json({ comments });
}

export async function PUT(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const { ids, action } = await req.json(); // action: 'approve', 'reject'
  
  if (!ids || !Array.isArray(ids) || ids.length === 0 || !action) {
    return NextResponse.json({ error: "Eksik parametreler" }, { status: 400 });
  }

  const updateData: any = {};
  if (action === "approve") {
    updateData.status = "APPROVED";
    updateData.isApproved = true;
  } else if (action === "reject") {
    updateData.status = "REJECTED";
    updateData.isApproved = false;
  } else {
    return NextResponse.json({ error: "Geçersiz işlem" }, { status: 400 });
  }

  const result = await prisma.comment.updateMany({
    where: { id: { in: ids } },
    data: updateData
  });

  return NextResponse.json({ success: true, count: result.count });
}

export async function DELETE(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const { ids } = await req.json();
  
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json({ error: "Silinecek IDler eksik" }, { status: 400 });
  }

  const result = await prisma.comment.deleteMany({
    where: { id: { in: ids } }
  });

  return NextResponse.json({ success: true, count: result.count });
}
