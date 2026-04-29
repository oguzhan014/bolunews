/**
 * components/admin/obituary-form.tsx
 * Vefat İlanı Oluşturma / Düzenleme Formu — Paylaşımlı
 */
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Save, ArrowLeft, Upload, X } from "lucide-react";
import { useRef } from "react";

const DISTRICTS = [
  { value: "MERKEZ",    label: "Merkez" },
  { value: "GEREDE",    label: "Gerede" },
  { value: "MENGEN",    label: "Mengen" },
  { value: "MUDURNU",   label: "Mudurnu" },
  { value: "GOYNUK",    label: "Göynük" },
  { value: "YENICAGA",  label: "Yeniçağa" },
  { value: "DORTDIVAN", label: "Dörtdivan" },
  { value: "SEBEN",     label: "Seben" },
  { value: "KIBRISCIK", label: "Kıbrıscık" },
];

interface ObituaryFormProps {
  initialData?: {
    id?:             number;
    name?:           string;
    deathDate?:      string;
    funeralLocation?: string | null;
    funeralTime?:    string | null;
    description?:    string | null;
    imageUrl?:       string | null;
    district?:       string;
    isActive?:       boolean;
  };
}

const inputCls = "w-full px-3 py-2.5 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors";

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

export function ObituaryForm({ initialData = {} }: ObituaryFormProps) {
  const router = useRouter();
  const isEdit = !!initialData.id;
  const [isPending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name,            setName]           = useState(initialData.name ?? "");
  const [deathDate,       setDeathDate]      = useState(
    initialData.deathDate ? initialData.deathDate.slice(0, 10) : ""
  );
  const [funeralLocation, setFuneralLoc]    = useState(initialData.funeralLocation ?? "");
  const [funeralTime,     setFuneralTime]   = useState(initialData.funeralTime ?? "");
  const [description,     setDescription]   = useState(initialData.description ?? "");
  const [imageUrl,        setImageUrl]      = useState(initialData.imageUrl ?? "");
  const [district,        setDistrict]      = useState(initialData.district ?? "MERKEZ");
  const [isActive,        setIsActive]      = useState(initialData.isActive ?? true);
  const [isUploading,     setIsUploading]   = useState(false);

  const handleImageUpload = async (file: File) => {
    setIsUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.url) { setImageUrl(data.url); toast.success("Fotoğraf yüklendi"); }
      else toast.error(data.error ?? "Yükleme hatası");
    } catch { toast.error("Fotoğraf yüklenemedi"); }
    finally { setIsUploading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim())     { toast.error("Ad Soyad zorunludur"); return; }
    if (!deathDate)       { toast.error("Vefat tarihi zorunludur"); return; }

    const payload = {
      name, deathDate,
      funeralLocation: funeralLocation || null,
      funeralTime:     funeralTime     || null,
      description:     description     || null,
      imageUrl:        imageUrl        || null,
      district, isActive,
    };

    startTransition(async () => {
      try {
        const url    = isEdit ? `/api/admin/obituaries/${initialData.id}` : "/api/admin/obituaries";
        const method = isEdit ? "PUT" : "POST";
        const res    = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) { toast.error(data.error?.formErrors?.[0] ?? "Kayıt hatası"); return; }

        toast.success(isEdit ? "İlan güncellendi!" : "İlan oluşturuldu!");
        router.push("/bh-studio/vefat-ilanlari");
        router.refresh();
      } catch { toast.error("Sunucu hatası"); }
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex gap-6 items-start">

        {/* ═══════════ ANA ALAN ═══════════ */}
        <div className="flex-1 space-y-4">

          {/* Ad Soyad */}
          <Field label="Ad Soyad" required>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="Ömer Faruk Yılmaz" className={inputCls} maxLength={100} />
          </Field>

          {/* Vefat Tarihi */}
          <Field label="Vefat Tarihi" required>
            <input type="date" value={deathDate} onChange={e => setDeathDate(e.target.value)}
              className={inputCls} />
          </Field>

          {/* Cenaze Yeri */}
          <Field label="Cenaze / Namaz Yeri" hint="Örn: Merkez Camii, Gerede Ulu Camii">
            <input type="text" value={funeralLocation} onChange={e => setFuneralLoc(e.target.value)}
              placeholder="Merkez Camii" className={inputCls} />
          </Field>

          {/* Cenaze Saati */}
          <Field label="Namaz / Defin Saati" hint="Örn: 13:00, Öğle Namazı Sonrası">
            <input type="text" value={funeralTime} onChange={e => setFuneralTime(e.target.value)}
              placeholder="Öğle Namazı Sonrası" className={inputCls} />
          </Field>

          {/* Açıklama */}
          <Field label="Ek Açıklama" hint="Defin yeri, mesaj veya diğer bilgiler">
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              placeholder="Merhuma Allah'tan rahmet, ailesine sabır diliyoruz..."
              className={`${inputCls} resize-none`}
            />
          </Field>
        </div>

        {/* ═══════════ SIDEBAR ═══════════ */}
        <div className="w-64 flex-shrink-0 space-y-4">

          {/* Yayınlama */}
          <div className="bg-white border border-gray-200 p-4 space-y-4">
            <h3 className="text-[12px] font-black text-gray-900 uppercase tracking-wide border-b border-gray-100 pb-2">
              Yayınlama
            </h3>

            {/* İlçe */}
            <Field label="İlçe" required>
              <select value={district} onChange={e => setDistrict(e.target.value)}
                className={`${inputCls} cursor-pointer`}>
                {DISTRICTS.map(d => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </Field>

            {/* Aktif/Pasif */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[12px] font-bold text-gray-800">Yayın Durumu</p>
                <p className="text-[10px] text-gray-400">{isActive ? "Sitede görünür" : "Gizli"}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isActive}
                onClick={() => setIsActive(!isActive)}
                className={`relative w-10 h-5 transition-colors rounded-full ${isActive ? "bg-green-500" : "bg-gray-200"}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${isActive ? "translate-x-5" : ""}`} />
              </button>
            </div>

            {/* Butonlar */}
            <div className="pt-2 border-t border-gray-100 space-y-2">
              <button
                type="submit"
                disabled={isPending}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-gray-700 text-white text-[12px] font-black uppercase tracking-wide hover:bg-gray-600 transition-colors disabled:opacity-60"
              >
                {isPending
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <Save size={14} />}
                {isPending ? "Kaydediliyor..." : isEdit ? "Güncelle" : "İlanı Yayınla"}
              </button>
            </div>
          </div>

          {/* Fotoğraf */}
          <div className="bg-white border border-gray-200 p-4 space-y-3">
            <h3 className="text-[12px] font-black text-gray-900 uppercase tracking-wide border-b border-gray-100 pb-2">
              Fotoğraf (Opsiyonel)
            </h3>

            {imageUrl && (
              <div className="relative">
                <img src={imageUrl} alt="Önizleme"
                  className="w-full object-cover" style={{ aspectRatio: "1/1" }} />
                <button type="button" onClick={() => setImageUrl("")}
                  className="absolute top-1 right-1 p-1 bg-red-600 text-white hover:bg-red-700">
                  <X size={12} />
                </button>
              </div>
            )}

            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-300 p-4 text-center cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-colors"
            >
              <input ref={fileRef} type="file" accept="image/*" className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); }} />
              {isUploading
                ? <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin mx-auto" />
                : <>
                    <Upload size={18} className="mx-auto text-gray-400 mb-1" />
                    <p className="text-[10px] text-gray-400">Tıklayın veya sürükleyin</p>
                  </>}
            </div>

            <input type="url" value={imageUrl} onChange={e => setImageUrl(e.target.value)}
              placeholder="veya https:// URL girin"
              className="w-full px-2.5 py-2 border border-gray-300 text-[11.5px] bg-white focus:outline-none" />
          </div>

          <Link href="/bh-studio/vefat-ilanlari"
            className="flex items-center gap-2 text-[12px] text-gray-500 hover:text-gray-700">
            <ArrowLeft size={13} /> İlanlara Dön
          </Link>
        </div>
      </div>
    </form>
  );
}
