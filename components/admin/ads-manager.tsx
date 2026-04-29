/**
 * components/admin/ads-manager.tsx
 * Reklam Slot Yönetimi — Client Component
 */
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, X, Save, Check, Code, Image as ImageIcon } from "lucide-react";

const POSITIONS: Record<string, { label: string; size: string; desc: string }> = {
  HEADER_BANNER: { label: "Üst Banner",      size: "728×90",  desc: "Site başlığı altı" },
  SIDEBAR_TOP:   { label: "Sidebar Üst",     size: "300×250", desc: "Haber detay sidebar'ı üst" },
  SIDEBAR_MID:   { label: "Sidebar Orta",    size: "300×250", desc: "Haber detay sidebar'ı orta" },
  IN_CONTENT:    { label: "Haber İçi",       size: "600×200", desc: "Haber içeriği ortası" },
  FOOTER_BANNER: { label: "Footer Banner",   size: "728×90",  desc: "Footer üstü" },
};

interface Ad {
  id:          number;
  name:        string;
  position:    string;
  imageUrl:    string | null;
  targetUrl:   string | null;
  codeSnippet: string | null;
  isActive:    boolean;
  startDate:   string | null;
  endDate:     string | null;
}

const EMPTY: Omit<Ad, "id"> = {
  name: "", position: "HEADER_BANNER",
  imageUrl: "", targetUrl: "", codeSnippet: "",
  isActive: true, startDate: "", endDate: "",
};

const inputCls = "w-full px-3 py-2 border border-gray-300 text-[12.5px] bg-white focus:outline-none focus:border-gray-500 transition-colors";

