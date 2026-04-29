/**
 * app/bh-studio/haberler/yeni/page.tsx
 * Yeni Haber Ekleme Sayfası — Server Component
 */

import { prisma } from "@/lib/prisma";
import { NewsForm } from "@/components/admin/news-form";
import { Plus } from "lucide-react";

export const metadata = { title: "Yeni Haber Ekle" };

export default async function YeniHaberPage() {
  const categories = await prisma.category.findMany({
    where:   { isActive: true },
    orderBy: { order: "asc" },
    select:  { id: true, name: true, color: true },
  });

  return (
    <div className="max-w-6xl space-y-5">
      {/* Sayfa Başlığı */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-[#c0001e] flex items-center justify-center">
          <Plus size={16} className="text-white" />
        </div>
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">Yeni Haber Ekle</h1>
          <p className="text-[12px] text-gray-500 mt-0.5">TipTap editörü ile içeriğinizi oluşturun</p>
        </div>
      </div>

      {/* Form */}
      <NewsForm categories={categories} />
    </div>
  );
}
