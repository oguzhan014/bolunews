/**
 * components/admin/category-manager.tsx
 * Kategori Listesi + Sıralama + Ekleme/Düzenleme (tek sayfa, Light Mode)
 */
"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Plus, Pencil, Trash2, ChevronUp, ChevronDown,
  Check, X, Eye, EyeOff, Save,
} from "lucide-react";

interface Category {
  id:          number;
  name:        string;
  slug:        string;
  color:       string | null;
  order:       number;
  isActive:    boolean;
  description: string | null;
  postCount:   number;
}

const EMPTY_FORM = {
  name: "", slug: "", description: "", color: "#c0001e", order: 0, isActive: true,
};

function slugify(t: string) {
  return t.toLowerCase()
    .replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ş/g,"s")
    .replace(/ı/g,"i").replace(/ö/g,"o").replace(/ç/g,"c")
    .replace(/[^a-z0-9\s-]/g,"").replace(/\s+/g,"-").replace(/-+/g,"-").trim();
}

const inputCls = "w-full px-3 py-2 border border-gray-300 text-[12.5px] bg-white focus:outline-none focus:border-gray-500 transition-colors";

/* ── Inline Form (Ekle / Düzenle) ───────────────────── */
function CategoryForm({
  initial,
  onSave,
  onCancel,
  isPending,
}: {
  initial: typeof EMPTY_FORM & { id?: number };
  onSave:  (data: typeof EMPTY_FORM) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState(initial);
  const [slugLocked, setSlugLocked] = useState(!!initial.id);

  const update = (k: string, v: any) => {
    setForm(f => {
      const next = { ...f, [k]: v };
      if (k === "name" && !slugLocked) next.slug = slugify(v);
      return next;
    });
  };

  return (
    <div className="bg-gray-50 border border-gray-200 p-4 space-y-3">
      <h3 className="text-[12px] font-black text-gray-800 uppercase tracking-wide">
        {initial.id ? "Kategori Düzenle" : "Yeni Kategori Ekle"}
      </h3>

      <div className="grid grid-cols-2 gap-3">
        {/* Ad */}
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">
            Kategori Adı <span className="text-[#c0001e]">*</span>
          </label>
          <input
            type="text"
            value={form.name}
            onChange={e => update("name", e.target.value)}
            placeholder="Örn: Spor"
            className={inputCls}
            maxLength={60}
          />
        </div>

        {/* Slug */}
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">URL Slug</label>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={form.slug}
              onChange={e => { update("slug", slugify(e.target.value)); setSlugLocked(true); }}
              placeholder="spor"
              className={`${inputCls} font-mono text-[11.5px]`}
            />
            {slugLocked && (
              <button
                type="button"
                onClick={() => { setSlugLocked(false); update("name", form.name); }}
                className="px-2 border border-gray-300 text-[10px] font-bold text-gray-500 hover:bg-gray-100 whitespace-nowrap"
              >
                Sıfırla
              </button>
            )}
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">Önizleme: /{form.slug || "..."}</p>
        </div>

        {/* Açıklama */}
        <div className="col-span-2">
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Açıklama (opsiyonel)</label>
          <input
            type="text"
            value={form.description}
            onChange={e => update("description", e.target.value)}
            placeholder="Kategori hakkında kısa açıklama"
            className={inputCls}
          />
        </div>

        {/* Renk + Sıra */}
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Renk</label>
          <div className="flex gap-2 items-center">
            <input
              type="color"
              value={form.color}
              onChange={e => update("color", e.target.value)}
              className="w-10 h-9 border border-gray-300 cursor-pointer p-0.5 bg-white"
            />
            <input
              type="text"
              value={form.color}
              onChange={e => update("color", e.target.value)}
              placeholder="#c0001e"
              className="flex-1 px-3 py-2 border border-gray-300 text-[12px] font-mono bg-white focus:outline-none"
              maxLength={7}
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">
            Menü Sırası
          </label>
          <input
            type="number"
            value={form.order}
            onChange={e => update("order", parseInt(e.target.value) || 0)}
            min={0}
            className={inputCls}
          />
        </div>

        {/* Durum */}
        <div className="col-span-2 flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={form.isActive}
            onClick={() => update("isActive", !form.isActive)}
            className={`relative w-10 h-5 transition-colors rounded-full ${form.isActive ? "bg-green-500" : "bg-gray-200"}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isActive ? "translate-x-5" : ""}`} />
          </button>
          <span className="text-[12px] font-semibold text-gray-700">
            {form.isActive ? "Aktif — Menüde görünür" : "Pasif — Menüde gizli"}
          </span>
        </div>
      </div>

      {/* Butonlar */}
      <div className="flex gap-2 pt-1 border-t border-gray-200">
        <button
          type="button"
          onClick={() => onSave(form)}
          disabled={isPending || !form.name.trim()}
          className="flex items-center gap-2 px-4 py-2 bg-[#c0001e] text-white text-[12px] font-black uppercase tracking-wide hover:bg-[#a00019] transition-colors disabled:opacity-60"
        >
          {isPending
            ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <Save size={13} />
          }
          {initial.id ? "Güncelle" : "Kaydet"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-600 text-[12px] font-bold hover:bg-gray-100 transition-colors"
        >
          <X size={13} /> İptal
        </button>
      </div>
    </div>
  );
}

/* ── Ana Yönetim Bileşeni ────────────────────────────── */
export function CategoryManager({ categories: initial }: { categories: Category[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [cats, setCats]     = useState(initial);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const refresh = () => startTransition(() => { router.refresh(); });

  /* ── Sıra Yukarı/Aşağı ──────────────────────────── */
  const reorder = async (cat: Category, dir: "up" | "down") => {
    const newOrder = dir === "up" ? cat.order - 1 : cat.order + 1;
    if (newOrder < 0) return;
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: newOrder }),
      });
      if (res.ok) { refresh(); toast.success("Sıra güncellendi"); }
      else toast.error("Sıralama hatası");
    } catch { toast.error("Sunucu hatası"); }
  };

  /* ── Aktif/Pasif Toggle ─────────────────────────── */
  const toggleActive = async (cat: Category) => {
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      if (res.ok) {
        refresh();
        toast.success(cat.isActive ? "Pasife alındı" : "Aktif edildi");
      }
    } catch { toast.error("Sunucu hatası"); }
  };

  /* ── Kaydet (Ekle / Güncelle) ───────────────────── */
  const handleSave = async (data: typeof EMPTY_FORM & { id?: number }, editId?: number) => {
    try {
      const url    = editId ? `/api/admin/categories/${editId}` : "/api/admin/categories";
      const method = editId ? "PUT" : "POST";
      const res    = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error?.formErrors?.[0] ?? "Kayıt hatası");
        return;
      }
      toast.success(editId ? "Kategori güncellendi!" : "Kategori oluşturuldu!");
      setShowForm(false);
      setEditing(null);
      refresh();
    } catch { toast.error("Sunucu hatası"); }
  };

  /* ── Sil ────────────────────────────────────────── */
  const handleDelete = async (cat: Category) => {
    if (!confirm(`"${cat.name}" kategorisini silmek istiyor musunuz?\n\nNOT: İçinde haber olan kategoriler silinemez.`)) return;
    setDeleting(cat.id);
    try {
      const res  = await fetch(`/api/admin/categories/${cat.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) { toast.success("Kategori silindi"); refresh(); }
      else toast.error(data.error ?? "Silme hatası");
    } catch { toast.error("Sunucu hatası"); }
    finally { setDeleting(null); }
  };

  const sorted = [...cats].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

  return (
    <div className="space-y-4">

      {/* Yeni Ekle Butonu */}
      {!showForm && !editing && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#c0001e] text-white text-[12px] font-black uppercase tracking-wide hover:bg-[#a00019] transition-colors"
        >
          <Plus size={14} />
          Yeni Kategori Ekle
        </button>
      )}

      {/* Ekleme Formu */}
      {showForm && (
        <CategoryForm
          initial={{ ...EMPTY_FORM, order: Math.max(...cats.map(c => c.order), -1) + 1 }}
          onSave={data => handleSave(data)}
          onCancel={() => setShowForm(false)}
          isPending={isPending}
        />
      )}

      {/* ── Kategori Tablosu ──────────────────────── */}
      <div className="bg-white border border-gray-200 overflow-hidden">
        {isPending && <div className="h-0.5 bg-[#c0001e] animate-pulse" />}

        <table className="w-full text-[12.5px]">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-2.5 text-left font-black text-gray-600 text-[10px] uppercase tracking-wide w-16">Sıra</th>
              <th className="px-4 py-2.5 text-left font-black text-gray-600 text-[10px] uppercase tracking-wide">Kategori</th>
              <th className="px-4 py-2.5 text-left font-black text-gray-600 text-[10px] uppercase tracking-wide w-36">Slug</th>
              <th className="px-4 py-2.5 text-center font-black text-gray-600 text-[10px] uppercase tracking-wide w-20">Haber</th>
              <th className="px-4 py-2.5 text-center font-black text-gray-600 text-[10px] uppercase tracking-wide w-24">Durum</th>
              <th className="px-4 py-2.5 text-right font-black text-gray-600 text-[10px] uppercase tracking-wide w-40">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.map((cat, i) => (
              <React.Fragment key={cat.id}>
                <tr className="hover:bg-gray-50 transition-colors group">
                  {/* Sıra */}
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => reorder(cat, "up")}
                        disabled={i === 0}
                        className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-20 transition-colors"
                        title="Yukarı"
                      >
                        <ChevronUp size={14} />
                      </button>
                      <span className="text-[11px] font-mono text-gray-500 w-5 text-center">{cat.order}</span>
                      <button
                        onClick={() => reorder(cat, "down")}
                        disabled={i === sorted.length - 1}
                        className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-20 transition-colors"
                        title="Aşağı"
                      >
                        <ChevronDown size={14} />
                      </button>
                    </div>
                  </td>

                  {/* Ad + Renk */}
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-3 h-3 flex-shrink-0"
                        style={{ backgroundColor: cat.color ?? "#c0001e" }}
                      />
                      <span className="font-bold text-gray-900">{cat.name}</span>
                    </div>
                  </td>

                  {/* Slug */}
                  <td className="px-4 py-2.5">
                    <a
                      href={`/${cat.slug}`}
                      target="_blank"
                      rel="noopener"
                      className="text-[11.5px] font-mono text-gray-500 hover:text-[#c0001e] transition-colors"
                    >
                      /{cat.slug}
                    </a>
                  </td>

                  {/* Haber sayısı */}
                  <td className="px-4 py-2.5 text-center">
                    <span className="text-[12px] font-bold text-gray-700">{cat.postCount}</span>
                  </td>

                  {/* Durum */}
                  <td className="px-4 py-2.5 text-center">
                    <button
                      onClick={() => toggleActive(cat)}
                      className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 border transition-colors ${
                        cat.isActive
                          ? "bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
                          : "bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200"
                      }`}
                    >
                      {cat.isActive ? <Eye size={10} /> : <EyeOff size={10} />}
                      {cat.isActive ? "Aktif" : "Pasif"}
                    </button>
                  </td>

                  {/* İşlemler */}
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => { setEditing(cat); setShowForm(false); }}
                        className="flex items-center gap-1 px-2.5 py-1.5 border border-gray-200 text-gray-600 text-[11px] font-bold hover:border-gray-400 transition-colors"
                      >
                        <Pencil size={11} /> Düzenle
                      </button>
                      <button
                        onClick={() => handleDelete(cat)}
                        disabled={deleting === cat.id}
                        className="p-1.5 border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200 transition-colors disabled:opacity-40"
                        title="Sil"
                      >
                        {deleting === cat.id
                          ? <div className="w-3 h-3 border border-red-300 border-t-red-600 rounded-full animate-spin" />
                          : <Trash2 size={12} />}
                      </button>
                    </div>
                  </td>
                </tr>

                {/* Inline düzenleme formu */}
                {editing?.id === cat.id && (
                  <tr key={`edit-${cat.id}`}>
                    <td colSpan={6} className="px-4 py-3 bg-gray-50">
                      <CategoryForm
                        initial={{
                          id: cat.id,
                          name: cat.name,
                          slug: cat.slug,
                          description: cat.description ?? "",
                          color: cat.color ?? "#c0001e",
                          order: cat.order,
                          isActive: cat.isActive,
                        }}
                        onSave={data => handleSave(data, cat.id)}
                        onCancel={() => setEditing(null)}
                        isPending={isPending}
                      />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>

        {sorted.length === 0 && (
          <div className="px-4 py-12 text-center text-gray-400 text-[13px]">
            Henüz kategori yok.
          </div>
        )}
      </div>

      {/* Bilgi Notu */}
      <div className="flex items-start gap-2 text-[11px] text-gray-500 bg-blue-50 border border-blue-100 px-4 py-3">
        <span className="text-blue-400 mt-0.5 flex-shrink-0">ℹ</span>
        <span>
          Sıra (Order) değeri ne kadar düşükse menüde o kadar sola/öne gelir.{" "}
          Pasif kategoriler kırmızı nav menüsünden otomatik kalkar.
        </span>
      </div>
    </div>
  );
}
