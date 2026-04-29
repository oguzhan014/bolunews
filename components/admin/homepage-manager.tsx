/**
 * components/admin/homepage-manager.tsx
 * Anasayfa Blok Düzenleyici — Sabitleme + Sağ Panel Seçimi dahil
 */
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ChevronUp, ChevronDown, Pencil, Trash2, Plus,
  X, Save, Eye, EyeOff, Pin, PinOff, Layers,
} from "lucide-react";
import { PostPickerModal } from "./post-picker-modal";

/* ── Tipler ──────────────────────────────────────────── */
interface SidePost {
  id:       number;
  title:    string;
  imageUrl: string | null;
  category: { name: string; slug: string };
}
interface Block {
  id:            string;
  title:         string;
  categorySlug:  string | null;
  colorHex:      string;
  isActive:      boolean;
  order:         number;
  limit:         number;
  blockType:     string;
  pinnedPostIds: string | null;   // JSON string: number[]
  sidePost1Id:   number | null;
  sidePost2Id:   number | null;
  sidePost1:     SidePost | null;
  sidePost2:     SidePost | null;
}
interface Category { slug: string; name: string; color: string | null; }

/* ── Yardımcılar ─────────────────────────────────────── */
const inputCls = "w-full px-3 py-2 border border-gray-300 text-[12.5px] bg-white focus:outline-none focus:border-gray-500 transition-colors";

const BLOCK_TYPES = [
  { value: "slider",   label: "🎬 Hero Slider" },
  { value: "category", label: "Kategori Haberleri" },
  { value: "national", label: "Ulusal Haberler" },
  { value: "featured", label: "Öne Çıkan Haber" },
];

function parsePinned(raw: string | null): number[] {
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}

