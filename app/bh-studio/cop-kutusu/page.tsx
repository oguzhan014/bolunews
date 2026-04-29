import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Trash2 } from "lucide-react";
import { TrashManager } from "@/components/admin/trash-manager";

export const metadata = { title: "Çöp Kutusu" };

export default async function CopKutusuPage() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "ADMIN") {
    redirect("/bh-studio");
  }

  const deletedPosts = await prisma.newsPost.findMany({
    where: { deletedAt: { not: null } },
    orderBy: { deletedAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      deletedAt: true,
      createdAt: true,
      category: { select: { name: true, color: true } },
      author: { select: { name: true } },
    },
  });

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gray-700 flex items-center justify-center">
          <Trash2 size={15} className="text-white" />
        </div>
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">Çöp Kutusu</h1>
          <p className="text-[12px] text-gray-500 mt-0.5">
            {deletedPosts.length} silinmiş haber — Geri yükleyebilir veya kalıcı olarak silebilirsiniz
          </p>
        </div>
      </div>

      {/* Uyarı Bandı */}
      <div className="bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-3">
        <span className="text-amber-600 font-black text-[13px]">⚠️</span>
        <p className="text-[12px] text-amber-800">
          <strong>Dikkat:</strong> Kalıcı silme işlemi geri alınamaz. Silinen haberler tüm haberler listesinden çıkarılır ama veritabanından tamamen kaldırılmaz; kalıcı silme butonuyla tam silinir.
        </p>
      </div>

      <TrashManager initialPosts={deletedPosts.map(p => ({
        ...p,
        deletedAt: p.deletedAt!.toISOString(),
        createdAt: p.createdAt.toISOString(),
      }))} />
    </div>
  );
}
