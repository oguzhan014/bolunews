/**
 * app/bh-studio/vefat-ilanlari/page.tsx
 * Vefat İlanları Listesi — Server Component
 */
import { prisma } from "@/lib/prisma";
import { ObituaryTable } from "@/components/admin/obituary-table";
import { Plus, Heart } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Vefat İlanları" };

export default async function VefatIlanlariPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; district?: string; page?: string }>;
}) {
  const sp       = await searchParams;
  const search   = sp.search   ?? "";
  const district = sp.district ?? "";
  const page     = parseInt(sp.page ?? "1");
  const limit    = 20;

  const where: any = {
    ...(search   ? { name: { contains: search, mode: "insensitive" } } : {}),
    ...(district ? { district } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.obituary.findMany({
      where,
      orderBy: { deathDate: "desc" },
      skip:    (page - 1) * limit,
      take:    limit,
    }),
    prisma.obituary.count({ where }),
  ]);

  /* Date → string */
  const plain = items.map(o => ({
    ...o,
    deathDate: o.deathDate.toISOString(),
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-600 flex items-center justify-center">
            <Heart size={14} className="text-white" />
          </div>
          <div>
            <h1 className="text-[20px] font-black text-gray-900 leading-none">Vefat İlanları</h1>
            <p className="text-[12px] text-gray-500 mt-0.5">
              Toplam <strong>{total}</strong> ilan
            </p>
          </div>
        </div>
        <Link
          href="/bh-studio/vefat-ilanlari/yeni"
          className="flex items-center gap-2 px-4 py-2.5 bg-gray-700 text-white text-[12px] font-black uppercase tracking-wide hover:bg-gray-600 transition-colors"
        >
          <Plus size={14} />
          Yeni İlan Ekle
        </Link>
      </div>

      <ObituaryTable
        items={plain}
        total={total}
        page={page}
        pages={Math.ceil(total / limit)}
        initialSearch={search}
        initialDistrict={district}
      />
    </div>
  );
}
