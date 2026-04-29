import { prisma } from "@/lib/prisma";
import { TagManager } from "@/components/admin/tag-manager";
import { Tag } from "lucide-react";

export const metadata = { title: "Etiket Yönetimi" };

export default async function EtiketlerPage() {
  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true, 
      name: true, 
      slug: true,
      _count: { select: { posts: true } },
    },
  });

  const plain = tags.map(t => ({
    ...t,
    postCount: t._count.posts,
  }));

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-[#c0001e] flex items-center justify-center">
          <Tag size={15} className="text-white" />
        </div>
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">Etiket Yönetimi</h1>
          <p className="text-[12px] text-gray-500 mt-0.5">
            Haberlere eklenen SEO etiketlerinin merkezi yönetimi
          </p>
        </div>
      </div>

      <TagManager tags={plain} />
    </div>
  );
}
