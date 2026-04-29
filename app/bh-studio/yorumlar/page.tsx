import { prisma } from "@/lib/prisma";
import { CommentManager } from "@/components/admin/comment-manager";
import { MessageSquare } from "lucide-react";

export const metadata = {
  title: "Yorum Moderasyonu | BH Studio",
};

export default async function YorumlarPage() {
  const comments = await prisma.comment.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      post: { select: { id: true, title: true, slug: true } }
    }
  });

  // Client'a serialize etmek için date'leri stringe çevirelim
  const serializedComments = comments.map(c => ({
    ...c,
    createdAt: c.createdAt.toISOString(),
  }));

  return (
    <div className="max-w-7xl space-y-6">
      {/* Sayfa Başlığı */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-900 flex items-center justify-center">
          <MessageSquare size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-[22px] font-black text-gray-900 leading-none">Yorum Moderasyonu</h1>
          <p className="text-[13px] text-gray-500 mt-1">
            Gelen yorumları onaylayın, reddedin veya tamamen silin.
          </p>
        </div>
      </div>

      <CommentManager initialComments={serializedComments} />
    </div>
  );
}
