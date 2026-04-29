/**
 * app/api/admin/obituaries/[id]/route.ts
 * GET + PUT + DELETE (hard delete — ilan gerçekten siliniyor)
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

async function checkAuth() {
  const session = await auth();
  if (!session?.user) return null;
  const role = (session.user as any).role;
  return role === "ADMIN" || role === "EDITOR" ? session : null;
}

const updateSchema = z.object({
  name:            z.string().min(2).optional(),
  deathDate:       z.string().optional(),
  funeralLocation: z.string().optional().nullable(),
  funeralTime:     z.string().optional().nullable(),
  description:     z.string().optional().nullable(),
  imageUrl:        z.string().optional().nullable(),
  district:        z.enum(["MERKEZ","GEREDE","MENGEN","MUDURNU","GOYNUK","YENICAGA","DORTDIVAN","SEBEN","KIBRISCIK"]).optional(),
  isActive:        z.boolean().optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const { id } = await params;
  const item = await prisma.obituary.findUnique({ where: { id: parseInt(id) } });
  if (!item) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const { id } = await params;
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const d    = parsed.data;
  const item = await prisma.obituary.update({
    where: { id: parseInt(id) },
    data: {
      ...d,
      district:  d.district  as any,
      deathDate: d.deathDate ? new Date(d.deathDate) : undefined,
    },
  });
  return NextResponse.json({ item });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const { id } = await params;
  await prisma.obituary.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ success: true });
}
