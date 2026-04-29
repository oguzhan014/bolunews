/**
 * app/api/admin/news/[id]/route.ts
 * GET (tekil) + PUT (güncelle) + DELETE (soft delete)
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

async function checkAuth() {
  const session = await auth();
  if (!session?.user) return null;
  const role = (session.user as any).role;
  if (role !== "ADMIN" && role !== "EDITOR") return null;
  return session;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s")
    .replace(/ı/g, "i").replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

const updateSchema = z.object({
  title:      z.string().min(3).optional(),
  slug:       z.string().optional(),
  excerpt:    z.string().optional().nullable(),
  content:    z.string().optional(),
  categoryId: z.number().int().positive().optional(),
  imageUrl:   z.string().optional().nullable(),
  status:     z.enum(["DRAFT", "PUBLISHED", "PENDING_REVIEW", "ARCHIVED"]).optional(),
  isTicker:   z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  publishedAt: z.string().optional().nullable(),
  metaTitle:        z.string().optional().nullable(),
  metaDescription:  z.string().optional().nullable(),
  pinnedToBlockId:  z.string().optional().nullable(),
});

/* ── GET: Tekil haber ────────────────────────────────── */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const { id } = await params;
  const post = await prisma.newsPost.findUnique({
    where: { id: parseInt(id), deletedAt: null },
    include: {
      category: { select: { id: true, name: true } },
      tags:     true,
    },
  });

  if (!post) return NextResponse.json({ error: "Haber bulunamadı" }, { status: 404 });
  return NextResponse.json({ post });
}

/* ── PUT: Güncelle ───────────────────────────────────── */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const { id } = await params;
  const body   = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const updateData: any = { ...data };

  /* Slug güncelle */
  if (data.title && !data.slug) updateData.slug = slugify(data.title);
  else if (data.slug) updateData.slug = slugify(data.slug);

  /* publishedAt kontrolü */
  if (data.status === "PUBLISHED" && !data.publishedAt) {
    const current = await prisma.newsPost.findUnique({
      where: { id: parseInt(id) }, select: { publishedAt: true }
    });
    if (!current?.publishedAt) updateData.publishedAt = new Date();
  }
  if (data.publishedAt) updateData.publishedAt = new Date(data.publishedAt);

  const post = await prisma.newsPost.update({
    where: { id: parseInt(id) },
    data:  updateData,
  });

  /* —— C Şıkkı: Bloğa İğnele — Yayınlandığında oto-pin —— */
  if (data.status === "PUBLISHED" && data.pinnedToBlockId) {
    const postId = parseInt(id);
    try {
      const block = await prisma.homepageBlock.findUnique({
        where: { id: data.pinnedToBlockId },
        select: { pinnedPostIds: true },
      });
      if (block) {
        const existing: number[] = (() => {
          try { return block.pinnedPostIds ? JSON.parse(block.pinnedPostIds) : []; } catch { return []; }
        })();
        // Başa ekle (zaten varsa ekleme)
        if (!existing.includes(postId)) {
          const updated = [postId, ...existing];
          await prisma.homepageBlock.update({
            where: { id: data.pinnedToBlockId },
            data:  { pinnedPostIds: JSON.stringify(updated) },
          });
        }
      }
    } catch {} // sessiz hata — haber yine kaydedildi
  }

  return NextResponse.json({ post });
}

/* ── DELETE: Soft delete ─────────────────────────────── */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const { id } = await params;

  const post = await prisma.newsPost.update({
    where: { id: parseInt(id) },
    data:  { deletedAt: new Date() },
  });

  return NextResponse.json({ success: true, id: post.id });
}
