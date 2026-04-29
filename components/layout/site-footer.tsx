import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";

export function SiteFooter() {
  const year = new Date().getFullYear();

  const categories = [
    { label: "Gündem", slug: "gundem" },
    { label: "Bolu", slug: "bolu" },
    { label: "Ekonomi", slug: "ekonomi" },
    { label: "Spor", slug: "spor" },
    { label: "Sağlık", slug: "saglik" },
    { label: "Kültür-Sanat", slug: "kultur-sanat" },
    { label: "Teknoloji", slug: "teknoloji" },
    { label: "Vefat İlanları", slug: "vefat-ilanlari" },
  ];

  const institutional = [
    { label: "Hakkımızda", href: "/kurumsal/hakkimizda" },
    { label: "Künye", href: "/kurumsal/kunye" },
    { label: "Yayın İlkeleri", href: "/kurumsal/yayin-ilkeleri" },
    { label: "Kullanım Koşulları", href: "/kurumsal/kullanim-kosullari" },
    { label: "İletişim", href: "/kurumsal/iletisim" },
    { label: "Gizlilik Politikası", href: "/kurumsal/gizlilik" },
    { label: "KVKK Aydınlatma Metni", href: "/kurumsal/kvkk" },
  ];

  return (
    <footer className="bg-gray-900 text-gray-300 mt-8">
      {/* ── Üst Bölüm ─────────────────────────────────────── */}
      <div className="site-container py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & İletişim */}
          <div className="md:col-span-1">
            <Link href="/" className="inline-block mb-4">
              <div className="flex items-baseline gap-0.5">
                <span className="text-2xl font-black text-[#c0001e] font-heading">BOLU</span>
                <span className="text-2xl font-black text-white font-heading">HABER</span>
              </div>
              <div className="text-[9px] text-gray-500 tracking-[0.25em] uppercase mt-0.5">
                Bolu&apos;nun Haber Merkezi
              </div>
            </Link>
            <p className="text-[12px] text-gray-400 leading-relaxed mb-4">
              Bolu ve ilçelerinden son dakika haberleri, gündem, ekonomi ve yerel gelişmeleri tarafsız biçimde sunan bağımsız haber platformu.
            </p>
            <div className="space-y-1.5 text-[12px] text-gray-400">
              <div className="flex items-center gap-2">
                <MapPin size={13} className="text-red-600 flex-shrink-0" />
                <span>Bolu Merkez, Bolu, Türkiye</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={13} className="text-red-600 flex-shrink-0" />
                <span>+90 374 000 00 00</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={13} className="text-red-600 flex-shrink-0" />
                <span>iletisim@boluhaber.com.tr</span>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-5">
              {[
                { href: "#", label: "Facebook", color: "hover:text-blue-500", svg: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg> },
                { href: "#", label: "Twitter", color: "hover:text-sky-400", svg: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> },
                { href: "#", label: "Instagram", color: "hover:text-pink-500", svg: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg> },
                { href: "#", label: "YouTube", color: "hover:text-red-500", svg: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg> },
              ].map(({ href, label, color, svg }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                  className={`text-gray-500 ${color} transition-colors`} aria-label={label}>
                  {svg}
                </a>
              ))}
            </div>
          </div>

          {/* Kategoriler */}
          <div>
            <h3 className="text-white text-[11px] font-black uppercase tracking-widest border-b border-gray-700 pb-2 mb-4">
              Kategoriler
            </h3>
            <ul className="space-y-1.5">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/${cat.slug}`}
                    className="text-[12px] text-gray-400 hover:text-red-400 transition-colors flex items-center gap-1.5">
                    <span className="text-red-700">›</span>{cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kurumsal */}
          <div>
            <h3 className="text-white text-[11px] font-black uppercase tracking-widest border-b border-gray-700 pb-2 mb-4">
              Kurumsal
            </h3>
            <ul className="space-y-1.5">
              {institutional.map((item) => (
                <li key={item.label}>
                  <Link href={item.href}
                    className="text-[12px] text-gray-400 hover:text-red-400 transition-colors flex items-center gap-1.5">
                    <span className="text-red-700">›</span>{item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Bölgesel Linkler */}
          <div>
            <h3 className="text-white text-[11px] font-black uppercase tracking-widest border-b border-gray-700 pb-2 mb-4">
              Bolu İlçeleri
            </h3>
            <ul className="space-y-1.5">
              {[
                { label: "Merkez", slug: "merkez" },
                { label: "Gerede", slug: "gerede" },
                { label: "Mengen", slug: "mengen" },
                { label: "Mudurnu", slug: "mudurnu" },
                { label: "Göynük", slug: "goynuk" },
                { label: "Yeniçağa", slug: "yenicaga" },
                { label: "Dörtdivan", slug: "dortdivan" },
                { label: "Seben", slug: "seben" },
                { label: "Kıbrıscık", slug: "kibriscik" }
              ].map((ilce) => (
                <li key={ilce.slug}>
                  <Link href={`/${ilce.slug}`}
                    className="text-[12px] text-gray-400 hover:text-red-400 transition-colors flex items-center gap-1.5">
                    <span className="text-red-700">›</span>{ilce.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Alt Şerit ─────────────────────────────────────── */}
      <div className="border-t border-gray-800">
        <div className="site-container py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[11px] text-gray-500">
            © {year} Bolu Haber — Tüm hakları saklıdır.
          </p>
          <p className="text-[11px] text-gray-600">
            Bu sitede yer alan içerikler izinsiz kullanılamaz.
          </p>
        </div>
      </div>
    </footer>
  );
}
