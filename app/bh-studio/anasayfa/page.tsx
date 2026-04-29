/**
 * app/bh-studio/anasayfa/page.tsx
 * Anasayfa Blok Düzenleyici — Server Component
 */
import { prisma } from "@/lib/prisma";
import { HomepageManager } from "@/components/admin/homepage-manager";
import { LayoutDashboard } from "lucide-react";

export const metadata = { title: "Anasayfa Düzenleyici" };

export default async function AnasayfaDuzenleyiciPage() {
  const [blocks, categories] = await Promise.all([
    prisma.homepageBlock.findMany({
      orderBy: { order: "asc" },
      include: {
        sidePost1: {
          select: { id: true, title: true, imageUrl: true, category: { select: { name: true, slug: true } } },
        },
        sidePost2: {
          select: { id: true, title: true, imageUrl: true, category: { select: { name: true, slug: true } } },
        },
      },
    }),
    prisma.category.findMany({
      where:   { isActive: true },
      orderBy: { order: "asc" },
      select:  { slug: true, name: true, color: true },
    }),
  ]);

  const plainBlocks = blocks.map(b => ({
    ...b,
    pinnedPostIds: b.pinnedPostIds ?? null,
    sidePost1Id:   b.sidePost1Id  ?? null,
    sidePost2Id:   b.sidePost2Id  ?? null,
    sidePost1:     b.sidePost1    ?? null,
    sidePost2:     b.sidePost2    ?? null,
    updatedAt:     b.updatedAt.toISOString(),
  }));

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-600 flex items-center justify-center">
          <LayoutDashboard size={15} className="text-white" />
        </div>
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">Anasayfa Düzenleyici</h1>
          <p className="text-[12px] text-gray-500 mt-0.5">
            Blokları sırala, sabitleme yap, slider sağ panelini seç
          </p>
        </div>
      </div>
      <HomepageManager blocks={plainBlocks} categories={categories} />
    </div>
  );
}
