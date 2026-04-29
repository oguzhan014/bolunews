/**
 * app/bh-studio/haberler/[id]/page.tsx
 * Haber Düzenleme Sayfası — Server Component
 */

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { NewsForm } from "@/components/admin/news-form";
import { Pencil } from "lucide-react";

export const metadata = { title: "Haber Düzenle" };

export default async function HaberDuzenlePage(
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [post, categories] = await Promise.all([
    prisma.newsPost.findUnique({
      where:   { id: parseInt(id), deletedAt: null },
      select: {
        id: true, title: true, slug: true, excerpt: true, content: true,
        imageUrl: true, categoryId: true, status: true,
        isTicker: true, isFeatured: true,
        publishedAt: true, metaTitle: true, metaDescription: true,
        pinnedToBlockId: true,
      },
    }),
    prisma.category.findMany({
      where:   { isActive: true },
      orderBy: { order: "asc" },
      select:  { id: true, name: true, color: true },
    }),
  ]);

  if (!post) notFound();

  /* Date → string + null → undefined dönüşümü (client component için) */
  const initialData = {
    ...post,
    status:          post.status as string,
    excerpt:         post.excerpt         ?? undefined,
    imageUrl:        post.imageUrl        ?? undefined,
    metaTitle:       post.metaTitle       ?? undefined,
    metaDescription: post.metaDescription ?? undefined,
    pinnedToBlockId: post.pinnedToBlockId ?? undefined,
    publishedAt:     post.publishedAt?.toISOString() ?? null,
  };

  return (
    <div className="max-w-6xl space-y-5">
      {/* Sayfa Başlığı */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gray-700 flex items-center justify-center">
          <Pencil size={14} className="text-white" />
        </div>
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">Haber Düzenle</h1>
          <p className="text-[12px] text-gray-500 mt-0.5 font-mono truncate max-w-md">
            /haber/{post.slug}
          </p>
        </div>
      </div>

      {/* Form — mevcut veriyle dolu */}
      <NewsForm categories={categories} initialData={initialData} />
    </div>
  );
}
