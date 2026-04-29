/**
 * components/admin/news-form.tsx
 * Haber Oluşturma / Düzenleme Formu — Paylaşımlı bileşen
 * "use client" — TipTap editörü içerdiği için
 */
"use client";

import { useState, useTransition, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { TipTapEditor } from "./tiptap-editor";
import {
  Save, ArrowLeft, Eye, Upload, X, Zap,
  Star, AlertCircle, ImageIcon, Pin, Clock, Copy,
} from "lucide-react";

interface Category {
  id: number;
  name: string;
  color: string | null;
}

interface NewsFormProps {
  categories: Category[];
  initialData?: {
    id?: number;
    title?: string;
    slug?: string;
    excerpt?: string;
    content?: string;
    imageUrl?: string | null;
    categoryId?: number;
    status?: string;
    isTicker?: boolean;
    isFeatured?: boolean;
    publishedAt?: string | null;
    metaTitle?: string | null;
    metaDescription?: string | null;
    pinnedToBlockId?: string | null;
  };
}

/* ── Slug üretici (istemci tarafı) ──────────────────── */
function toSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s")
    .replace(/ı/g, "i").replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

/* ── Form Alanı Sarmalayıcısı ────────────────────────── */
function Field({ label, required, hint, children }: {
  label: string; required?: boolean; hint?: string; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[12px] font-bold text-gray-700 mb-1.5">
        {label} {required && <span className="text-[#c0001e]">*</span>}
      </label>
      {children}
      {hint && <p className="text-[11px] text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}

/* ── Input Stilleri ──────────────────────────────────── */
const inputCls = "w-full px-3 py-2.5 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors";
const selectCls = `${inputCls} cursor-pointer`;

/* ── Ana Form ────────────────────────────────────────── */
export function NewsForm({ categories, initialData = {} }: NewsFormProps) {
  const router  = useRouter();
  const isEdit  = !!initialData.id;
  const [isPending, startTransition] = useTransition();

  /* Form state */
  const [title,      setTitle]      = useState(initialData.title ?? "");
  const [slug,       setSlug]       = useState(initialData.slug ?? "");
  const [slugLocked, setSlugLocked] = useState(isEdit);
  const [excerpt,    setExcerpt]    = useState(initialData.excerpt ?? "");
  const [content,    setContent]    = useState(initialData.content ?? "");
  const [categoryId, setCategoryId] = useState<number>(initialData.categoryId ?? 0);
  const [status,     setStatus]     = useState(initialData.status ?? "DRAFT");
  const [isTicker,   setIsTicker]   = useState(initialData.isTicker ?? false);
  const [isFeatured, setIsFeatured] = useState(initialData.isFeatured ?? false);
  const [imageUrl,   setImageUrl]   = useState(initialData.imageUrl ?? "");
  const [metaTitle,  setMetaTitle]  = useState(initialData.metaTitle ?? "");
  const [metaMeta,        setMetaMeta]       = useState(initialData.metaDescription ?? "");
  const [pinnedToBlockId, setPinnedToBlockId] = useState(initialData.pinnedToBlockId ?? "");
  const [scheduledAt, setScheduledAt] = useState<string>(
    initialData.publishedAt ? new Date(initialData.publishedAt).toISOString().slice(0, 16) : ""
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isCloningPost, setIsCloningPost] = useState(false);
  const [blocks, setBlocks] = useState<{ id: string; title: string }[]>([]);

  /* Blokları çek */
  useEffect(() => {
    fetch("/api/admin/homepage")
      .then(r => r.json())
      .then(d => setBlocks(d.blocks ?? []))
      .catch(() => {});
  }, []);

  /* Slug otomatik güncelle */
  useEffect(() => {
    if (!slugLocked && title) setSlug(toSlug(title));
  }, [title, slugLocked]);

  /* Görsel yükleme */
  const fileRef = useRef<HTMLInputElement>(null);
  const handleImageUpload = async (file: File) => {
    setIsUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.url) { setImageUrl(data.url); toast.success("Görsel yüklendi"); }
      else toast.error(data.error ?? "Yükleme hatası");
    } catch {
      toast.error("Görsel yüklenemedi");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleImageUpload(file);
  };

  /* Form gönder */
  const handleSubmit = async (e: React.FormEvent, submitStatus = status) => {
    e.preventDefault();

    if (!title.trim())   { toast.error("Başlık zorunludur");  return; }
    if (!categoryId)     { toast.error("Kategori seçiniz");   return; }
    if (!content.trim()) { toast.error("İçerik zorunludur");  return; }

    // Zamanlanmış yayın: ileri tarih seçildiyse SCHEDULED durumu
    const resolvedStatus = scheduledAt && new Date(scheduledAt) > new Date() && submitStatus === "PUBLISHED"
      ? "PUBLISHED"
      : submitStatus;

    const payload = {
      title, slug, excerpt, content, categoryId,
      imageUrl: imageUrl || null,
      status: resolvedStatus, isTicker, isFeatured,
      metaTitle: metaTitle || null,
      metaDescription: metaMeta || null,
      pinnedToBlockId: pinnedToBlockId || null,
      publishedAt: scheduledAt ? scheduledAt : null,
    };

    startTransition(async () => {
      try {
        const url    = isEdit ? `/api/admin/news/${initialData.id}` : "/api/admin/news";
        const method = isEdit ? "PUT" : "POST";
        const res    = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify(payload),
        });
        const data = await res.json();

        if (!res.ok) {
          toast.error(data.error?.formErrors?.[0] ?? "Kayıt hatası");
          return;
        }

        toast.success(isEdit ? "Haber güncellendi!" : "Haber başarıyla oluşturuldu!");
        router.push("/bh-studio/haberler");
        router.refresh();
      } catch {
        toast.error("Sunucu hatası, lütfen tekrar deneyin");
      }
    });
  };

  const handleContentChange = useCallback((html: string) => {
    setContent(html);
  }, []);

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex gap-6 items-start">

        {/* ═══════════════ SOL — ANA ALAN ═══════════════ */}
        <div className="flex-1 min-w-0 space-y-4">

          {/* Başlık */}
          <Field label="Haber Başlığı" required>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Dikkat çekici bir başlık yazın..."
              className={inputCls}
              maxLength={200}
            />
            <p className="text-[11px] text-gray-400 mt-1">{title.length}/200 karakter</p>
          </Field>

          {/* Slug */}
          <Field label="URL Kodu (Slug)" hint="Otomatik oluşturulur, değiştirmek için tıklayın">
            <div className="flex gap-2">
              <input
                type="text"
                value={slug}
                onChange={e => { setSlug(toSlug(e.target.value)); setSlugLocked(true); }}
                className={inputCls}
                placeholder="haber-url-kodu"
              />
              {slugLocked && (
                <button
                  type="button"
                  onClick={() => { setSlugLocked(false); setSlug(toSlug(title)); }}
                  className="px-3 py-2 text-[11px] font-bold border border-gray-300 text-gray-600 hover:border-gray-400 whitespace-nowrap"
                >
                  Sıfırla
                </button>
              )}
            </div>
            <p className="text-[11px] text-gray-400 mt-1">
              Önizleme: <span className="font-mono text-gray-600">/haber/{slug || "..."}</span>
            </p>
          </Field>

          {/* Spot / Özet */}
          <Field label="Spot / Özet" hint="Detay sayfasında kırmızı çizgili alanda görünür. ~120 karakter önerilir.">
            <textarea
              value={excerpt}
              onChange={e => setExcerpt(e.target.value)}
              rows={3}
              placeholder="Haberin kısa özeti..."
              className={`${inputCls} resize-none`}
              maxLength={400}
            />
            <p className="text-[11px] text-gray-400 mt-1">{excerpt.length}/400 karakter</p>
          </Field>

          {/* TipTap Editör */}
          <Field label="Haber İçeriği" required>
            <TipTapEditor
              value={content}
              onChange={handleContentChange}
              minHeight={450}
            />
          </Field>

          {/* SEO Alanları */}
          <details className="border border-gray-200 bg-gray-50">
            <summary className="px-4 py-3 text-[12px] font-bold text-gray-700 cursor-pointer select-none hover:bg-gray-100">
              SEO Ayarları (Opsiyonel)
            </summary>
            <div className="p-4 space-y-3">
              <Field label="Meta Başlık">
                <input
                  type="text"
                  value={metaTitle}
                  onChange={e => setMetaTitle(e.target.value)}
                  placeholder="Boş bırakılırsa haber başlığı kullanılır"
                  className={inputCls}
                  maxLength={70}
                />
              </Field>
              <Field label="Meta Açıklama">
                <textarea
                  value={metaMeta}
                  onChange={e => setMetaMeta(e.target.value)}
                  rows={2}
                  placeholder="Arama motorlarında görünecek açıklama (~155 karakter)"
                  className={`${inputCls} resize-none`}
                  maxLength={160}
                />
              </Field>
            </div>
          </details>
        </div>

        {/* ═══════════════ SAĞ — SİDEBAR ═══════════════ */}
        <div className="w-72 flex-shrink-0 space-y-4">

          {/* Yayınlama Kontrolleri */}
          <div className="bg-white border border-gray-200 p-4 space-y-4">
            <h3 className="text-[12px] font-black text-gray-900 uppercase tracking-wide border-b border-gray-100 pb-2">
              Yayınlama
            </h3>

            {/* Durum */}
            <Field label="Yayın Durumu">
              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                className={selectCls}
              >
                <option value="DRAFT">Taslak</option>
                <option value="PUBLISHED">Yayınla</option>
                <option value="PENDING_REVIEW">İncelemeye Gönder</option>
                <option value="ARCHIVED">Arşivle</option>
              </select>
            </Field>

            {/* Zamanlanmış Yayın */}
            <Field label="Zamanlanmış Yayın" hint="Boş bırakılırsa hemen yayınlanır">
              <div className="relative">
                <Clock size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={e => setScheduledAt(e.target.value)}
                  className={`${inputCls} pl-8 text-[12px]`}
                  min={new Date().toISOString().slice(0, 16)}
                />
              </div>
              {scheduledAt && new Date(scheduledAt) > new Date() && (
                <p className="text-[10px] text-blue-600 mt-1 bg-blue-50 border border-blue-100 px-2 py-1 flex items-center gap-1">
                  <Clock size={9} />
                  {new Date(scheduledAt).toLocaleString("tr-TR")} tarihinde yayınlanacak
                </p>
              )}
            </Field>

            {/* Kategori */}
            <Field label="Kategori" required>
              <select
                value={categoryId}
                onChange={e => setCategoryId(Number(e.target.value))}
                className={selectCls}
              >
                <option value={0}>Kategori Seçin...</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </Field>

            {/* Toggle'lar */}
            <div className="space-y-3 pt-1">
              <Toggle
                id="isTicker"
                checked={isTicker}
                onChange={setIsTicker}
                icon={<Zap size={13} />}
                label="Son Dakika Bandı"
                hint="Ticker'da göster"
                color="amber"
              />
              <Toggle
                id="isFeatured"
                checked={isFeatured}
                onChange={setIsFeatured}
                icon={<Star size={13} />}
                label="Öne Çıkar"
                hint="Hero slider'da göster"
                color="blue"
              />
            </div>

            {/* Bloga İğnele */}
            {blocks.length > 0 && (
              <div className="pt-3 border-t border-gray-100">
                <label className="block text-[12px] font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Pin size={12} className="text-indigo-600" />
                  Anasayfa Bloğuna İğnele
                  <span className="text-[10px] font-normal text-gray-400">(opsiyonel)</span>
                </label>
                <select
                  value={pinnedToBlockId}
                  onChange={e => setPinnedToBlockId(e.target.value)}
                  className={selectCls}
                >
                  <option value="">İğneleme — Bloğa bağlama</option>
                  {blocks.map(b => (
                    <option key={b.id} value={b.id}>{b.title}</option>
                  ))}
                </select>
                <p className="text-[10.5px] text-indigo-600 mt-1 bg-indigo-50 border border-indigo-100 px-2 py-1">
                  Haber yayınlandığında seçilen bloğun başına otomatik eklenir.
                  Taslakken vitrine taşınmaz.
                </p>
              </div>
            )}


            {/* Butonlar */}
            <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
              {/* Taslak kaydet */}
              <button
                type="button"
                onClick={e => handleSubmit(e as any, "DRAFT")}
                disabled={isPending}
                className="w-full py-2 border border-gray-300 text-[12px] font-bold text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-60"
              >
                Taslak Kaydet
              </button>

              {/* Yayınla / Zamanla */}
              <button
                type="button"
                onClick={e => handleSubmit(e as any, "PUBLISHED")}
                disabled={isPending}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#c0001e] text-white text-[12px] font-black uppercase tracking-wide hover:bg-[#a00019] transition-colors disabled:opacity-60"
              >
                {isPending ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : scheduledAt && new Date(scheduledAt) > new Date() ? (
                  <Clock size={14} />
                ) : (
                  <Save size={14} />
                )}
                {isPending ? "Kaydediliyor..."
                  : scheduledAt && new Date(scheduledAt) > new Date() ? "Zamanlanmış Yayınla"
                  : "Yayınla"}
              </button>

              {/* Önizleme (yeni sekmede açar) */}
              {isEdit && initialData.slug && (
                <a
                  href={`/haber/${initialData.slug}`}
                  target="_blank"
                  rel="noopener"
                  className="w-full flex items-center justify-center gap-2 py-2 border border-gray-200 text-[12px] font-bold text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors"
                >
                  <Eye size={13} />
                  Önizle (Yeni Sekme)
                </a>
              )}

              {/* Klonla */}
              {isEdit && initialData.id && (
                <button
                  type="button"
                  disabled={isCloningPost}
                  onClick={async () => {
                    if (!confirm("Bu haberi kopyalamak istiyor musunuz? Taslak olarak yeni bir haber oluşturulacak.")) return;
                    setIsCloningPost(true);
                    try {
                      const res = await fetch(`/api/admin/news/${initialData.id}/clone`, { method: "POST" });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error);
                      toast.success("Haber kopyalandı! Taslak olarak kaydedildi.");
                      router.push(`/bh-studio/haberler/${data.post.id}`);
                    } catch (err: any) {
                      toast.error(err.message || "Kopyalama başarısız");
                    } finally {
                      setIsCloningPost(false);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 border border-gray-200 text-[12px] font-bold text-gray-600 hover:border-gray-400 hover:text-gray-900 transition-colors disabled:opacity-50"
                >
                  {isCloningPost ? <div className="w-3 h-3 border border-gray-400 border-t-gray-700 rounded-full animate-spin" /> : <Copy size={13} />}
                  {isCloningPost ? "Kopyalanıyor..." : "Haberi Kopyala"}
                </button>
              )}
            </div>
          </div>

          {/* Kapak Görseli */}
          <div className="bg-white border border-gray-200 p-4 space-y-3">
            <h3 className="text-[12px] font-black text-gray-900 uppercase tracking-wide border-b border-gray-100 pb-2">
              Kapak Görseli
            </h3>

            {/* Mevcut görsel önizleme */}
            {imageUrl && (
              <div className="relative">
                <div className="relative overflow-hidden" style={{ aspectRatio: "16/9" }}>
                  <Image
                    src={imageUrl}
                    alt="Kapak görseli önizleme"
                    fill
                    className="object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
                  className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white hover:bg-red-700 transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
            )}

            {/* Sürükle-bırak alanı */}
            <div
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-300 p-4 text-center cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-colors"
            >
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); }}
              />
              {isUploading ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-6 h-6 border-2 border-gray-300 border-t-[#c0001e] rounded-full animate-spin" />
                  <span className="text-[11px] text-gray-400">Yükleniyor...</span>
                </div>
              ) : (
                <>
                  <Upload size={20} className="mx-auto text-gray-400 mb-2" />
                  <p className="text-[11px] font-semibold text-gray-500">Sürükle-bırak veya tıkla</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">JPG, PNG, WEBP — max 5MB</p>
                </>
              )}
            </div>

            {/* URL ile ekle */}
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">veya URL ile ekle</label>
              <div className="flex gap-1.5">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 px-2.5 py-2 border border-gray-300 text-[12px] bg-white focus:outline-none focus:border-gray-500"
                />
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
                  className="p-2 border border-gray-300 text-gray-400 hover:text-red-500 hover:border-red-200 transition-colors"
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          </div>

          {/* Bilgi Kutusu */}
          {isEdit && (
            <div className="bg-amber-50 border border-amber-200 p-3 flex gap-2">
              <AlertCircle size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-800">
                Değişiklikler kaydedildiğinde sitede hemen yansır.
              </p>
            </div>
          )}

          {/* İptal */}
          <Link
            href="/bh-studio/haberler"
            className="flex items-center gap-2 text-[12px] text-gray-500 hover:text-gray-700 transition-colors"
          >
            <ArrowLeft size={13} />
            Haberlere Dön
          </Link>
        </div>
      </div>
    </form>
  );
}

/* ── Toggle Bileşeni ─────────────────────────────────── */
function Toggle({ id, checked, onChange, icon, label, hint, color }: {
  id: string; checked: boolean; onChange: (v: boolean) => void;
  icon: React.ReactNode; label: string; hint: string;
  color: "amber" | "blue";
}) {
  const colors = {
    amber: { bg: "bg-amber-500", border: "border-amber-300" },
    blue:  { bg: "bg-blue-500",  border: "border-blue-300"  },
  };
  const c = colors[color];

  return (
    <div className={`flex items-center justify-between p-2.5 border ${checked ? c.border + " bg-opacity-10" : "border-gray-200"} transition-colors`}>
      <div className="flex items-center gap-2">
        <span className={checked ? (color === "amber" ? "text-amber-600" : "text-blue-600") : "text-gray-400"}>
          {icon}
        </span>
        <div>
          <p className="text-[12px] font-bold text-gray-800">{label}</p>
          <p className="text-[10px] text-gray-400">{hint}</p>
        </div>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-5 transition-colors rounded-full flex-shrink-0 ${checked ? c.bg : "bg-gray-200"}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`}
        />
      </button>
    </div>
  );
}
