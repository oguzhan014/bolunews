"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Check, X, Trash2, ExternalLink } from "lucide-react";
import Link from "next/link";

interface Comment {
  id: number;
  content: string;
  status: string;
  isApproved: boolean;
  authorName: string | null;
  authorEmail: string | null;
  createdAt: string;
  post: {
    id: number;
    title: string;
    slug: string;
  };
}

export function CommentManager({ initialComments }: { initialComments: Comment[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("PENDING"); // PENDING, APPROVED, REJECTED, ALL
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Filter client-side for now to avoid multiple fetches, but we could also fetch from API on filter change.
  const filteredComments = filter === "ALL" 
    ? comments 
    : comments.filter(c => c.status === filter);

  const fetchComments = async (newFilter: string) => {
    setIsLoading(true);
    setFilter(newFilter);
    setSelectedIds([]); // Clear selection on filter change
    try {
      const res = await fetch(`/api/admin/comments?status=${newFilter}`);
      const data = await res.json();
      if (data.comments) {
        setComments(data.comments);
      }
    } catch {
      toast.error("Yorumlar yüklenemedi");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = async (action: "approve" | "reject", ids: number[]) => {
    if (ids.length === 0) return;
    
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/comments", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ids })
      });
      
      if (res.ok) {
        toast.success(`İşlem başarılı (${ids.length} yorum)`);
        // Refresh current view
        await fetchComments(filter);
        router.refresh();
      } else {
        toast.error("İşlem başarısız");
      }
    } catch {
      toast.error("Sunucu hatası");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (ids: number[]) => {
    if (ids.length === 0) return;
    if (!confirm(`Seçili ${ids.length} yorumu tamamen silmek istediğinize emin misiniz?`)) return;

    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/comments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids })
      });
      
      if (res.ok) {
        toast.success("Yorumlar silindi");
        await fetchComments(filter);
        router.refresh();
      } else {
        toast.error("Silme işlemi başarısız");
      }
    } catch {
      toast.error("Sunucu hatası");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredComments.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredComments.map(c => c.id));
    }
  };

  const tabs = [
    { id: "PENDING", label: "Bekleyenler" },
    { id: "APPROVED", label: "Onaylananlar" },
    { id: "REJECTED", label: "Reddedilenler" },
    { id: "ALL", label: "Tümü" },
  ];

  return (
    <div className="space-y-4">
      {/* ── Filtre Sekmeleri ── */}
      <div className="flex border-b border-gray-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => fetchComments(tab.id)}
            className={`px-4 py-2.5 text-[12px] font-bold uppercase tracking-wide border-b-2 transition-colors ${
              filter === tab.id
                ? "border-[#c0001e] text-[#c0001e]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Toplu İşlem Barı ── */}
      {selectedIds.length > 0 && (
        <div className="bg-blue-50 border border-blue-100 p-3 flex items-center justify-between">
          <span className="text-[12px] font-bold text-blue-800">
            {selectedIds.length} yorum seçili
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => handleAction("approve", selectedIds)}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white text-[11px] font-bold rounded hover:bg-green-700 disabled:opacity-50"
            >
              <Check size={14} /> Toplu Onayla
            </button>
            <button
              onClick={() => handleAction("reject", selectedIds)}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-white text-[11px] font-bold rounded hover:bg-amber-600 disabled:opacity-50"
            >
              <X size={14} /> Toplu Reddet
            </button>
            <button
              onClick={() => handleDelete(selectedIds)}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white text-[11px] font-bold rounded hover:bg-red-700 disabled:opacity-50"
            >
              <Trash2 size={14} /> Toplu Sil
            </button>
          </div>
        </div>
      )}

      {/* ── Yorum Tablosu ── */}
      <div className="bg-white border border-gray-200 overflow-x-auto">
        {isLoading && <div className="h-0.5 w-full bg-blue-500 animate-pulse" />}
        <table className="w-full text-left text-[12.5px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 w-10 text-center">
                <input
                  type="checkbox"
                  checked={selectedIds.length === filteredComments.length && filteredComments.length > 0}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 text-[#c0001e] rounded border-gray-300 focus:ring-[#c0001e]"
                />
              </th>
              <th className="px-4 py-3 font-black text-gray-600 uppercase tracking-wide">Yorum & Kullanıcı</th>
              <th className="px-4 py-3 font-black text-gray-600 uppercase tracking-wide">Haber</th>
              <th className="px-4 py-3 font-black text-gray-600 uppercase tracking-wide w-28 text-center">Durum</th>
              <th className="px-4 py-3 font-black text-gray-600 uppercase tracking-wide w-36 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredComments.map(comment => (
              <tr key={comment.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-4 text-center align-top">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(comment.id)}
                    onChange={() => toggleSelect(comment.id)}
                    className="w-4 h-4 text-[#c0001e] rounded border-gray-300 focus:ring-[#c0001e]"
                  />
                </td>
                <td className="px-4 py-4 align-top">
                  <div className="font-bold text-gray-900">{comment.authorName} <span className="font-normal text-gray-500 text-[11px]">({comment.authorEmail})</span></div>
                  <div className="text-[10px] text-gray-400 mb-2">{new Date(comment.createdAt).toLocaleString("tr-TR")}</div>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
                </td>
                <td className="px-4 py-4 align-top">
                  <Link href={`/haber/${comment.post.slug}`} target="_blank" className="text-blue-600 hover:underline flex items-start gap-1 font-semibold leading-tight">
                    {comment.post.title} <ExternalLink size={12} className="flex-shrink-0 mt-0.5" />
                  </Link>
                </td>
                <td className="px-4 py-4 align-top text-center">
                  {comment.status === "APPROVED" && <span className="px-2 py-1 bg-green-100 text-green-800 text-[10px] font-bold rounded uppercase">Onaylı</span>}
                  {comment.status === "PENDING" && <span className="px-2 py-1 bg-amber-100 text-amber-800 text-[10px] font-bold rounded uppercase">Bekliyor</span>}
                  {comment.status === "REJECTED" && <span className="px-2 py-1 bg-red-100 text-red-800 text-[10px] font-bold rounded uppercase">Reddedildi</span>}
                </td>
                <td className="px-4 py-4 align-top text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {comment.status !== "APPROVED" && (
                      <button
                        onClick={() => handleAction("approve", [comment.id])}
                        disabled={isLoading}
                        className="p-1.5 text-green-600 hover:bg-green-50 border border-transparent hover:border-green-200 rounded transition-colors"
                        title="Onayla"
                      >
                        <Check size={16} />
                      </button>
                    )}
                    {comment.status !== "REJECTED" && (
                      <button
                        onClick={() => handleAction("reject", [comment.id])}
                        disabled={isLoading}
                        className="p-1.5 text-amber-600 hover:bg-amber-50 border border-transparent hover:border-amber-200 rounded transition-colors"
                        title="Reddet"
                      >
                        <X size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete([comment.id])}
                      disabled={isLoading}
                      className="p-1.5 text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 rounded transition-colors"
                      title="Sil"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredComments.length === 0 && !isLoading && (
          <div className="p-12 text-center text-gray-400 text-[13px]">
            Bu kategoride gösterilecek yorum bulunamadı.
          </div>
        )}
      </div>
    </div>
  );
}
