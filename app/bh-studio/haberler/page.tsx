/**
 * app/bh-studio/haberler/page.tsx
 * Haber Listesi — Server Component (initial data) + Client filters
 */

import { prisma } from "@/lib/prisma";
import { NewsTable } from "@/components/admin/news-table";
import { BotTriggerButton } from "@/components/admin/bot-trigger-button";
import { Plus } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Haberler" };

export default async function HaberlerPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; categoryId?: string; status?: string; page?: string }>;
}) {
  const sp         = await searchParams;
  const search     = sp.search ?? "";
  const categoryId = sp.categoryId ? parseInt(sp.categoryId) : undefined;
  const status     = sp.status ?? "";
  const page       = parseInt(sp.page ?? "1");
  const limit      = 20;

  const where: any = {
    deletedAt: null,
    ...(search     ? { title: { contains: search, mode: "insensitive" } } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(status     ? { status }     : {}),
  };

  const [posts, total, categories] = await Promise.all([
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
    prisma.category.findMany({
      where:   { isActive: true },
      orderBy: { order: "asc" },
      select:  { id: true, name: true },
    }),
  ]);

  const pages = Math.ceil(total / limit);

  /* Date → plain object (client component uyumu) */
  const plainPosts = posts.map(p => ({
    ...p,
    publishedAt: p.publishedAt?.toISOString() ?? null,
    createdAt:   p.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-5 max-w-6xl">
      {/* Başlık + Yeni Ekle */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">Haberler</h1>
          <p className="text-[12px] text-gray-500 mt-1">
            Toplam <strong>{total}</strong> haber
          </p>
        </div>
        <div className="flex items-center gap-3">
          <BotTriggerButton />
          <Link
            href="/bh-studio/haberler/yeni"
            className="flex items-center gap-2 px-4 py-2.5 bg-[#c0001e] text-white text-[12px] font-black uppercase tracking-wide hover:bg-[#a00019] transition-colors"
          >
            <Plus size={14} />
            Yeni Haber Ekle
          </Link>
        </div>
      </div>

      {/* Tablo Bileşeni (Client) */}
      <NewsTable
        posts={plainPosts}
        categories={categories}
        total={total}
        page={page}
        pages={pages}
        initialSearch={search}
        initialCategoryId={categoryId?.toString() ?? ""}
        initialStatus={status}
      />
    </div>
  );
}
