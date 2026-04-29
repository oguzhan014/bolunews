/**
 * components/admin/settings-form.tsx
 * Site Ayarları Formu — Tab'lı, Light Mode
 */
"use client";

import { useState, useTransition, useRef } from "react";
import toast from "react-hot-toast";
import {
  Globe, Share2, MapPin, Eye, Save, Upload, X,
} from "lucide-react";

interface Settings {
  siteName:        string;
  siteTagline:     string | null;
  siteDescription: string | null;
  logoUrl:         string | null;
  faviconUrl:      string | null;
  contactEmail:    string | null;
  phoneNumber:     string | null;
  address:         string | null;
  facebookUrl:     string | null;
  twitterUrl:      string | null;
  instagramUrl:    string | null;
  youtubeUrl:      string | null;
  whatsappUrl:     string | null;
  metaKeywords:    string | null;
  footerText:      string | null;
  showTicker:      boolean;
  showEconomyBar:  boolean;
  showWeatherBar:  boolean;
  showObituary:    boolean;
  showPharmacy:    boolean;
  updatedAt:       string;
}

const TABS = [
  { id: "general",  label: "Genel Bilgiler", icon: <Globe size={13} /> },
  { id: "seo",      label: "SEO & Meta",     icon: <Globe size={13} /> },
  { id: "social",   label: "Sosyal Medya",   icon: <Share2 size={13} /> },
  { id: "contact",  label: "İletişim",       icon: <MapPin size={13} /> },
  { id: "widgets",  label: "Widget Kontrol", icon: <Eye size={13} /> },
] as const;

type TabId = typeof TABS[number]["id"];

const inputCls = "w-full px-3 py-2.5 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors";

