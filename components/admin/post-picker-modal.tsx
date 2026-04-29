/**
 * components/admin/post-picker-modal.tsx
 * Haber Seç Modal — Arama + Kategori Filtresi
 */
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { Search, X, Check, Loader2 } from "lucide-react";

interface Post {
  id:          number;
  title:       string;
  slug:        string;
  imageUrl:    string | null;
  status:      string;
  publishedAt: string | null;
  category:    { name: string; slug: string };
}

interface Props {
  /** Modal başlığı */
  label:         string;
  /** Seçili post ID */
  selectedId?:   number | null;
  /** Seçim tamamlandığında */
  onSelect:      (post: Post) => void;
  /** Temizle */
  onClear?:      () => void;
  /** Hangi statüsler aransın */
  allowedStatus?: string;
  /** Kategori filtresi (opsiyonel) */
  categorySlug?:  string;
  /** Mevcut seçili haber özeti (göstermek için) */
  selectedPost?:  { id: number; title: string; imageUrl?: string | null } | null;
}

export function PostPickerModal({
  label, selectedId, onSelect, onClear,
  allowedStatus = "PUBLISHED,DRAFT",
  selectedPost,
}: Props) {
  const [open,     setOpen]    = useState(false);
  const [query,    setQuery]   = useState("");
  const [catSlug,  setCatSlug] = useState("");
  const [status,   setStatus]  = useState(allowedStatus);
  const [posts,    setPosts]   = useState<Post[]>([]);
  const [loading,  setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const search = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q: query, status, limit: "30",
        ...(catSlug ? { categorySlug: catSlug } : {}),
      });
      const res  = await fetch(`/api/admin/posts/search?${params}`);
      const data = await res.json();
      setPosts(data.posts ?? []);
    } catch { setPosts([]); }
    finally { setLoading(false); }
  }, [query, status, catSlug]);

  /* İlk açılışta ve her filtre değişiminde ara */
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(search, 250);
    return () => clearTimeout(t);
  }, [open, search]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const handleSelect = (post: Post) => {
    onSelect(post);
    setOpen(false);
    setQuery("");
  };

  return (
    <div>
      {/* Seçim butonu / Mevcut seçili gösterimi */}
      <div className="flex items-center gap-2">
        {selectedPost ? (
          <div className="flex-1 flex items-center gap-2 border border-gray-200 bg-gray-50 px-3 py-2">
            {selectedPost.imageUrl && (
              <img src={selectedPost.imageUrl} alt="" className="w-12 h-8 object-cover flex-shrink-0" />
            )}
            <p className="text-[12px] font-semibold text-gray-800 truncate flex-1">{selectedPost.title}</p>
            {onClear && (
              <button onClick={onClear} className="text-gray-400 hover:text-red-500 flex-shrink-0">
                <X size={13} />
              </button>
            )}
          </div>
        ) : (
          <div className="flex-1 border border-dashed border-gray-300 px-3 py-2 text-[12px] text-gray-400">
            Seçilmedi
          </div>
        )}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-[11px] font-black uppercase hover:bg-indigo-700 whitespace-nowrap"
        >
          <Search size={11} />
          {selectedPost ? "Değiştir" : "Haber Seç"}
        </button>
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4">
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />

          {/* Panel */}
          <div className="relative bg-white w-full max-w-2xl shadow-2xl flex flex-col max-h-[75vh]">
            {/* Başlık */}
            <div className="flex items-center justify-between px-4 py-3 bg-gray-900 text-white flex-shrink-0">
              <h3 className="text-[13px] font-black uppercase tracking-wide">{label}</h3>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-white">
                <X size={16} />
              </button>
            </div>

            {/* Filtreler */}
            <div className="flex gap-2 p-3 border-b border-gray-200 flex-shrink-0">
              {/* Arama */}
              <div className="flex-1 relative">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Başlığa göre ara..."
                  className="w-full pl-7 pr-3 py-2 border border-gray-300 text-[12px] focus:outline-none focus:border-indigo-400"
                />
              </div>
              {/* Durum filtresi */}
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                className="border border-gray-300 px-2 py-2 text-[11px] focus:outline-none cursor-pointer"
              >
                <option value="PUBLISHED,DRAFT">Tümü</option>
                <option value="PUBLISHED">Yayında</option>
                <option value="DRAFT">Taslak</option>
              </select>
            </div>

            {/* Sonuçlar */}
            <div className="overflow-y-auto flex-1">
              {loading ? (
                <div className="flex items-center justify-center py-10 text-gray-400">
                  <Loader2 size={18} className="animate-spin mr-2" />
                  Aranıyor...
                </div>
              ) : posts.length === 0 ? (
                <div className="py-10 text-center text-[12px] text-gray-400">
                  Sonuç bulunamadı.
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {posts.map(post => {
                    const isSelected = post.id === selectedId;
                    return (
                      <button
                        key={post.id}
                        type="button"
                        onClick={() => handleSelect(post)}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                          isSelected ? "bg-indigo-50" : "hover:bg-gray-50"
                        }`}
                      >
                        {/* Görsel */}
                        <div className="w-16 h-11 flex-shrink-0 bg-gray-100 overflow-hidden">
                          {post.imageUrl ? (
                            <img src={post.imageUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300 text-[10px]">Görsel yok</div>
                          )}
                        </div>
                        {/* Bilgi */}
                        <div className="flex-1 min-w-0">
                          <p className={`text-[12.5px] font-bold leading-snug line-clamp-2 ${isSelected ? "text-indigo-700" : "text-gray-900"}`}>
                            {post.title}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-gray-400">{post.category.name}</span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 uppercase ${
                              post.status === "PUBLISHED"
                                ? "bg-green-100 text-green-700"
                                : "bg-amber-100 text-amber-700"
                            }`}>
                              {post.status === "PUBLISHED" ? "Yayında" : "Taslak"}
                            </span>
                          </div>
                        </div>
                        {/* Seçim işareti */}
                        {isSelected && (
                          <div className="w-5 h-5 bg-indigo-600 flex items-center justify-center flex-shrink-0">
                            <Check size={11} className="text-white" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Alt bilgi */}
            <div className="px-4 py-2.5 border-t border-gray-200 bg-gray-50 flex-shrink-0">
              <p className="text-[11px] text-gray-400">
                {posts.length} sonuç · Taslak haberler de seçilebilir — yayınlandığında blokta otomatik görünür
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
