/**
 * components/admin/obituary-table.tsx
 * Vefat İlanı Data Table — Client Component
 */
"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Search, Pencil, Trash2, ChevronLeft, ChevronRight, MapPin,
} from "lucide-react";

const DISTRICTS: Record<string, string> = {
  MERKEZ:    "Merkez",
  GEREDE:    "Gerede",
  MENGEN:    "Mengen",
  MUDURNU:   "Mudurnu",
  GOYNUK:    "Göynük",
  YENICAGA:  "Yeniçağa",
  DORTDIVAN: "Dörtdivan",
  SEBEN:     "Seben",
  KIBRISCIK: "Kıbrıscık",
};

interface Obituary {
  id:              number;
  name:            string;
  deathDate:       string;
  funeralLocation: string | null;
  funeralTime:     string | null;
  description:     string | null;
  imageUrl:        string | null;
  district:        string;
  isActive:        boolean;
}

export function ObituaryTable({
  items, total, page, pages, initialSearch, initialDistrict,
}: {
  items: Obituary[]; total: number; page: number; pages: number;
  initialSearch: string; initialDistrict: string;
}) {
  const router   = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [search,   setSearch]   = useState(initialSearch);
  const [district, setDistrict] = useState(initialDistrict);
  const [deleting, setDeleting] = useState<number | null>(null);

  const applyFilters = (s = search, d = district, p = 1) => {
    const sp = new URLSearchParams();
    if (s) sp.set("search", s);
    if (d) sp.set("district", d);
    if (p > 1) sp.set("page", String(p));
    startTransition(() => router.push(`${pathname}?${sp.toString()}`));
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`"${name}" ilanını kalıcı olarak silmek istiyor musunuz?`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/obituaries/${id}`, { method: "DELETE" });
      if (res.ok) { toast.success("İlan silindi"); startTransition(() => router.refresh()); }
      else toast.error("Silme hatası");
    } catch { toast.error("Sunucu hatası"); }
    finally { setDeleting(null); }
  };

  const inputCls = "px-3 py-2 border border-gray-300 text-[12px] bg-white focus:outline-none focus:border-gray-500";

  return (
    <div className="space-y-3">
      {/* Filtreler */}
      <div className="bg-white border border-gray-200 p-3 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[180px]">
          <label className="block text-[11px] font-bold text-gray-600 mb-1">İsim Ara</label>
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text" value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === "Enter" && applyFilters()}
              placeholder="Ad Soyad..." className={`${inputCls} pl-8 w-full`}
            />
          </div>
        </div>
        <div className="w-44">
          <label className="block text-[11px] font-bold text-gray-600 mb-1">İlçe</label>
          <select
            value={district}
            onChange={e => { setDistrict(e.target.value); applyFilters(search, e.target.value); }}
            className={`${inputCls} w-full`}
          >
            <option value="">Tüm İlçeler</option>
            {Object.entries(DISTRICTS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => applyFilters()}
          disabled={isPending}
          className="px-4 py-2 bg-gray-800 text-white text-[12px] font-bold hover:bg-gray-700 transition-colors disabled:opacity-60"
        >
          Ara
        </button>
        {(search || district) && (
          <button
            onClick={() => { setSearch(""); setDistrict(""); applyFilters("", ""); }}
            className="text-[11px] font-bold text-gray-400 hover:text-red-600 transition-colors"
          >
            Temizle ×
          </button>
        )}
      </div>

      {/* Tablo */}
      <div className="bg-white border border-gray-200 overflow-hidden">
        {isPending && <div className="h-0.5 bg-gray-600 animate-pulse" />}
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-2.5 text-left font-black text-gray-600 text-[10px] uppercase tracking-wide">Ad Soyad</th>
                <th className="px-4 py-2.5 text-left font-black text-gray-600 text-[10px] uppercase tracking-wide w-28">Vefat Tarihi</th>
                <th className="px-4 py-2.5 text-left font-black text-gray-600 text-[10px] uppercase tracking-wide w-28">İlçe</th>
                <th className="px-4 py-2.5 text-left font-black text-gray-600 text-[10px] uppercase tracking-wide">Cenaze Yeri</th>
                <th className="px-4 py-2.5 text-center font-black text-gray-600 text-[10px] uppercase tracking-wide w-24">Durum</th>
                <th className="px-4 py-2.5 text-right font-black text-gray-600 text-[10px] uppercase tracking-wide w-28">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-[13px]">
                    İlan bulunamadı.{" "}
                    <Link href="/bh-studio/vefat-ilanlari/yeni" className="text-gray-700 font-bold hover:underline">
                      İlk ilanı ekle →
                    </Link>
                  </td>
                </tr>
              ) : items.map(item => (
                <tr key={item.id} className="hover:bg-gray-50 group">
                  <td className="px-4 py-3">
                    <p className="font-bold text-gray-900">{item.name}</p>
                    {item.description && (
                      <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">{item.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {new Date(item.deathDate).toLocaleDateString("tr-TR", {
                      day: "numeric", month: "long", year: "numeric"
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1 text-gray-600">
                      <MapPin size={11} className="text-gray-400" />
                      {DISTRICTS[item.district] ?? item.district}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {item.funeralLocation ?? <span className="text-gray-300 italic">Belirtilmedi</span>}
                    {item.funeralTime && (
                      <span className="text-[11px] text-gray-400 ml-1">· {item.funeralTime}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-[10px] font-bold uppercase border px-2 py-0.5 ${
                      item.isActive
                        ? "bg-green-50 text-green-700 border-green-200"
                        : "bg-gray-100 text-gray-400 border-gray-200"
                    }`}>
                      {item.isActive ? "Yayında" : "Pasif"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/bh-studio/vefat-ilanlari/${item.id}`}
                        className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-200 text-gray-600 text-[11px] font-bold hover:border-gray-400 transition-colors"
                      >
                        <Pencil size={11} /> Düzenle
                      </Link>
                      <button
                        onClick={() => handleDelete(item.id, item.name)}
                        disabled={deleting === item.id}
                        className="p-1.5 border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200 transition-colors disabled:opacity-40"
                      >
                        {deleting === item.id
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

        {/* Sayfalama */}
        {pages > 1 && (
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between bg-gray-50">
            <p className="text-[11px] text-gray-500">
              <strong>{total}</strong> ilanın <strong>{(page-1)*20+1}–{Math.min(page*20,total)}</strong> arası
            </p>
            <div className="flex gap-1.5">
              <button
                onClick={() => applyFilters(search, district, page - 1)}
                disabled={page <= 1}
                className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-300 text-[12px] font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft size={13} /> Önceki
              </button>
              <span className="text-[12px] text-gray-500 px-2 self-center font-mono">{page}/{pages}</span>
              <button
                onClick={() => applyFilters(search, district, page + 1)}
                disabled={page >= pages}
                className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-300 text-[12px] font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition-colors"
              >
                Sonraki <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
