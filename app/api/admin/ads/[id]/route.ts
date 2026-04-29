/**
 * app/api/admin/ads/[id]/route.ts
 * PUT + DELETE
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

const AD_POSITIONS = ["HEADER_BANNER","SIDEBAR_TOP","SIDEBAR_MID","IN_CONTENT","FOOTER_BANNER"] as const;

const updateSchema = z.object({
  name:        z.string().min(1).optional(),
  position:    z.enum(AD_POSITIONS).optional(),
  imageUrl:    z.string().optional().nullable(),
  targetUrl:   z.string().optional().nullable(),
  codeSnippet: z.string().optional().nullable(),
  isActive:    z.boolean().optional(),
  startDate:   z.string().optional().nullable(),
  endDate:     z.string().optional().nullable(),
});

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const { id } = await params;

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const d = parsed.data;
  const ad = await prisma.advertisement.update({
    where: { id: parseInt(id) },
    data:  {
      ...d,
      position:  d.position  as any,
      startDate: d.startDate ? new Date(d.startDate) : undefined,
      endDate:   d.endDate   ? new Date(d.endDate)   : undefined,
    },
  });
  return NextResponse.json({ ad });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const { id } = await params;
  await prisma.advertisement.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ success: true });
}
