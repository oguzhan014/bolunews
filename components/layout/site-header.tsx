/**
 * components/layout/site-header.tsx
 *
 * Smart Sticky Header:
 *  - Non-sticky: UtilityBar (tarih, döviz, sosyal) + Logo/Reklam
 *  - Sticky: Nav (DB kategorileri) + Son Dakika Ticker (DB haberleri)
 *
 * Nav ve Ticker props olarak Server Component'tan alınır.
 * Bu bileşen "use client" ama veriyi prop olarak tüketir — DB çağrısı yok.
 */
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Search, X, Menu } from "lucide-react";

/* ── Döviz verileri (statik, ilerleyen adımda API'ye bağlanır) ── */
const CURRENCIES = [
  { code: "USD",  label: "Dolar",  buy: "32,45", sell: "32,51", trend: "up"   },
  { code: "EUR",  label: "Euro",   buy: "35,12", sell: "35,19", trend: "down" },
  { code: "GBP",  label: "Sterlin",buy: "41,08", sell: "41,18", trend: "up"   },
  { code: "XAU",  label: "Altın",  buy: "2.984", sell: "2.991", trend: "up"   },
];

/* ── Prop tipleri ────────────────────────────────────────── */
interface NavCategory {
  id: number;
  name: string;
  slug: string;
  color: string | null;
}

interface BreakingItem {
  id: number;
  title: string;
  slug: string;
}

interface SiteHeaderProps {
  navCategories?: NavCategory[];
  breakingNews?:  BreakingItem[];
  siteName?:      string;
  siteTagline?:   string;
}

/* ══════════════════════════════════════════════════════════
   SMART STICKY HEADER
   ══════════════════════════════════════════════════════════ */
