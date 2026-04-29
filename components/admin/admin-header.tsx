/**
 * components/admin/admin-header.tsx
 * Üst bar: Breadcrumb + Kullanıcı bilgisi
 */
"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

const LABEL_MAP: Record<string, string> = {
  "bh-studio":        "Dashboard",
  "haberler":         "Haberler",
  "yeni":             "Yeni Haber Ekle",
  "son-dakika":       "Son Dakika Yönetimi",
  "kategoriler":      "Kategoriler",
  "anasayfa-duzen":   "Anasayfa Düzeni",
  "vefat-ilanlari":   "Vefat İlanları",
  "ayarlar":          "Site Ayarları",
  "duzenle":          "Düzenle",
};

export function AdminHeader({
  userName, userRole,
}: {
  userName: string;
  userRole: string;
}) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  /* Breadcrumb oluştur */
  const crumbs = segments.map((seg, i) => ({
    label: LABEL_MAP[seg] ?? seg,
    href:  "/" + segments.slice(0, i + 1).join("/"),
    isLast: i === segments.length - 1,
  }));

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0" id="admin-header">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-[12px]" aria-label="Breadcrumb">
        {crumbs.map((crumb, i) => (
          <span key={crumb.href} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={12} className="text-gray-300" />}
            {crumb.isLast ? (
              <span className="font-bold text-gray-900">{crumb.label}</span>
            ) : (
              <Link href={crumb.href} className="text-gray-500 hover:text-[#c0001e] transition-colors">
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
      </nav>

      {/* Sağ: Kullanıcı bilgisi */}
      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-[12px] font-bold text-gray-800 leading-none">{userName}</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-wide mt-0.5">{userRole}</p>
        </div>
        <div className="w-8 h-8 bg-[#c0001e] flex items-center justify-center text-white text-[12px] font-black">
          {userName.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
