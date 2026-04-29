/**
 * app/api/admin/news/route.ts
 * GET (liste) + POST (oluştur)
 * Sadece ADMIN ve EDITOR erişebilir.
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

/* ── Yetki kontrolü ─────────────────────────────────── */
async function checkAuth() {
  const session = await auth();
  if (!session?.user) return null;
  const role = (session.user as any).role;
  if (role !== "ADMIN" && role !== "EDITOR") return null;
  return session;
}

/* ── Slug üreteci ───────────────────────────────────── */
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

/* ── Validasyon şeması ───────────────────────────────── */
const newsSchema = z.object({
  title:      z.string().min(3, "Başlık en az 3 karakter olmalı"),
  slug:       z.string().optional(),
  excerpt:    z.string().optional(),
  content:    z.string().min(1, "İçerik boş olamaz"),
  categoryId: z.number().int().positive("Kategori seçin"),
  imageUrl:   z.string().optional().nullable(),
  status:     z.enum(["DRAFT", "PUBLISHED", "PENDING_REVIEW", "ARCHIVED"]).default("DRAFT"),
  isTicker:   z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  publishedAt: z.string().optional().nullable(),
  metaTitle:       z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
});

/* ── GET: Haber listesi ──────────────────────────────── */
export async function GET(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const search     = searchParams.get("search") ?? "";
  const categoryId = searchParams.get("categoryId");
  const status     = searchParams.get("status");
  const page       = parseInt(searchParams.get("page") ?? "1");
  const limit      = 20;

  const where: any = {
    deletedAt: null,
    ...(search     ? { title: { contains: search, mode: "insensitive" } } : {}),
    ...(categoryId ? { categoryId: parseInt(categoryId) } : {}),
    ...(status     ? { status } : {}),
  };

  const [posts, total] = await Promise.all([
    prisma.newsPost.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip:    (page - 1) * limit,
      take:    limit,
      select: {
        id: true, title: true, slug: true, status: true,
        isTicker: true, isFeatured: true, imageUrl: true,
        publishedAt: true, createdAt: true, viewCount: true,
        category: { select: { id: true, name: true, color: true } },
        author:   { select: { name: true } },
      },
    }),
    prisma.newsPost.count({ where }),
  ]);

  return NextResponse.json({ posts, total, page, pages: Math.ceil(total / limit) });
}

/* ── POST: Haber oluştur ─────────────────────────────── */
export async function POST(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const body   = await req.json();
  const parsed = newsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;

  /* Slug üret ve çakışma kontrolü */
  let slug = data.slug ? slugify(data.slug) : slugify(data.title);
  const existing = await prisma.newsPost.findUnique({ where: { slug } });
  if (existing) slug = `${slug}-${Date.now()}`;

  /* Yazar ID (admin panelindeki kullanıcı) */
  const author = await prisma.user.findUnique({
    where: { email: session.user!.email! },
    select: { id: true },
  });
  if (!author) return NextResponse.json({ error: "Yazar bulunamadı" }, { status: 400 });

  const post = await prisma.newsPost.create({
    data: {
      title:      data.title,
      slug,
      excerpt:    data.excerpt,
      content:    data.content,
      categoryId: data.categoryId,
      imageUrl:   data.imageUrl,
      status:     data.status as any,
      isTicker:   data.isTicker,
      isFeatured: data.isFeatured,
      metaTitle:       data.metaTitle,
      metaDescription: data.metaDescription,
      authorId:   author.id,
      publishedAt: data.status === "PUBLISHED"
        ? (data.publishedAt ? new Date(data.publishedAt) : new Date())
        : null,
    },
  });

  return NextResponse.json({ post }, { status: 201 });
}
