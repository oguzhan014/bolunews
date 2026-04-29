/**
 * app/api/admin/homepage/route.ts
 * GET + POST + PUT (tekil güncelleme, sabitleme, sıralama)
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

const blockSchema = z.object({
  id:            z.string().optional(),
  title:         z.string().min(1),
  categorySlug:  z.string().optional().nullable(),
  colorHex:      z.string().default("#8B0000"),
  isActive:      z.boolean().default(true),
  order:         z.number().int().default(0),
  limit:         z.number().int().min(1).max(20).default(5),
  blockType:     z.enum(["category","featured","national","slider"]).default("category"),
  pinnedPostIds: z.array(z.number().int()).optional().nullable(),
  sidePost1Id:   z.number().int().optional().nullable(),
  sidePost2Id:   z.number().int().optional().nullable(),
});

/* ── GET: Tüm blokları getir ─────────────────────────── */
export async function GET() {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const blocks = await prisma.homepageBlock.findMany({
    orderBy: { order: "asc" },
    include: {
      sidePost1: { select: { id: true, title: true, imageUrl: true, category: { select: { name: true, slug: true } } } },
      sidePost2: { select: { id: true, title: true, imageUrl: true, category: { select: { name: true, slug: true } } } },
    },
  });
  return NextResponse.json({ blocks });
}

/* ── POST: Yeni blok ─────────────────────────────────── */
export async function POST(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const parsed = blockSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const d = parsed.data;
  const block = await prisma.homepageBlock.create({
    data: {
      title:         d.title,
      categorySlug:  d.categorySlug ?? null,
      colorHex:      d.colorHex,
      isActive:      d.isActive,
      order:         d.order,
      limit:         d.limit,
      blockType:     d.blockType,
      pinnedPostIds: d.pinnedPostIds ? JSON.stringify(d.pinnedPostIds) : null,
      sidePost1Id:   d.sidePost1Id ?? null,
      sidePost2Id:   d.sidePost2Id ?? null,
    },
  });
  return NextResponse.json({ block }, { status: 201 });
}

/* ── PUT: Tekil güncelleme / sabitleme / sıralama ───── */
export async function PUT(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const body = await req.json();

  /* Toplu sıralama: { reorder: [{ id, order }] } */
  if (Array.isArray(body.reorder)) {
    await Promise.all(
      (body.reorder as { id: string; order: number }[]).map(item =>
        prisma.homepageBlock.update({ where: { id: item.id }, data: { order: item.order } })
      )
    );
    return NextResponse.json({ success: true });
  }

  /* Tekil blok güncellemesi */
  if (body.id) {
    const { id, pinnedPostIds, sidePost1Id, sidePost2Id, ...rest } = body;

    const updateData: any = { ...rest };

    // pinnedPostIds: array → JSON string
    if (pinnedPostIds !== undefined) {
      updateData.pinnedPostIds = Array.isArray(pinnedPostIds) ? JSON.stringify(pinnedPostIds) : null;
    }
    // Side post FKs
    if (sidePost1Id !== undefined) updateData.sidePost1Id = sidePost1Id ?? null;
    if (sidePost2Id !== undefined) updateData.sidePost2Id = sidePost2Id ?? null;

    const block = await prisma.homepageBlock.update({
      where: { id },
      data:  updateData,
      include: {
        sidePost1: { select: { id: true, title: true, imageUrl: true, category: { select: { name: true, slug: true } } } },
        sidePost2: { select: { id: true, title: true, imageUrl: true, category: { select: { name: true, slug: true } } } },
      },
    });
    return NextResponse.json({ block });
  }

  return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
}
