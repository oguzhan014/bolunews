"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, RotateCcw, Clock, User } from "lucide-react";

interface DeletedPost {
  id: number;
  title: string;
  slug: string;
  status: string;
  deletedAt: string;
  createdAt: string;
  category: { name: string; color: string | null };
  author: { name: string | null };
}

export function TrashManager({ initialPosts }: { initialPosts: DeletedPost[] }) {
  const [posts, setPosts] = useState(initialPosts);
  const [loading, setLoading] = useState<number | null>(null);
  const router = useRouter();

  const handleRestore = async (id: number) => {
    setLoading(id);
    try {
      const res = await fetch(`/api/admin/news/${id}/restore`, { method: "POST" });
      if (!res.ok) throw new Error();
      setPosts(posts.filter(p => p.id !== id));
      router.refresh();
    } catch {
      alert("Geri yükleme başarısız!");
    } finally {
      setLoading(null);
    }
  };

  const handlePermanentDelete = async (id: number, title: string) => {
    if (!confirm(`"${title.substring(0, 60)}..." haberi KALICI olarak silinecek. Bu işlem geri alınamaz! Devam etmek istiyor musunuz?`)) return;

    setLoading(id);
    try {
      const res = await fetch(`/api/admin/news/${id}/permanent-delete`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setPosts(posts.filter(p => p.id !== id));
      router.refresh();
    } catch {
      alert("Kalıcı silme başarısız!");
    } finally {
      setLoading(null);
    }
  };

  const handleRestoreAll = async () => {
    if (!confirm(`${posts.length} haberlin tamamı geri yüklenecek. Devam?`)) return;
    setLoading(-1);
    try {
      const res = await fetch(`/api/admin/news/restore-all`, { method: "POST" });
      if (!res.ok) throw new Error();
      setPosts([]);
      router.refresh();
    } catch {
      alert("Toplu geri yükleme başarısız!");
    } finally {
      setLoading(null);
    }
  };

  if (posts.length === 0) {
    return (
      <div className="bg-white border border-dashed border-gray-300 p-16 flex flex-col items-center justify-center text-center">
        <Trash2 size={48} className="text-gray-200 mb-4" />
        <h3 className="text-gray-700 font-bold mb-1">Çöp Kutusu Boş</h3>
        <p className="text-sm text-gray-400">Silinmiş haber bulunmuyor.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200">
      {/* Toplu Eylem Bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 bg-gray-50">
        <span className="text-[12px] text-gray-500 font-bold">{posts.length} silinmiş haber</span>
        <button
          onClick={handleRestoreAll}
          disabled={loading === -1}
          className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 disabled:opacity-50"
        >
          <RotateCcw size={12} />
          Tümünü Geri Yükle
        </button>
      </div>

      <div className="divide-y divide-gray-50">
        {posts.map(post => (
          <div key={post.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors opacity-80 hover:opacity-100">
            {/* Kategori */}
            <span
              className="flex-shrink-0 text-[9px] font-black uppercase tracking-wider text-white px-2 py-0.5 whitespace-nowrap"
              style={{ backgroundColor: post.category.color ?? "#6b7280" }}
            >
              {post.category.name}
            </span>

            {/* Başlık */}
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-bold text-gray-700 truncate line-through decoration-gray-400 decoration-1">
                {post.title}
              </p>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="flex items-center gap-1 text-[10px] text-gray-400">
                  <User size={10} />
                  {post.author.name ?? "Bilinmiyor"}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-red-400">
                  <Trash2 size={10} />
                  {new Date(post.deletedAt).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" })}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-gray-400">
                  <Clock size={10} />
                  Oluşturulma: {new Date(post.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
            </div>

            {/* Eylemler */}
            <div className="flex-shrink-0 flex items-center gap-2">
              <button
                onClick={() => handleRestore(post.id)}
                disabled={loading === post.id}
                className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors disabled:opacity-50"
                title="Geri Yükle"
              >
                <RotateCcw size={12} />
                Geri Yükle
              </button>
              <button
                onClick={() => handlePermanentDelete(post.id, post.title)}
                disabled={loading === post.id}
                className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-red-700 bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50"
                title="Kalıcı Sil"
              >
                <Trash2 size={12} />
                Kalıcı Sil
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