function AdForm({ initial, onSave, onCancel, isPending }: {
  initial: typeof EMPTY & { id?: number };
  onSave: (d: typeof EMPTY) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState(initial);
  const [mode, setMode]  = useState<"image"|"code">(initial.codeSnippet ? "code" : "image");
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="bg-gray-50 border border-gray-200 p-4 space-y-4">
      <h3 className="text-[12px] font-black text-gray-800 uppercase tracking-wide">
        {initial.id ? "Reklam Düzenle" : "Yeni Reklam Ekle"}
      </h3>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Reklam Adı <span className="text-red-600">*</span></label>
          <input type="text" value={form.name} onChange={e => set("name", e.target.value)}
            placeholder="Örn: Sidebar Reklam 1" className={inputCls} />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Konum <span className="text-red-600">*</span></label>
          <select value={form.position} onChange={e => set("position", e.target.value)} className={`${inputCls} cursor-pointer`}>
            {Object.entries(POSITIONS).map(([k, v]) => (
              <option key={k} value={k}>{v.label} ({v.size})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tip seçimi */}
      <div>
        <label className="block text-[11px] font-bold text-gray-600 mb-2">İçerik Tipi</label>
        <div className="flex gap-2">
          <button type="button" onClick={() => setMode("image")}
            className={`flex items-center gap-2 px-3 py-2 border text-[12px] font-bold transition-colors ${mode === "image" ? "border-[#c0001e] bg-red-50 text-[#c0001e]" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>
            <ImageIcon size={13} /> Görsel + Link
          </button>
          <button type="button" onClick={() => setMode("code")}
            className={`flex items-center gap-2 px-3 py-2 border text-[12px] font-bold transition-colors ${mode === "code" ? "border-[#c0001e] bg-red-50 text-[#c0001e]" : "border-gray-300 text-gray-600 hover:bg-gray-50"}`}>
            <Code size={13} /> AdSense / HTML Kodu
          </button>
        </div>
      </div>

      {mode === "image" ? (
        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Görsel URL</label>
            <input type="url" value={form.imageUrl ?? ""} onChange={e => set("imageUrl", e.target.value)}
              placeholder="https://..." className={inputCls} />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-600 mb-1">Tıklama URL (hedef link)</label>
            <input type="url" value={form.targetUrl ?? ""} onChange={e => set("targetUrl", e.target.value)}
              placeholder="https://..." className={inputCls} />
          </div>
        </div>
      ) : (
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Google AdSense / HTML Kodu</label>
          <textarea
            value={form.codeSnippet ?? ""}
            onChange={e => set("codeSnippet", e.target.value)}
            rows={6}
            placeholder={"<ins class=\"adsbygoogle\"\n  style=\"display:block\"\n  data-ad-client=\"ca-pub-XXXX\"\n  data-ad-slot=\"XXXX\"\n  data-ad-format=\"auto\"></ins>"}
            className={`${inputCls} font-mono text-[11px] resize-none`}
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Başlangıç Tarihi</label>
          <input type="date" value={form.startDate?.slice(0,10) ?? ""} onChange={e => set("startDate", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-gray-600 mb-1">Bitiş Tarihi</label>
          <input type="date" value={form.endDate?.slice(0,10) ?? ""} onChange={e => set("endDate", e.target.value)} className={inputCls} />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" role="switch" aria-checked={form.isActive}
          onClick={() => set("isActive", !form.isActive)}
          className={`relative w-10 h-5 rounded-full transition-colors ${form.isActive ? "bg-green-500" : "bg-gray-200"}`}>
          <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isActive ? "translate-x-5" : ""}`} />
        </button>
        <span className="text-[12px] font-semibold text-gray-700">{form.isActive ? "Aktif" : "Pasif"}</span>
      </div>

      <div className="flex gap-2 pt-1 border-t border-gray-200">
        <button type="button" onClick={() => onSave(form)} disabled={isPending || !form.name.trim()}
          className="flex items-center gap-2 px-4 py-2 bg-[#c0001e] text-white text-[12px] font-black uppercase hover:bg-[#a00019] disabled:opacity-60">
          {isPending ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={13} />}
          Kaydet
        </button>
        <button type="button" onClick={onCancel}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-600 text-[12px] font-bold hover:bg-gray-100">
          <X size={13} /> İptal
        </button>
      </div>
    </div>
  );
}

export function AdsManager({ ads: initial }: { ads: Ad[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]   = useState<Ad | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const refresh = () => startTransition(() => router.refresh());

  const handleSave = async (data: typeof EMPTY, editId?: number) => {
    const payload = {
      ...data,
      imageUrl:    data.imageUrl    || null,
      targetUrl:   data.targetUrl   || null,
      codeSnippet: data.codeSnippet || null,
      startDate:   data.startDate   || null,
      endDate:     data.endDate     || null,
    };
    try {
      const url    = editId ? `/api/admin/ads/${editId}` : "/api/admin/ads";
      const method = editId ? "PUT" : "POST";
      const res    = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json   = await res.json();
      if (!res.ok) { toast.error(json.error?.formErrors?.[0] ?? "Kayıt hatası"); return; }
      toast.success(editId ? "Reklam güncellendi!" : "Reklam eklendi!");
      setShowForm(false); setEditing(null); refresh();
    } catch { toast.error("Sunucu hatası"); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`"${name}" reklamını silmek istiyor musunuz?`)) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/ads/${id}`, { method: "DELETE" });
      if (res.ok) { toast.success("Reklam silindi"); refresh(); }
      else toast.error("Silme hatası");
    } catch { toast.error("Sunucu hatası"); }
    finally { setDeleting(null); }
  };

  const toggleActive = async (ad: Ad) => {
    try {
      await fetch(`/api/admin/ads/${ad.id}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !ad.isActive }),
      });
      refresh(); toast.success(ad.isActive ? "Pasife alındı" : "Aktif edildi");
    } catch { toast.error("Hata"); }
  };

  /* Konumlara göre grupla */
  const grouped = Object.keys(POSITIONS).map(pos => ({
    pos,
    info: POSITIONS[pos],
    ads: initial.filter(a => a.position === pos),
  }));

  return (
    <div className="space-y-4">
      {!showForm && !editing && (
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-orange-500 text-white text-[12px] font-black uppercase hover:bg-orange-600 transition-colors">
          <Plus size={14} /> Yeni Reklam Ekle
        </button>
      )}

      {showForm && (
        <AdForm
          initial={{ ...EMPTY }}
          onSave={data => handleSave(data)}
          onCancel={() => setShowForm(false)}
          isPending={isPending}
        />
      )}

      {/* Konum grupları */}
      <div className="space-y-4">
        {grouped.map(({ pos, info, ads }) => (
          <div key={pos} className="bg-white border border-gray-200 overflow-hidden">
            {/* Başlık */}
            <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
              <div>
                <h3 className="text-[12px] font-black text-gray-800 uppercase tracking-wide">{info.label}</h3>
                <p className="text-[10px] text-gray-400">{info.size} · {info.desc}</p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 border ${ads.some(a=>a.isActive) ? "bg-green-50 text-green-700 border-green-200" : "bg-gray-100 text-gray-400 border-gray-200"}`}>
                {ads.filter(a => a.isActive).length} aktif
              </span>
            </div>

            {/* Reklamlar */}
            {ads.length === 0 ? (
              <div className="px-4 py-6 text-center text-[12px] text-gray-400">
                Bu konumda reklam yok.{" "}
                <button onClick={() => { setShowForm(true); }} className="text-orange-500 font-bold hover:underline">Ekle →</button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {ads.map(ad => (
                  <>
                    <div key={ad.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 group">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-bold text-gray-900 truncate">{ad.name}</p>
                          {ad.codeSnippet ? (
                            <span className="text-[9px] font-bold bg-blue-100 text-blue-700 px-1.5 py-0.5 uppercase">AdSense</span>
                          ) : (
                            <span className="text-[9px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 uppercase">Görsel</span>
                          )}
                        </div>
                        {ad.imageUrl && <p className="text-[11px] text-gray-400 font-mono truncate mt-0.5">{ad.imageUrl}</p>}
                        {ad.startDate && <p className="text-[10px] text-gray-400 mt-0.5">{new Date(ad.startDate).toLocaleDateString("tr-TR")} – {ad.endDate ? new Date(ad.endDate).toLocaleDateString("tr-TR") : "Süresiz"}</p>}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button onClick={() => toggleActive(ad)}
                          className={`text-[10px] font-bold px-2 py-1 border ${ad.isActive ? "bg-green-50 text-green-700 border-green-200" : "bg-gray-100 text-gray-500 border-gray-200"} hover:opacity-80`}>
                          {ad.isActive ? "Aktif" : "Pasif"}
                        </button>
                        <button onClick={() => { setEditing(ad); setShowForm(false); }}
                          className="p-1.5 border border-gray-200 text-gray-500 hover:text-gray-900 hover:border-gray-400">
                          <Pencil size={12} />
                        </button>
                        <button onClick={() => handleDelete(ad.id, ad.name)} disabled={deleting === ad.id}
                          className="p-1.5 border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200 disabled:opacity-40">
                          {deleting === ad.id ? <div className="w-3 h-3 border border-red-300 border-t-red-600 rounded-full animate-spin" /> : <Trash2 size={12} />}
                        </button>
                      </div>
                    </div>
                    {editing?.id === ad.id && (
                      <div key={`edit-${ad.id}`} className="px-4 py-3 bg-gray-50">
                        <AdForm
                          initial={{ ...ad, startDate: ad.startDate?.slice(0,10) ?? "", endDate: ad.endDate?.slice(0,10) ?? "" }}
                          onSave={data => handleSave(data, ad.id)}
                          onCancel={() => setEditing(null)}
                          isPending={isPending}
                        />
                      </div>
                    )}
                  </>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