export function SiteHeader({
  navCategories = [],
  breakingNews  = [],
  siteName      = "BOLU HABER",
  siteTagline   = "Bolu'nun Haber Merkezi",
}: SiteHeaderProps) {
  const [scrolled,     setScrolled]     = useState(false);
  const [logoVisible,  setLogoVisible]  = useState(false);
  const [searchOpen,   setSearchOpen]   = useState(false);
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [query,        setQuery]        = useState("");
  const searchRef    = useRef<HTMLInputElement>(null);
  const nonStickyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const threshold = nonStickyRef.current?.offsetHeight ?? 120;
      setScrolled(window.scrollY > threshold);
      setLogoVisible(window.scrollY > threshold + 20);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  /* Ticker metni — DB haberlerinden, fallback statik */
  const tickerItems = breakingNews.length > 0
    ? breakingNews.map(n => `● ${n.title}`)
    : [
        "● Bolu'da şiddetli yağış bekleniyor — vatandaşlar uyarıldı",
        "● Bolu Belediyesi yeni park projesi için düğmeye bastı",
        "● Mengen Aşçılık Festivali tarihleri resmen açıklandı",
      ];
  const tickerText = tickerItems.join("   ");

  /* Dinamik nav + sabit özel linkler */
  const staticEnd = [{ label: "Vefat İlanları", slug: "vefat-ilanlari", special: true }];
  const navItems  = navCategories.length > 0
    ? [
        { label: "Ana Sayfa", slug: "", special: false },
        ...navCategories.map(c => ({ label: c.name, slug: c.slug, special: false })),
        ...staticEnd,
      ]
    : [
        { label: "Ana Sayfa",     slug: "",              special: false },
        { label: "Gündem",        slug: "gundem",        special: false },
        { label: "Bolu",          slug: "bolu",          special: false },
        { label: "Ekonomi",       slug: "ekonomi",       special: false },
        { label: "Spor",          slug: "spor",          special: false },
        { label: "Kültür-Sanat",  slug: "kultur-sanat",  special: false },
        { label: "Eğitim",        slug: "egitim",        special: false },
        { label: "Teknoloji",     slug: "teknoloji",     special: false },
        ...staticEnd,
      ];

  return (
    <>
      {/* ════════════════════════════════════════════════════
          NON-STICKY: Utility Bar + Logo/Reklam
          ════════════════════════════════════════════════════ */}
      <div ref={nonStickyRef} className="bg-white">

        {/* ── Üst Utility Bar ─────────────────────────────── */}
        <div className="border-b border-gray-100 bg-gray-50">
          <div className="site-container flex items-center justify-between gap-4 py-0">

            {/* Sol: Tarih */}
            <span className="text-[11px] text-gray-500 font-medium flex-shrink-0 py-1.5">
              {new Date().toLocaleDateString("tr-TR", {
                weekday: "long", year: "numeric", month: "long", day: "numeric",
              })}
            </span>

            {/* Orta: Döviz Bandı */}
            <div className="hidden lg:flex items-center gap-0 overflow-hidden border-l border-r border-gray-200">
              {CURRENCIES.map((cur) => (
                <div
                  key={cur.code}
                  className="flex items-center gap-2 px-3 py-1.5 border-r border-gray-200 last:border-r-0 hover:bg-gray-100 transition-colors cursor-default"
                >
                  <span className="text-[10px] font-black text-gray-500 uppercase">{cur.code}</span>
                  <span className="text-[11px] font-bold text-gray-800">{cur.buy}</span>
                  <span
                    className={`text-[10px] font-black ${
                      cur.trend === "up" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {cur.trend === "up" ? "▲" : "▼"}
                  </span>
                </div>
              ))}
            </div>

            {/* Sağ: Kurumsal linkler + Sosyal */}
            <div className="flex items-center gap-3 text-[11px] text-gray-500 flex-shrink-0 py-1.5">
              {["Hakkımızda", "İletişim", "Künye"].map((label, i) => (
                <span key={label} className="flex items-center gap-3">
                  {i > 0 && <span className="text-gray-300">|</span>}
                  <Link
                    href={`/${label.toLowerCase().replace("ı","i").replace("ü","u").replace("ğ","g")}`}
                    className="hover:text-red-600 transition-colors"
                  >
                    {label}
                  </Link>
                </span>
              ))}
              <span className="text-gray-300">|</span>
              {/* Sosyal Medya İkonları */}
              <div className="flex items-center gap-2">
                <a href="https://facebook.com" target="_blank" rel="noopener" className="text-gray-400 hover:text-blue-600 transition-colors" aria-label="Facebook">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener" className="text-gray-400 hover:text-gray-900 transition-colors" aria-label="X (Twitter)">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
                <a href="https://instagram.com" target="_blank" rel="noopener" className="text-gray-400 hover:text-pink-600 transition-colors" aria-label="Instagram">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ── Logo + Reklam + Arama ───────────────────────── */}
        <div className="site-container py-3.5 flex items-center justify-between gap-6">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0 group" id="site-logo">
            <div className="flex items-baseline gap-0.5">
              <span className="text-[34px] font-black leading-none tracking-tight text-[#c0001e] font-heading">
                {siteName.split(" ")[0]}
              </span>
              <span className="text-[34px] font-black leading-none tracking-tight text-gray-900 font-heading">
                {siteName.split(" ").slice(1).join(" ")}
              </span>
              <span className="ml-1 text-[10px] font-bold text-gray-400 self-start mt-1.5 uppercase tracking-wider">.com.tr</span>
            </div>
            <div className="text-[9px] text-gray-400 tracking-[0.28em] uppercase mt-0.5 font-medium">
              {siteTagline}
            </div>
          </Link>

          {/* Reklam */}
          <div className="hidden lg:flex flex-1 items-center justify-center">
            <div className="h-[72px] w-full max-w-[520px] bg-gray-100 border border-dashed border-gray-300 flex items-center justify-center" id="header-ad">
              <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Reklam — 728×90</span>
            </div>
          </div>

          {/* Arama */}
          <div className="flex-shrink-0 flex items-center gap-2">
            {searchOpen ? (
              <form action="/arama" method="get" className="flex items-center gap-2">
                <input
                  ref={searchRef}
                  type="text" name="q" value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Haber ara..."
                  className="border border-gray-300 px-4 py-1.5 text-[13px] w-44 focus:outline-none focus:border-red-500 transition-colors"
                />
                <button type="button" onClick={() => setSearchOpen(false)} className="text-gray-400 hover:text-gray-700" aria-label="Kapat">
                  <X size={16} />
                </button>
              </form>
            ) : (
              <button onClick={() => setSearchOpen(true)} className="text-gray-500 hover:text-red-600 transition-colors" aria-label="Arama" id="search-btn">
                <Search size={20} />
              </button>
            )}
            <button
              className="lg:hidden text-gray-500 hover:text-red-600 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menü"
              id="mobile-menu-btn"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════
          STICKY: Nav + Son Dakika Ticker
          ════════════════════════════════════════════════════ */}
      <div
        className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${scrolled ? "shadow-md" : "shadow-none"}`}
        id="sticky-nav-wrapper"
      >
        {/* ── Navigasyon ─────────────────────────────────── */}
        <nav className="border-b border-gray-200" id="main-nav">
          <div className="site-container">

            {/* Desktop */}
            <div className="hidden lg:flex items-center">

              {/* Mini Logo — scroll sonrası fade-in */}
              <div
                className={`flex-shrink-0 overflow-hidden transition-all duration-300 ease-out ${
                  logoVisible ? "w-28 opacity-100 mr-3" : "w-0 opacity-0 mr-0"
                }`}
                aria-hidden="true"
              >
                <Link href="/" className="flex items-baseline whitespace-nowrap">
                  <span className="text-[15px] font-black leading-none text-[#c0001e] font-heading">BOLU</span>
                  <span className="text-[15px] font-black leading-none text-gray-900 font-heading">HABER</span>
                </Link>
              </div>

              {/* Nav Linkleri — DB'den */}
              <ul className="flex items-center flex-1 overflow-x-auto">
                {navItems.map(item => (
                  <li key={item.slug} className="relative group flex-shrink-0">
                    <Link
                      href={`/${item.slug}`}
                      id={`nav-${item.slug || "anasayfa"}`}
                      className={`flex items-center px-3 py-3 text-[12.5px] font-semibold tracking-wide transition-colors duration-150
                        border-b-2 border-transparent group-hover:border-red-600
                        ${item.special
                          ? "text-red-600 group-hover:text-red-700"
                          : "text-gray-800 group-hover:text-red-600"
                        }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Giriş Yap */}
              <Link
                href="/giris"
                id="nav-giris"
                className="ml-2 px-4 py-1.5 text-[11.5px] font-bold text-white bg-[#c0001e] hover:bg-[#a00019] transition-colors whitespace-nowrap flex-shrink-0"
              >
                Giriş Yap
              </Link>
            </div>

            {/* Mobile */}
            {mobileOpen && (
              <ul className="lg:hidden flex flex-col py-1 border-t border-gray-100">
                {navItems.map(item => (
                  <li key={item.slug}>
                    <Link
                      href={`/${item.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className={`block px-4 py-2.5 text-[13px] font-semibold border-l-2 border-transparent hover:border-red-600 hover:text-red-600 transition-all
                        ${item.special ? "text-red-600" : "text-gray-800"}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li className="px-4 py-2">
                  <Link href="/giris" className="block text-center py-2 text-[12px] font-bold text-white bg-[#c0001e] hover:bg-[#a00019] transition-colors">
                    Giriş Yap
                  </Link>
                </li>
              </ul>
            )}
          </div>
        </nav>

        {/* ── Son Dakika Ticker — DB'den ─────────────────── */}
        <BreakingTickerClient text={tickerText} />
      </div>
    </>
  );
}

/* ─── Son Dakika Ticker (client-only, hydration-safe) ─── */
function BreakingTickerClient({ text }: { text: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <div className="bg-[#c0001e] overflow-hidden" id="breaking-ticker">
      <div className="site-container flex items-stretch">
        <div className="flex-shrink-0 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest flex items-center px-3 py-1 gap-1.5 z-10">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse inline-block" />
          SON DAKİKA
        </div>
        <div className="flex-1 overflow-hidden relative">
          <div className="ticker-track inline-block py-1 text-[11.5px] font-semibold text-white">
            <span>{text}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{text}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
