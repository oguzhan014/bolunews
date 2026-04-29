/**
 * app/bh-studio/reklamlar/page.tsx
 * Reklam Yönetim Sistemi — Server Component
 */
import { prisma } from "@/lib/prisma";
import { AdsManager } from "@/components/admin/ads-manager";
import { Megaphone } from "lucide-react";

export const metadata = { title: "Reklam Yönetimi" };

export default async function ReklamlarPage() {
  const ads = await prisma.advertisement.findMany({
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
  });

  const plain = ads.map(a => ({
    ...a,
    imageUrl:    a.imageUrl    ?? null,
    targetUrl:   a.targetUrl   ?? null,
    codeSnippet: a.codeSnippet ?? null,
    startDate:   a.startDate?.toISOString() ?? null,
    endDate:     a.endDate?.toISOString()   ?? null,
    createdAt:   a.createdAt.toISOString(),
    updatedAt:   a.updatedAt.toISOString(),
    position:    a.position as string,
  }));

  return (
    <div className="max-w-5xl space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-orange-500 flex items-center justify-center">
          <Megaphone size={15} className="text-white" />
        </div>
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">Reklam Yönetimi</h1>
          <p className="text-[12px] text-gray-500 mt-0.5">
            Görsel veya Google AdSense kodu ekleyin
          </p>
        </div>
      </div>
      <AdsManager ads={plain} />
    </div>
  );
}
