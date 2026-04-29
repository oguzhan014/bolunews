import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const role = (session.user as any).role;
  if (role !== "ADMIN" && role !== "EDITOR") return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });

  const { id } = await params;
  const postId = parseInt(id, 10);
  if (isNaN(postId)) return NextResponse.json({ error: "Geçersiz ID" }, { status: 400 });

  const original = await prisma.newsPost.findUnique({
    where: { id: postId, deletedAt: null },
    select: {
      title: true, slug: true, excerpt: true, content: true,
      imageUrl: true, categoryId: true, isTicker: true, isFeatured: true,
      metaTitle: true, metaDescription: true, authorId: true,
    },
  });

  if (!original) return NextResponse.json({ error: "Haber bulunamadı" }, { status: 404 });

  // Slug çakışma önleme
  const newSlug = `${original.slug}-kopya-${Date.now()}`;

  const cloned = await prisma.newsPost.create({
    data: {
      title:       `${original.title} (Kopya)`,
      slug:        newSlug,
      excerpt:     original.excerpt,
      content:     original.content,
      imageUrl:    original.imageUrl,
      categoryId:  original.categoryId,
      authorId:    original.authorId,
      isTicker:    false,        // Kopyaları ticker'a ekleme
      isFeatured:  false,        // Kopyaları öne çıkarma
      metaTitle:       original.metaTitle,
      metaDescription: original.metaDescription,
      status:      "DRAFT",      // Her zaman taslak olarak başlasın
      publishedAt: null,
    },
    select: { id: true, slug: true, title: true },
  });

  return NextResponse.json({ post: cloned }, { status: 201 });
}