/* ── Blok Ekleme/Düzenleme Formu ────────────────────── */
function BlockForm({ initial, categories, onSave, onCancel, isPending }: {
  initial: Partial<Block>;
  categories: Category[];
  onSave: (data: any) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState({
    title:        initial.title        ?? "",
    categorySlug: initial.categorySlug ?? "",
    colorHex:     initial.colorHex    ?? "#c0001e",
    isActive:     initial.isActive     ?? true,
    order:        initial.order        ?? 0,
    limit:        initial.limit        ?? 5,
    blockType:    initial.blockType    ?? "category",
  });
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="bg-indigo-50 border border-indigo-200 p-4 space-y-3">
      <h3 className="text-[12px] font-black text-indigo-900 uppercase tracking-wide">
        {initial.id ? "Bloğu Düzenle" : "Yeni Blok Ekle"}
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Blok Başlığı <span className="text-red-600">*</span></label>
          <input type="text" value={form.title} onChange={e => set("title", e.target.value)}
            placeholder="Örn: GÜNDEM" className={inputCls} />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Blok Tipi</label>
          <select value={form.blockType} onChange={e => set("blockType", e.target.value)} className={`${inputCls} cursor-pointer`}>
            {BLOCK_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        {(form.blockType === "category" || form.blockType === "slider") && (
          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1">
              Kaynak Kategori
              {form.blockType === "slider" && <span className="ml-1 text-amber-600">(Slider için)</span>}
            </label>
            <select value={form.categorySlug ?? ""} onChange={e => set("categorySlug", e.target.value)} className={`${inputCls} cursor-pointer`}>
              <option value="">Otomatik (en son haberler)</option>
              {categories.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
        )}
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Başlık Rengi</label>
          <div className="flex gap-2">
            <input type="color" value={form.colorHex} onChange={e => set("colorHex", e.target.value)}
              className="w-10 h-9 border border-gray-300 p-0.5 cursor-pointer" />
            <input type="text" value={form.colorHex} onChange={e => set("colorHex", e.target.value)}
              className="flex-1 px-2.5 py-2 border border-gray-300 text-[12px] font-mono bg-white focus:outline-none" />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Haber Sayısı (limit)</label>
          <input type="number" value={form.limit} onChange={e => set("limit", parseInt(e.target.value) || 5)}
            min={1} max={20} className={inputCls} />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Sıra (Order)</label>
          <input type="number" value={form.order} onChange={e => set("order", parseInt(e.target.value) || 0)}
            min={0} className={inputCls} />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => set("isActive", !form.isActive)}
          className={`relative w-10 h-5 rounded-full transition-colors ${form.isActive ? "bg-green-500" : "bg-gray-200"}`}>
          <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isActive ? "translate-x-5" : ""}`} />
        </button>
        <span className="text-[12px] font-semibold text-gray-700">{form.isActive ? "Aktif — Anasayfada görünür" : "Pasif — Gizli"}</span>
      </div>
      <div className="flex gap-2 pt-1 border-t border-indigo-200">
        <button type="button" onClick={() => onSave(form)} disabled={isPending || !form.title.trim()}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-[12px] font-black uppercase hover:bg-indigo-700 disabled:opacity-60">
          {isPending ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={13} />}
          {initial.id ? "Güncelle" : "Bloğu Ekle"}
        </button>
        <button type="button" onClick={onCancel}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-600 text-[12px] font-bold hover:bg-gray-100">
          <X size={13} /> İptal
        </button>
      </div>
    </div>
  );
}

/* ── Sabitleme Paneli (inline, her blok için) ─────────── */
function PinPanel({ block, onUpdate }: {
  block: Block;
  onUpdate: () => void;
}) {
  const [pinned, setPinned] = useState<number[]>(parsePinned(block.pinnedPostIds));
  const [saving, setSaving] = useState(false);
  const [sidePost1, setSidePost1] = useState<{ id: number; title: string; imageUrl?: string | null } | null>(
    block.sidePost1 ? { id: block.sidePost1.id, title: block.sidePost1.title, imageUrl: block.sidePost1.imageUrl } : null
  );
  const [sidePost2, setSidePost2] = useState<{ id: number; title: string; imageUrl?: string | null } | null>(
    block.sidePost2 ? { id: block.sidePost2.id, title: block.sidePost2.title, imageUrl: block.sidePost2.imageUrl } : null
  );

  const save = async (newPinned?: number[], s1?: number | null, s2?: number | null) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: block.id,
          pinnedPostIds: newPinned ?? pinned,
          sidePost1Id: s1 !== undefined ? s1 : (sidePost1?.id ?? null),
          sidePost2Id: s2 !== undefined ? s2 : (sidePost2?.id ?? null),
        }),
      });
      if (res.ok) { toast.success("Sabitleme güncellendi"); onUpdate(); }
      else toast.error("Kayıt hatası");
    } catch { toast.error("Hata"); }
    finally { setSaving(false); }
  };

  const addPin = (post: any) => {
    if (pinned.includes(post.id)) return;
    const next = [post.id, ...pinned];
    setPinned(next);
    save(next);
  };

  const removePin = (id: number) => {
    const next = pinned.filter(p => p !== id);
    setPinned(next);
    save(next);
  };

  const movePin = (idx: number, dir: "up" | "down") => {
    const next = [...pinned];
    const swapIdx = dir === "up" ? idx - 1 : idx + 1;
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    setPinned(next);
    save(next);
  };

  const isSlider = block.blockType === "slider";

  return (
    <div className="border-t border-indigo-100 bg-indigo-50/50 px-4 py-3 space-y-3">

      {/* Sağ Panel — Sadece Slider */}
      {isSlider && (
        <div className="space-y-2">
          <p className="text-[11px] font-black text-gray-700 uppercase tracking-wide flex items-center gap-1.5">
            <span className="w-2 h-2 bg-amber-500 rounded-full" />
            Sağ Panel Haberleri (Slider'dan bağımsız 2 kart)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-[10px] font-bold text-gray-500 mb-1">Üst Kart (Haber 1)</p>
              <PostPickerModal
                label="Haber 1 — Sağ Üst Kart"
                selectedId={sidePost1?.id ?? null}
                selectedPost={sidePost1}
                allowedStatus="PUBLISHED,DRAFT"
                onSelect={post => {
                  const p = { id: post.id, title: post.title, imageUrl: post.imageUrl };
                  setSidePost1(p);
                  save(undefined, post.id, undefined);
                }}
                onClear={() => {
                  setSidePost1(null);
                  save(undefined, null, undefined);
                }}
              />
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-500 mb-1">Alt Kart (Haber 2)</p>
              <PostPickerModal
                label="Haber 2 — Sağ Alt Kart"
                selectedId={sidePost2?.id ?? null}
                selectedPost={sidePost2}
                allowedStatus="PUBLISHED,DRAFT"
                onSelect={post => {
                  const p = { id: post.id, title: post.title, imageUrl: post.imageUrl };
                  setSidePost2(p);
                  save(undefined, undefined, post.id);
                }}
                onClear={() => {
                  setSidePost2(null);
                  save(undefined, undefined, null);
                }}
              />
            </div>
          </div>
          <p className="text-[10px] text-amber-700 bg-amber-50 border border-amber-100 px-2 py-1">
            Bu 2 kart slider'daki haberlerden tamamen bağımsız — istediğin herhangi bir haberi seç
          </p>
        </div>
      )}

      {/* Sabitlenmiş Haberler */}
      <div>
        <p className="text-[11px] font-black text-gray-700 uppercase tracking-wide flex items-center gap-1.5 mb-2">
          <Pin size={11} />
          Sabitlenmiş Haberler{" "}
          <span className="text-[9px] font-normal text-gray-400 normal-case">
            (bu haberler blokta önce çıkar; kalan slotlar kategoriden otomatik dolar)
          </span>
        </p>

        {/* Haber ekle */}
        <PostPickerModal
          label="Sabitleme için haber seç"
          selectedId={null}
          allowedStatus="PUBLISHED,DRAFT"
          onSelect={addPin}
        />

        {/* Sabitlenmiş liste */}
        {pinned.length > 0 ? (
          <div className="mt-2 border border-indigo-200 divide-y divide-indigo-100 bg-white">
            {pinned.map((id, idx) => (
              <div key={id} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50">
                <span className="text-[10px] font-black text-indigo-600 w-5 text-center">{idx + 1}</span>
                <div className="flex flex-col gap-0.5">
                  <button onClick={() => movePin(idx, "up")} disabled={idx === 0}
                    className="text-gray-400 hover:text-gray-700 disabled:opacity-20 leading-none">
                    <ChevronUp size={12} />
                  </button>
                  <button onClick={() => movePin(idx, "down")} disabled={idx === pinned.length - 1}
                    className="text-gray-400 hover:text-gray-700 disabled:opacity-20 leading-none">
                    <ChevronDown size={12} />
                  </button>
                </div>
                <span className="text-[11px] text-gray-700 font-mono flex-1">ID #{id}</span>
                <button onClick={() => removePin(id)}
                  className="text-gray-400 hover:text-red-500">
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[11px] text-gray-400 italic">
            Sabitlenmiş haber yok — blok tamamen otomatik çalışıyor
          </p>
        )}
        {saving && (
          <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-indigo-600">
            <div className="w-3 h-3 border border-indigo-400 border-t-indigo-700 rounded-full animate-spin" />
            Kaydediliyor...
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Ana Bileşen
   ══════════════════════════════════════════════════════ */
export function HomepageManager({
  blocks: initial,
  categories,
}: {
  blocks: Block[];
  categories: Category[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showForm, setShowForm]   = useState(false);
  const [editing,  setEditing]    = useState<Block | null>(null);
  const [deleting, setDeleting]   = useState<string | null>(null);
  const [openPin,  setOpenPin]    = useState<string | null>(null); // hangi blokta pin panel açık

  const refresh = () => startTransition(() => router.refresh());

  /* ── Sıralama ─────────────────────────────────────── */
  const reorder = async (block: Block, dir: "up" | "down") => {
    const newOrder = dir === "up" ? block.order - 1 : block.order + 1;
    try {
      await fetch("/api/admin/homepage", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: block.id, order: newOrder }),
      });
      refresh(); toast.success("Sıra güncellendi");
    } catch { toast.error("Hata"); }
  };

  /* ── Aktif/Pasif ──────────────────────────────────── */
  const toggleActive = async (block: Block) => {
    try {
      await fetch("/api/admin/homepage", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: block.id, isActive: !block.isActive }),
      });
      refresh(); toast.success(block.isActive ? "Pasife alındı" : "Aktif edildi");
    } catch { toast.error("Hata"); }
  };

  /* ── Kaydet ───────────────────────────────────────── */
  const handleSave = async (data: any, editId?: string) => {
    try {
      const url    = "/api/admin/homepage";
      const method = editId ? "PUT" : "POST";
      const body   = editId ? { ...data, id: editId } : data;
      const res    = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json   = await res.json();
      if (!res.ok) { toast.error(json.error?.formErrors?.[0] ?? "Hata"); return; }
      toast.success(editId ? "Blok güncellendi!" : "Blok eklendi!");
      setShowForm(false); setEditing(null); refresh();
    } catch { toast.error("Sunucu hatası"); }
  };

  /* ── Sil ──────────────────────────────────────────── */
  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`"${title}" bloğunu silmek istiyor musunuz?`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/homepage?id=${id}`, { method: "DELETE" });
      if (res.ok) { toast.success("Blok silindi"); refresh(); }
      else toast.error("Silme hatası");
    } catch { toast.error("Hata"); }
    finally { setDeleting(null); }
  };

  const sorted = [...initial].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-4">
      {/* Bilgi Bandı */}
      <div className="bg-indigo-50 border border-indigo-100 px-4 py-3 text-[12px] text-indigo-800 flex items-start gap-2">
        <span className="flex-shrink-0 mt-0.5">ℹ</span>
        <div className="space-y-0.5">
          <p className="font-bold">Blok Tipleri:</p>
          <p>Hero Slider — Ekran genişliğinde büyük fotoğraflı kaydırmalı blok (sağda 2 kutucuklu liste dahil).</p>
          <p>Kategori Haberleri — Sol büyük görsel + sağ liste düzeni.</p>
          <p>Her blokta "Sabitleme" ile haberleri manuel seçip önce çıkarabilirsin; kalan slotlar otomatik dolar.</p>
        </div>
      </div>

      {/* Yeni Ekle */}
      {!showForm && !editing && (
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-[12px] font-black uppercase hover:bg-indigo-700 transition-colors">
          <Plus size={14} /> Yeni Blok Ekle
        </button>
      )}

      {showForm && (
        <BlockForm
          initial={{ order: Math.max(...initial.map(b => b.order), -1) + 1 }}
          categories={categories}
          onSave={data => handleSave(data)}
          onCancel={() => setShowForm(false)}
          isPending={isPending}
        />
      )}

      {/* Blok Listesi */}
      <div className="bg-white border border-gray-200 overflow-hidden">
        {isPending && <div className="h-0.5 bg-indigo-600 animate-pulse" />}

        {sorted.length === 0 ? (
          <div className="px-4 py-12 text-center text-gray-400 text-[13px]">
            Henüz blok yok. Yukarıdan ekleyin.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {sorted.map((block, i) => (
              <div key={block.id} className="hover:bg-gray-50/50 transition-colors">

                {/* Blok satırı */}
                <div className="flex items-center gap-3 px-4 py-3">
                  {/* Sıralama */}
                  <div className="flex flex-col gap-0.5 flex-shrink-0">
                    <button onClick={() => reorder(block, "up")} disabled={i === 0}
                      className="p-0.5 text-gray-400 hover:text-gray-700 disabled:opacity-20">
                      <ChevronUp size={14} />
                    </button>
                    <span className="text-[10px] font-mono text-gray-400 text-center">{block.order}</span>
                    <button onClick={() => reorder(block, "down")} disabled={i === sorted.length - 1}
                      className="p-0.5 text-gray-400 hover:text-gray-700 disabled:opacity-20">
                      <ChevronDown size={14} />
                    </button>
                  </div>

                  {/* Renk çubuğu */}
                  <div className="w-1 h-12 flex-shrink-0" style={{ backgroundColor: block.colorHex }} />

                  {/* Bilgi */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-black text-gray-900 text-[13px]">{block.title}</p>
                      <span className="text-[9px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 uppercase">
                        {BLOCK_TYPES.find(t => t.value === block.blockType)?.label ?? block.blockType}
                      </span>
                      {parsePinned(block.pinnedPostIds).length > 0 && (
                        <span className="text-[9px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 flex items-center gap-0.5">
                          <Pin size={8} /> {parsePinned(block.pinnedPostIds).length} sabit
                        </span>
                      )}
                      {(block.sidePost1Id || block.sidePost2Id) && (
                        <span className="text-[9px] font-bold bg-blue-100 text-blue-700 px-1.5 py-0.5">
                          Sağ panel seçili
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-[11px] text-gray-400">
                      {block.categorySlug
                        ? <span>📂 {categories.find(c => c.slug === block.categorySlug)?.name ?? block.categorySlug}</span>
                        : <span>📂 Tüm Haberler</span>}
                      <span>· {block.limit} haber</span>
                    </div>
                  </div>

                  {/* İşlemler */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Sabitleme paneli aç/kapat */}
                    <button
                      onClick={() => setOpenPin(openPin === block.id ? null : block.id)}
                      className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 border transition-colors ${
                        openPin === block.id
                          ? "bg-amber-50 text-amber-700 border-amber-300"
                          : "bg-gray-50 text-gray-600 border-gray-200 hover:border-amber-300"
                      }`}
                      title="Sabitleme & Sağ Panel"
                    >
                      <Pin size={10} /> Sabitle
                    </button>
                    <button onClick={() => toggleActive(block)}
                      className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 border ${
                        block.isActive
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-gray-100 text-gray-500 border-gray-200"
                      }`}>
                      {block.isActive ? <Eye size={10} /> : <EyeOff size={10} />}
                      {block.isActive ? "Aktif" : "Pasif"}
                    </button>
                    <button onClick={() => { setEditing(block); setShowForm(false); setOpenPin(null); }}
                      className="p-1.5 border border-gray-200 text-gray-500 hover:text-indigo-600 hover:border-indigo-300">
                      <Pencil size={12} />
                    </button>
                    <button onClick={() => handleDelete(block.id, block.title)} disabled={deleting === block.id}
                      className="p-1.5 border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200 disabled:opacity-40">
                      {deleting === block.id
                        ? <div className="w-3 h-3 border border-red-300 border-t-red-600 rounded-full animate-spin" />
                        : <Trash2 size={12} />}
                    </button>
                  </div>
                </div>

                {/* Sabitleme Paneli */}
                {openPin === block.id && (
                  <PinPanel block={block} onUpdate={refresh} />
                )}

                {/* Inline düzenleme */}
                {editing?.id === block.id && (
                  <div className="px-4 pb-3">
                    <BlockForm
                      initial={block}
                      categories={categories}
                      onSave={data => handleSave(data, block.id)}
                      onCancel={() => setEditing(null)}
                      isPending={isPending}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
