/**
 * app/bh-studio/vefat-ilanlari/[id]/page.tsx
 * Vefat İlanı Düzenleme Sayfası
 */
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ObituaryForm } from "@/components/admin/obituary-form";
import { Pencil } from "lucide-react";

export const metadata = { title: "İlan Düzenle" };

export default async function IlanDuzenlePage(
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await prisma.obituary.findUnique({ where: { id: parseInt(id) } });
  if (!item) notFound();

  const initialData = {
    id:              item.id,
    name:            item.name,
    deathDate:       item.deathDate.toISOString(),
    funeralLocation: item.funeralLocation ?? undefined,
    funeralTime:     item.funeralTime     ?? undefined,
    description:     item.description    ?? undefined,
    imageUrl:        item.imageUrl        ?? undefined,
    district:        item.district as string,
    isActive:        item.isActive,
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gray-700 flex items-center justify-center">
          <Pencil size={14} className="text-white" />
        </div>
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">İlan Düzenle</h1>
          <p className="text-[12px] text-gray-500 mt-0.5 font-semibold">{item.name}</p>
        </div>
      </div>
      <ObituaryForm initialData={initialData} />
    </div>
  );
}
