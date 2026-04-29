/**
 * app/api/admin/categories/route.ts
 * GET (liste) + POST (oluştur)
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

const catSchema = z.object({
  name:        z.string().min(2, "Kategori adı zorunludur"),
  slug:        z.string().optional(),
  description: z.string().optional().nullable(),
  color:       z.string().default("#c0001e"),
  order:       z.number().int().default(0),
  isActive:    z.boolean().default(true),
  parentId:    z.number().int().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const cats = await prisma.category.findMany({
    orderBy: [{ order: "asc" }, { name: "asc" }],
    select: {
      id: true, name: true, slug: true, color: true,
      order: true, isActive: true, description: true, parentId: true,
      _count: { select: { posts: true } },
    },
  });
  return NextResponse.json({ categories: cats });
}

export async function POST(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const parsed = catSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const d    = parsed.data;
  let   slug = d.slug ? slugify(d.slug) : slugify(d.name);
  const ex   = await prisma.category.findUnique({ where: { slug } });
  if (ex) slug = `${slug}-${Date.now()}`;

  const cat = await prisma.category.create({
    data: {
      name: d.name, slug,
      description: d.description ?? null,
      color: d.color, order: d.order,
      isActive: d.isActive,
      parentId: d.parentId ?? null,
    },
  });
  return NextResponse.json({ category: cat }, { status: 201 });
}
