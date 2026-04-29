/**
 * app/bh-studio/kategoriler/page.tsx
 * Kategori Yönetimi — Server Component (initial data)
 * Tek sayfada: Liste + Sıralama + Ekleme/Düzenleme formu
 */

import { prisma } from "@/lib/prisma";
import { CategoryManager } from "@/components/admin/category-manager";
import { FolderOpen } from "lucide-react";

export const metadata = { title: "Kategoriler" };

export default async function KategorilerPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ order: "asc" }, { name: "asc" }],
    select: {
      id: true, name: true, slug: true, color: true,
      order: true, isActive: true, description: true,
      _count: { select: { posts: { where: { deletedAt: null } } } },
    },
  });

  /* Date'leri serialize et */
  const plain = categories.map(c => ({
    ...c,
    postCount: c._count.posts,
  }));

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-[#c0001e] flex items-center justify-center">
          <FolderOpen size={15} className="text-white" />
        </div>
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">Kategoriler</h1>
          <p className="text-[12px] text-gray-500 mt-0.5">
            Kırmızı nav menüsünü besleyen kategoriler — sıra ve durum buradan yönetilir
          </p>
        </div>
      </div>

      <CategoryManager categories={plain} />
    </div>
  );
}
