/**
 * app/api/admin/categories/[id]/route.ts
 * GET + PUT + DELETE + PATCH (sıralama)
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

function slugify(t: string) {
  return t.toLowerCase()
    .replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ş/g,"s")
    .replace(/ı/g,"i").replace(/ö/g,"o").replace(/ç/g,"c")
    .replace(/[^a-z0-9\s-]/g,"").replace(/\s+/g,"-").replace(/-+/g,"-").trim();
}

const updateSchema = z.object({
  name:        z.string().min(2).optional(),
  slug:        z.string().optional(),
  description: z.string().optional().nullable(),
  color:       z.string().optional(),
  order:       z.number().int().optional(),
  isActive:    z.boolean().optional(),
  parentId:    z.number().int().optional().nullable(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const { id } = await params;
  const cat = await prisma.category.findUnique({ where: { id: parseInt(id) } });
  if (!cat) return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  return NextResponse.json({ category: cat });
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

  const d = parsed.data;
  const updateData: any = { ...d };
  if (d.name && !d.slug) updateData.slug = slugify(d.name);
  else if (d.slug)       updateData.slug = slugify(d.slug);

  const cat = await prisma.category.update({ where: { id: parseInt(id) }, data: updateData });
  return NextResponse.json({ category: cat });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const { id } = await params;

  /* Kategoride haber varsa silinemez */
  const postCount = await prisma.newsPost.count({ where: { categoryId: parseInt(id), deletedAt: null } });
  if (postCount > 0) {
    return NextResponse.json(
      { error: `Bu kategoride ${postCount} haber var. Önce haberleri taşıyın.` },
      { status: 409 }
    );
  }

  await prisma.category.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ success: true });
}
