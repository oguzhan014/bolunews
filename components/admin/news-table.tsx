/**
 * components/admin/news-table.tsx
 * Haber Listesi Data Table — Client Component
 * Arama, filtre, silme, sayfalama içerir.
 */
"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Search, Filter, Pencil, Trash2, Eye, Zap,
  Star, ChevronLeft, ChevronRight, ExternalLink, Copy,
} from "lucide-react";

interface Post {
  id:          number;
  title:       string;
  slug:        string;
  status:      string;
  isTicker:    boolean;
  isFeatured:  boolean;
  imageUrl:    string | null;
  publishedAt: string | null;
  createdAt:   string;
  viewCount:   number;
  category:    { id: number; name: string; color: string | null };
  author:      { name: string };
}

interface Category { id: number; name: string; }

interface NewsTableProps {
  posts:              Post[];
  categories:         Category[];
  total:              number;
  page:               number;
  pages:              number;
  initialSearch:      string;
  initialCategoryId:  string;
  initialStatus:      string;
}

/* ── Durum Etiketi ───────────────────────────────────── */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    PUBLISHED:      { label: "Yayında",    cls: "bg-green-50 text-green-700 border-green-200" },
    DRAFT:          { label: "Taslak",     cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
    PENDING_REVIEW: { label: "İnceleme",   cls: "bg-blue-50 text-blue-700 border-blue-200" },
    ARCHIVED:       { label: "Arşiv",      cls: "bg-gray-100 text-gray-500 border-gray-200" },
  };
  const s = map[status] ?? { label: status, cls: "bg-gray-100 text-gray-500 border-gray-200" };
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase border px-1.5 py-0.5 ${s.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        status === "PUBLISHED" ? "bg-green-500" :
        status === "DRAFT"     ? "bg-yellow-500" :
        status === "PENDING_REVIEW" ? "bg-blue-500" : "bg-gray-400"
      }`} />
      {s.label}
    </span>
  );
}

/* ── Ana Tablo Bileşeni ───────────────────────────────── */
export function NewsTable({
  posts, categories, total, page, pages,
  initialSearch, initialCategoryId, initialStatus,
}: NewsTableProps) {
  const router   = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [search,     setSearch]     = useState(initialSearch);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [status,     setStatus]     = useState(initialStatus);
  const [deleting,   setDeleting]   = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkLoading, setBulkLoading] = useState(false);

  const allSelected = posts.length > 0 && selectedIds.size === posts.length;
  const someSelected = selectedIds.size > 0;

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const toggleAll = () => {
    setSelectedIds(allSelected ? new Set() : new Set(posts.map(p => p.id)));
  };

  const handleBulkAction = async (action: string) => {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    const label = action === "delete" ? "arşivlemek" : "durum değiştirmek";
    if (!confirm(`${ids.length} haberi ${label} istiyor musunuz?`)) return;
    setBulkLoading(true);
    try {
      const res = await fetch("/api/admin/news/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, action }),
      });
      if (!res.ok) throw new Error();
      toast.success(`${ids.length} haber işlendi!`);
      setSelectedIds(new Set());
      startTransition(() => router.refresh());
    } catch {
      toast.error("İşlem başarısız!");
    } finally {
      setBulkLoading(false);
    }
  };

  /* URL'yi güncelle */
  const applyFilters = (newSearch = search, newCat = categoryId, newStatus = status, newPage = 1) => {
    const sp = new URLSearchParams();
    if (newSearch)  sp.set("search",     newSearch);
    if (newCat)     sp.set("categoryId", newCat);
    if (newStatus)  sp.set("status",     newStatus);
    if (newPage > 1) sp.set("page",     String(newPage));
    startTransition(() => router.push(`${pathname}?${sp.toString()}`));
  };

  /* Soft delete */
  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`"${title.substring(0, 50)}..." haberini arşivlemek istiyor musunuz?\n\n(Haber silinmez, arşive taşınır)`)) return;
    setDeleting(id);
    try {
      const res  = await fetch(`/api/admin/news/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        toast.success("Haber arşivlendi");
        startTransition(() => router.refresh());
      } else {
        toast.error("Silme hatası");
      }
    } catch {
      toast.error("Sunucu hatası");
    } finally {
      setDeleting(null);
    }
  };

  const inputCls = "px-3 py-2 border border-gray-300 text-[12px] bg-white focus:outline-none focus:border-gray-500 transition-colors";

  return (
    <div className="space-y-3">

      {/* ── Filtre Satırı ─────────────────────────────── */}
      <div className="bg-white border border-gray-200 p-3 flex flex-wrap gap-3 items-end">
        {/* Arama */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Başlık Ara</label>
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === "Enter" && applyFilters()}
              placeholder="Haber başlığı..."
              className={`${inputCls} pl-8 w-full`}
            />
          </div>
        </div>

        {/* Kategori */}
        <div className="w-44">
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Kategori</label>
          <select
            value={categoryId}
            onChange={e => { setCategoryId(e.target.value); applyFilters(search, e.target.value, status); }}
            className={`${inputCls} w-full`}
          >
            <option value="">Tüm Kategoriler</option>
            {categories.map(c => (
              <option key={c.id} value={String(c.id)}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Durum */}
        <div className="w-40">
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Durum</label>
          <select
            value={status}
            onChange={e => { setStatus(e.target.value); applyFilters(search, categoryId, e.target.value); }}
            className={`${inputCls} w-full`}
          >
            <option value="">Tümü</option>
            <option value="PUBLISHED">Yayında</option>
            <option value="DRAFT">Taslak</option>
            <option value="PENDING_REVIEW">İncelemede</option>
            <option value="ARCHIVED">Arşiv</option>
          </select>
        </div>

        {/* Ara butonu */}
        <button
          onClick={() => applyFilters()}
          disabled={isPending}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-[12px] font-bold hover:bg-gray-700 transition-colors disabled:opacity-60"
        >
          <Filter size={13} />
          Filtrele
        </button>

        {/* Temizle */}
        {(search || categoryId || status) && (
          <button
            onClick={() => { setSearch(""); setCategoryId(""); setStatus(""); applyFilters("", "", ""); }}
            className="text-[11px] font-bold text-gray-400 hover:text-red-600 transition-colors"
          >
            Temizle ×
          </button>
        )}
      </div>

      {/* ── Toplu İşlem Bar ─────────────────────────── */}
      {someSelected && (
        <div className="bg-gray-900 text-white px-4 py-2.5 flex items-center justify-between">
          <span className="text-[12px] font-bold">{selectedIds.size} haber seçildi</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBulkAction("PUBLISHED")}
              disabled={bulkLoading}
              className="px-3 py-1.5 text-[11px] font-bold bg-green-600 hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              Yayınla
            </button>
            <button
              onClick={() => handleBulkAction("DRAFT")}
              disabled={bulkLoading}
              className="px-3 py-1.5 text-[11px] font-bold bg-yellow-600 hover:bg-yellow-700 transition-colors disabled:opacity-50"
            >
              Taslağa Al
            </button>
            <button
              onClick={() => handleBulkAction("ARCHIVED")}
              disabled={bulkLoading}
              className="px-3 py-1.5 text-[11px] font-bold bg-gray-600 hover:bg-gray-500 transition-colors disabled:opacity-50"
            >
              Arşivle
            </button>
            <button
              onClick={() => handleBulkAction("delete")}
              disabled={bulkLoading}
              className="px-3 py-1.5 text-[11px] font-bold bg-red-700 hover:bg-red-600 transition-colors disabled:opacity-50"
            >
              Çöpe Taşı
            </button>
            <button onClick={() => setSelectedIds(new Set())} className="text-gray-400 hover:text-white text-[11px] ml-2">
              İptal
            </button>
          </div>
        </div>
      )}

      {/* ── Tablo ─────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 overflow-hidden">
        {isPending && (
          <div className="h-1 bg-[#c0001e] animate-pulse" />
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-3 py-2.5 w-9">
                  <input type="checkbox" checked={allSelected} onChange={toggleAll}
                    className="w-3.5 h-3.5 cursor-pointer accent-[#c0001e]" />
                </th>
                <th className="px-4 py-2.5 text-left font-black text-gray-700 uppercase tracking-wide text-[10px] w-16">Görsel</th>
                <th className="px-4 py-2.5 text-left font-black text-gray-700 uppercase tracking-wide text-[10px]">Başlık</th>
                <th className="px-4 py-2.5 text-left font-black text-gray-700 uppercase tracking-wide text-[10px] w-28">Kategori</th>
                <th className="px-4 py-2.5 text-left font-black text-gray-700 uppercase tracking-wide text-[10px] w-24">Durum</th>
                <th className="px-4 py-2.5 text-center font-black text-gray-700 uppercase tracking-wide text-[10px] w-16">Bayrak</th>
                <th className="px-4 py-2.5 text-left font-black text-gray-700 uppercase tracking-wide text-[10px] w-28">Tarih</th>
                <th className="px-4 py-2.5 text-right font-black text-gray-700 uppercase tracking-wide text-[10px] w-32">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {posts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-400 text-[13px]">
                    Haber bulunamadı.{" "}
                    <Link href="/bh-studio/haberler/yeni" className="text-[#c0001e] font-bold hover:underline">
                      İlk haberi ekle →
                    </Link>
                  </td>
                </tr>
              ) : posts.map(post => (
                <tr key={post.id} className={`hover:bg-gray-50 transition-colors group ${selectedIds.has(post.id) ? "bg-blue-50" : ""}`}>

                  {/* Checkbox */}
                  <td className="px-3 py-2.5">
                    <input type="checkbox" checked={selectedIds.has(post.id)} onChange={() => toggleSelect(post.id)}
                      className="w-3.5 h-3.5 cursor-pointer accent-[#c0001e]" />
                  </td>

                  {/* Thumbnail */}
                  <td className="px-4 py-2.5">
                    <div className="relative w-12 h-9 overflow-hidden bg-gray-100 flex-shrink-0">
                      {post.imageUrl ? (
                        <Image
                          src={post.imageUrl}
                          alt={post.title}
                          fill
                          className="object-cover"
                          sizes="40px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-gray-300 text-[9px] font-bold">YOK</span>
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Başlık + Yazar */}
                  <td className="px-4 py-2.5 max-w-xs">
                    <p className="font-semibold text-gray-900 line-clamp-2 leading-snug group-hover:text-[#c0001e] transition-colors">
                      {post.title}
                    </p>
                    <p className="text-[10.5px] text-gray-400 mt-0.5">
                      {post.author.name} · {post.viewCount.toLocaleString("tr-TR")} okuma
                    </p>
                  </td>

                  {/* Kategori */}
                  <td className="px-4 py-2.5">
                    <span
                      className="text-[9px] font-black uppercase tracking-wider text-white px-2 py-0.5 whitespace-nowrap"
                      style={{ backgroundColor: post.category.color ?? "#c0001e" }}
                    >
                      {post.category.name}
                    </span>
                  </td>

                  {/* Durum */}
                  <td className="px-4 py-2.5">
                    <StatusBadge status={post.status} />
                  </td>

                  {/* Bayraklar */}
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-center gap-1.5">
                      {post.isTicker && (
                        <span title="Son Dakika" className="text-amber-500">
                          <Zap size={13} fill="currentColor" />
                        </span>
                      )}
                      {post.isFeatured && (
                        <span title="Öne Çıkan" className="text-blue-500">
                          <Star size={13} fill="currentColor" />
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Tarih */}
                  <td className="px-4 py-2.5 text-gray-400 whitespace-nowrap">
                    {new Date(post.publishedAt ?? post.createdAt).toLocaleDateString("tr-TR", {
                      day: "numeric", month: "short", year: "numeric"
                    })}
                  </td>

                  {/* İşlemler */}
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Düzenle */}
                      <Link
                        href={`/bh-studio/haberler/${post.id}`}
                        className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-200 text-gray-600 text-[11px] font-bold hover:border-gray-400 hover:text-gray-900 transition-colors"
                        title="Düzenle"
                      >
                        <Pencil size={11} />
                        Düzenle
                      </Link>

                      {/* Önizle */}
                      <a
                        href={`/haber/${post.slug}`}
                        target="_blank"
                        rel="noopener"
                        className="p-1.5 border border-gray-200 text-gray-400 hover:text-blue-600 hover:border-blue-200 transition-colors"
                        title="Siteyi Gör"
                      >
                        <ExternalLink size={12} />
                      </a>

                      {/* Sil */}
                      <button
                        onClick={() => handleDelete(post.id, post.title)}
                        disabled={deleting === post.id}
                        className="p-1.5 border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200 transition-colors disabled:opacity-40"
                        title="Arşivle"
                      >
                        {deleting === post.id
                          ? <div className="w-3 h-3 border border-red-300 border-t-red-600 rounded-full animate-spin" />
                          : <Trash2 size={12} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ── Sayfalama ──────────────────────────────── */}
        {pages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between bg-gray-50">
            <p className="text-[11px] text-gray-500">
              Toplam <strong>{total}</strong> haberden{" "}
              <strong>{(page - 1) * 20 + 1}–{Math.min(page * 20, total)}</strong> gösteriliyor
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => applyFilters(search, categoryId, status, page - 1)}
                disabled={page <= 1 || isPending}
                className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-300 text-[12px] font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={13} />
                Önceki
              </button>
              <span className="text-[12px] text-gray-600 px-2 font-mono">{page} / {pages}</span>
              <button
                onClick={() => applyFilters(search, categoryId, status, page + 1)}
                disabled={page >= pages || isPending}
                className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-300 text-[12px] font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Sonraki
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