function Field({ label, hint, children }: {
  label: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[12px] font-bold text-gray-700 mb-1.5">{label}</label>
      {children}
      {hint && <p className="text-[11px] text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}

function ToggleRow({ label, hint, checked, onChange }: {
  label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-[13px] font-semibold text-gray-800">{label}</p>
        {hint && <p className="text-[11px] text-gray-400 mt-0.5">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 transition-colors rounded-full flex-shrink-0 ${checked ? "bg-green-500" : "bg-gray-200"}`}
      >
        <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}

function ImageField({ label, value, onChange, hint }: {
  label: string; value: string; onChange: (v: string) => void; hint?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res  = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.url) { onChange(data.url); toast.success("Dosya yüklendi"); }
      else toast.error(data.error ?? "Yükleme hatası");
    } catch { toast.error("Yükleme başarısız"); }
    finally { setUploading(false); }
  };

  return (
    <div>
      <label className="block text-[12px] font-bold text-gray-700 mb-1.5">{label}</label>
      {hint && <p className="text-[11px] text-gray-400 mb-1.5">{hint}</p>}
      <div className="flex gap-2 items-center">
        <input
          type="url"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="https://... veya aşağıdan yükle"
          className={`${inputCls} flex-1`}
        />
        <button
          type="button"
          onClick={() => ref.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1.5 px-3 py-2.5 border border-gray-300 text-[12px] font-bold text-gray-600 hover:bg-gray-50 whitespace-nowrap disabled:opacity-60"
        >
          {uploading
            ? <div className="w-3.5 h-3.5 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
            : <Upload size={13} />}
          Yükle
        </button>
        {value && (
          <button type="button" onClick={() => onChange("")}
            className="p-2.5 border border-gray-300 text-gray-400 hover:text-red-500">
            <X size={13} />
          </button>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) upload(f); }} />
      {value && (
        <img src={value} alt="" className="mt-2 h-12 object-contain border border-gray-200 p-1 bg-white" />
      )}
    </div>
  );
}

export function SettingsForm({ settings: init }: { settings: Settings }) {
  const [isPending, startTransition] = useTransition();
  const [tab, setTab] = useState<TabId>("general");

  /* Form State */
  const [siteName,        setSiteName]       = useState(init.siteName);
  const [siteTagline,     setSiteTagline]    = useState(init.siteTagline ?? "");
  const [siteDescription, setSiteDesc]       = useState(init.siteDescription ?? "");
  const [logoUrl,         setLogoUrl]        = useState(init.logoUrl ?? "");
  const [faviconUrl,      setFaviconUrl]     = useState(init.faviconUrl ?? "");
  const [contactEmail,    setContactEmail]   = useState(init.contactEmail ?? "");
  const [phoneNumber,     setPhoneNumber]    = useState(init.phoneNumber ?? "");
  const [address,         setAddress]        = useState(init.address ?? "");
  const [facebookUrl,     setFacebookUrl]    = useState(init.facebookUrl ?? "");
  const [twitterUrl,      setTwitterUrl]     = useState(init.twitterUrl ?? "");
  const [instagramUrl,    setInstagramUrl]   = useState(init.instagramUrl ?? "");
  const [youtubeUrl,      setYoutubeUrl]     = useState(init.youtubeUrl ?? "");
  const [whatsappUrl,     setWhatsappUrl]    = useState(init.whatsappUrl ?? "");
  const [metaKeywords,    setMetaKeywords]   = useState(init.metaKeywords ?? "");
  const [footerText,      setFooterText]     = useState(init.footerText ?? "");
  const [showTicker,      setShowTicker]     = useState(init.showTicker);
  const [showEconomyBar,  setShowEconomy]    = useState(init.showEconomyBar);
  const [showWeatherBar,  setShowWeather]    = useState(init.showWeatherBar);
  const [showObituary,    setShowObituary]   = useState(init.showObituary);
  const [showPharmacy,    setShowPharmacy]   = useState(init.showPharmacy);

  const handleSave = () => {
    startTransition(async () => {
      try {
        const res = await fetch("/api/admin/settings", {
          method:  "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            siteName, siteTagline: siteTagline || null,
            siteDescription: siteDescription || null,
            logoUrl: logoUrl || null, faviconUrl: faviconUrl || null,
            contactEmail: contactEmail || null, phoneNumber: phoneNumber || null,
            address: address || null,
            facebookUrl: facebookUrl || null, twitterUrl: twitterUrl || null,
            instagramUrl: instagramUrl || null, youtubeUrl: youtubeUrl || null,
            whatsappUrl: whatsappUrl || null, metaKeywords: metaKeywords || null,
            footerText: footerText || null,
            showTicker, showEconomyBar, showWeatherBar, showObituary, showPharmacy,
          }),
        });
        const data = await res.json();
        if (!res.ok) { toast.error(data.error?.formErrors?.[0] ?? "Kayıt hatası"); return; }
        toast.success("Ayarlar kaydedildi!");
      } catch { toast.error("Sunucu hatası"); }
    });
  };

  return (
    <div className="space-y-4">
      {/* Tab Bar */}
      <div className="flex bg-white border border-gray-200 overflow-hidden">
        {TABS.map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-5 py-3 text-[12px] font-bold transition-colors border-r border-gray-200 last:border-r-0 ${
              tab === t.id
                ? "bg-[#c0001e] text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab İçerikleri */}
      <div className="bg-white border border-gray-200 p-6">

        {/* ── Genel Bilgiler ────────────────────────── */}
        {tab === "general" && (
          <div className="space-y-5 max-w-2xl">
            <Field label="Site Adı">
              <input type="text" value={siteName} onChange={e => setSiteName(e.target.value)}
                placeholder="Bolu Haber" className={inputCls} />
            </Field>
            <Field label="Site Sloganı (Tagline)">
              <input type="text" value={siteTagline} onChange={e => setSiteTagline(e.target.value)}
                placeholder="Bolu'nun Haber Merkezi" className={inputCls} />
            </Field>
            <Field label="Site Açıklaması">
              <textarea value={siteDescription} onChange={e => setSiteDesc(e.target.value)}
                rows={3} placeholder="Sitenin genel açıklaması..." className={`${inputCls} resize-none`} />
            </Field>
            <ImageField
              label="Logo"
              value={logoUrl}
              onChange={setLogoUrl}
              hint="Önerilen boyut: genişlik 280px, şeffaf PNG"
            />
            <ImageField
              label="Favicon"
              value={faviconUrl}
              onChange={setFaviconUrl}
              hint="32×32 veya 64×64 ICO/PNG"
            />
          </div>
        )}

        {/* ── SEO & Meta ────────────────────────────── */}
        {tab === "seo" && (
          <div className="space-y-5 max-w-2xl">
            <div className="bg-blue-50 border border-blue-100 px-4 py-3 text-[12px] text-blue-800">
              Bu alanlar tüm sayfalar için varsayılan SEO değerleri olarak kullanılır. Her sayfa kendi meta verilerini ezebilir.
            </div>
            <Field label="Meta Anahtar Kelimeler" hint="Virgülle ayırın: Bolu, haber, gündem">
              <input type="text" value={metaKeywords} onChange={e => setMetaKeywords(e.target.value)}
                placeholder="Bolu, haber, gündem, spor..." className={inputCls} />
            </Field>
            <Field label="Genel Site Açıklaması (Meta Description)" hint="~155 karakter önerilir">
              <textarea value={siteDescription} onChange={e => setSiteDesc(e.target.value)}
                rows={4} placeholder="Bolu'nun en güncel haber kaynağı..."
                className={`${inputCls} resize-none`} maxLength={200} />
              <p className="text-[11px] text-gray-400 mt-1">{siteDescription.length}/200</p>
            </Field>
          </div>
        )}

        {/* ── Sosyal Medya ──────────────────────────── */}
        {tab === "social" && (
          <div className="space-y-4 max-w-2xl">
            {[
              { label: "Facebook URL",   value: facebookUrl,  set: setFacebookUrl,  ph: "https://facebook.com/..." },
              { label: "Instagram URL",  value: instagramUrl, set: setInstagramUrl, ph: "https://instagram.com/..." },
              { label: "Twitter / X URL",value: twitterUrl,   set: setTwitterUrl,   ph: "https://twitter.com/..." },
              { label: "YouTube URL",    value: youtubeUrl,   set: setYoutubeUrl,   ph: "https://youtube.com/..." },
              { label: "WhatsApp Hattı", value: whatsappUrl,  set: setWhatsappUrl,  ph: "https://wa.me/905..." },
            ].map(({ label, value, set, ph }) => (
              <Field key={label} label={label}>
                <input type="url" value={value} onChange={e => set(e.target.value)}
                  placeholder={ph} className={inputCls} />
              </Field>
            ))}
          </div>
        )}

        {/* ── İletişim & Footer ─────────────────────── */}
        {tab === "contact" && (
          <div className="space-y-5 max-w-2xl">
            <Field label="İletişim E-posta">
              <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)}
                placeholder="redaksiyon@boluhaber.com.tr" className={inputCls} />
            </Field>
            <Field label="Telefon">
              <input type="tel" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)}
                placeholder="+90 374 000 00 00" className={inputCls} />
            </Field>
            <Field label="Adres">
              <textarea value={address} onChange={e => setAddress(e.target.value)}
                rows={3} placeholder="Bolu Merkez, ..."
                className={`${inputCls} resize-none`} />
            </Field>
            <Field label="Footer Metni" hint="Telif hakkı veya kısa açıklama">
              <textarea value={footerText} onChange={e => setFooterText(e.target.value)}
                rows={4} placeholder="© 2025 Bolu Haber. Tüm hakları saklıdır."
                className={`${inputCls} resize-none`} />
            </Field>
          </div>
        )}

        {/* ── Widget Kontrol ────────────────────────── */}
        {tab === "widgets" && (
          <div className="max-w-xl">
            <p className="text-[12px] text-gray-500 mb-4">
              Anasayfada ve kenar çubuğunda görünen bileşenleri açın/kapatın.
            </p>
            <div className="border border-gray-200">
              <ToggleRow label="Son Dakika Bandı (Ticker)" hint="Sayfa başındaki kırmızı haber akışı"
                checked={showTicker} onChange={setShowTicker} />
              <ToggleRow label="Ekonomi Çubuğu" hint="Döviz ve altın göstergesi"
                checked={showEconomyBar} onChange={setShowEconomy} />
              <ToggleRow label="Hava Durumu" hint="Bolu hava durumu widget'ı"
                checked={showWeatherBar} onChange={setShowWeather} />
              <ToggleRow label="Vefat İlanları" hint="Anasayfa kenar sütunu vefat ilanları kutusu"
                checked={showObituary} onChange={setShowObituary} />
              <ToggleRow label="Nöbetçi Eczane" hint="Eczane bilgi widget'ı"
                checked={showPharmacy} onChange={setShowPharmacy} />
            </div>
          </div>
        )}
      </div>

      {/* Kaydet Butonu — Her tab'da sabit */}
      <div className="flex items-center justify-end gap-3 bg-white border border-gray-200 px-6 py-4">
        <p className="text-[11px] text-gray-400 mr-auto">
          Değişiklikler anında tüm siteye yansır.
        </p>
        <button
          type="button"
          onClick={handleSave}
          disabled={isPending}
          className="flex items-center gap-2 px-6 py-2.5 bg-[#c0001e] text-white text-[12px] font-black uppercase tracking-wide hover:bg-[#a00019] transition-colors disabled:opacity-60"
        >
          {isPending
            ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <Save size={14} />}
          {isPending ? "Kaydediliyor..." : "Ayarları Kaydet"}
        </button>
      </div>
    </div>
  );
}
