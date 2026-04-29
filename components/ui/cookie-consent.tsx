"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { X, Cookie, ChevronRight, Shield } from "lucide-react";

type ConsentState = "accepted" | "rejected" | "pending";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [animOut, setAnimOut] = useState(false);

  // Prefs
  const [prefs, setPrefs] = useState({
    necessary: true,   // her zaman açık
    functional: false,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const stored = localStorage.getItem("bh_cookie_consent");
    if (!stored) {
      // Küçük gecikme ile göster — sayfa tam yüklendikten sonra
      const t = setTimeout(() => setVisible(true), 1200);
      return () => clearTimeout(t);
    }
  }, []);

  function dismiss(state: ConsentState) {
    setAnimOut(true);
    setTimeout(() => {
      setVisible(false);
      localStorage.setItem("bh_cookie_consent", state);
      localStorage.setItem("bh_cookie_prefs", JSON.stringify(prefs));
    }, 320);
  }

  function handleAccept() {
    setPrefs({ necessary: true, functional: true, analytics: true, marketing: true });
    dismiss("accepted");
  }

  function handleReject() {
    setPrefs({ necessary: true, functional: false, analytics: false, marketing: false });
    dismiss("rejected");
  }

  function handleSavePrefs() {
    dismiss("accepted");
  }

  if (!visible) return null;

  return (
    <>
      {/* ── Overlay (detay görünümünde) */}
      {showDetail && (
        <div
          className="fixed inset-0 bg-black/50 z-[9998] backdrop-blur-sm"
          onClick={() => setShowDetail(false)}
        />
      )}

      {/* ── Ana Banner (Alt Bant) */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-[9999] transition-all duration-300 ease-out
          ${animOut ? "translate-y-full opacity-0" : "translate-y-0 opacity-100"}
          ${showDetail ? "hidden" : "block"}
        `}
        role="dialog"
        aria-label="Çerez Onayı"
        id="cookie-consent-banner"
      >
        {/* Üst ince kırmızı çizgi */}
        <div className="h-[3px] bg-[#c0001e]" />

        <div className="bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.12)]">
          <div className="max-w-[1140px] mx-auto px-4 py-3 flex flex-col md:flex-row items-start md:items-center gap-3">

            {/* İkon */}
            <div className="hidden md:flex flex-shrink-0 w-9 h-9 rounded-full bg-[#c0001e]/10 items-center justify-center">
              <Cookie size={18} className="text-[#c0001e]" />
            </div>

            {/* Metin */}
            <p className="flex-1 text-[11px] text-gray-600 leading-relaxed">
              İnternet sitemizde çerezler yoluyla kişisel veri işlenmekte olup; gerekli olan çerezler, bilgi toplumu
              hizmetlerinin sunulması amacıyla kullanılmaktadır. Diğer birinci ve üçüncü taraf çerezler ise açık rıza
              vermeniz halinde, sizlere yönelik reklam/pazarlama faaliyetlerimizin yapılması ve sitemizin daha işlevsel
              kullanılması amacıyla sınırlı kullanılmaktadır. Çerezlere dair tercihlerinizi "Seçenekler" kısmından
              yönetebilir, çerezlerle ilgili daha detaylı bilgiye{" "}
              <Link href="/cerez-politikasi" className="text-[#c0001e] hover:underline font-medium">
                Çerez Aydınlatma Metni
              </Link>
              {" "}'nden ulaşabilirsiniz.
            </p>

            {/* Butonlar */}
            <div className="flex items-center gap-2 flex-shrink-0 w-full md:w-auto">
              <button
                onClick={() => setShowDetail(true)}
                id="cookie-options-btn"
                className="flex-1 md:flex-initial px-4 py-2 text-[12px] font-semibold text-gray-700 border border-gray-300 rounded hover:border-[#c0001e] hover:text-[#c0001e] transition-colors whitespace-nowrap"
              >
                Seçenekler
              </button>
              <button
                onClick={handleReject}
                id="cookie-reject-btn"
                className="flex-1 md:flex-initial px-4 py-2 text-[12px] font-semibold text-gray-700 border border-gray-300 rounded hover:border-gray-500 hover:bg-gray-50 transition-colors whitespace-nowrap"
              >
                Reddet
              </button>
              <button
                onClick={handleAccept}
                id="cookie-accept-btn"
                className="flex-1 md:flex-initial px-5 py-2 text-[12px] font-bold text-white bg-[#c0001e] rounded hover:bg-[#a00019] transition-colors whitespace-nowrap"
              >
                Kabul Et
              </button>
            </div>

            {/* Kapatma X butonu */}
            <button
              onClick={handleReject}
              className="absolute top-2 right-2 md:relative md:top-auto md:right-auto text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
              aria-label="Kapat"
              id="cookie-close-btn"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Detay / Seçenekler Paneli */}
      {showDetail && (
        <div
          className={`fixed bottom-0 left-0 right-0 z-[9999] transition-all duration-300
            ${animOut ? "translate-y-full opacity-0" : "translate-y-0 opacity-100"}
          `}
          id="cookie-detail-panel"
        >
          <div className="h-[3px] bg-[#c0001e]" />
          <div className="bg-white border-t border-gray-200 shadow-[0_-8px_30px_rgba(0,0,0,0.15)] max-h-[85vh] overflow-y-auto">
            <div className="max-w-[700px] mx-auto px-6 py-5">

              {/* Panel Başlığı */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Shield size={18} className="text-[#c0001e]" />
                  <h2 className="text-[15px] font-black text-gray-900">Gizlilik Tercihleri</h2>
                </div>
                <button onClick={() => setShowDetail(false)} className="text-gray-400 hover:text-gray-700 transition-colors">
                  <X size={18} />
                </button>
              </div>

              <p className="text-[12px] text-gray-500 mb-5 leading-relaxed">
                Sitemizi ziyaret ettiğinizde, aşağıda tanımlanan çerez türleri cihazınıza kaydedilebilir.
                Tercihlerinizi istediğiniz zaman değiştirebilirsiniz.
              </p>

              {/* Çerez Kategorileri */}
              {[
                {
                  key: "necessary" as const,
                  label: "Zorunlu Çerezler",
                  desc: "Sitemizin temel işlevleri için gereklidir. Bu çerezler devre dışı bırakılamaz.",
                  locked: true,
                },
                {
                  key: "functional" as const,
                  label: "İşlevsel Çerezler",
                  desc: "Kullanıcı adı, dil tercihi gibi kişiselleştirme ayarlarını hatırlamak için kullanılır.",
                  locked: false,
                },
                {
                  key: "analytics" as const,
                  label: "Analitik Çerezler",
                  desc: "Sitemizin nasıl kullanıldığını anlamak ve performansı iyileştirmek için anonim veriler toplar.",
                  locked: false,
                },
                {
                  key: "marketing" as const,
                  label: "Pazarlama Çerezleri",
                  desc: "İlgi alanlarınıza göre kişiselleştirilmiş reklamlar göstermek için kullanılır.",
                  locked: false,
                },
              ].map(({ key, label, desc, locked }) => (
                <div key={key} className="flex items-start justify-between py-3.5 border-b border-gray-100 gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[13px] font-bold text-gray-800">{label}</span>
                      {locked && (
                        <span className="text-[9px] font-black text-white bg-[#c0001e] px-1.5 py-0.5 rounded uppercase tracking-wider">
                          Her Zaman Açık
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 leading-relaxed">{desc}</p>
                  </div>

                  {/* Toggle */}
                  <div className="flex-shrink-0 pt-0.5">
                    <button
                      disabled={locked}
                      onClick={() => !locked && setPrefs(p => ({ ...p, [key]: !p[key] }))}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200
                        ${prefs[key] ? "bg-[#c0001e]" : "bg-gray-300"}
                        ${locked ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                      role="switch"
                      aria-checked={prefs[key]}
                      id={`cookie-toggle-${key}`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform duration-200
                          ${prefs[key] ? "translate-x-[18px]" : "translate-x-[3px]"}`}
                      />
                    </button>
                  </div>
                </div>
              ))}

              {/* Alt Butonlar */}
              <div className="flex items-center gap-2 mt-5 pt-2">
                <button
                  onClick={handleReject}
                  className="px-4 py-2 text-[12px] font-semibold text-gray-600 border border-gray-300 rounded hover:border-gray-400 transition-colors"
                >
                  Tümünü Reddet
                </button>
                <button
                  onClick={() => {
                    setPrefs({ necessary: true, functional: true, analytics: true, marketing: true });
                    setTimeout(() => handleAccept(), 50);
                  }}
                  className="px-4 py-2 text-[12px] font-semibold text-gray-700 border border-gray-300 rounded hover:border-[#c0001e] hover:text-[#c0001e] transition-colors"
                >
                  Tümünü Kabul Et
                </button>
                <button
                  onClick={handleSavePrefs}
                  className="ml-auto px-5 py-2 text-[12px] font-bold text-white bg-[#c0001e] rounded hover:bg-[#a00019] transition-colors"
                  id="cookie-save-prefs-btn"
                >
                  Tercihlerimi Kaydet <ChevronRight size={12} className="inline" />
                </button>
              </div>

              <p className="text-[10px] text-gray-400 mt-3 text-center">
                Daha fazla bilgi için{" "}
                <Link href="/cerez-politikasi" className="text-[#c0001e] hover:underline">
                  Çerez Politikamızı
                </Link>{" "}
                inceleyebilirsiniz.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
