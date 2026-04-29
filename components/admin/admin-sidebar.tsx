/**
 * components/admin/admin-sidebar.tsx
 * Light-mode, Sharp tasarım — sol navigasyon
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard, Newspaper, FolderOpen, Heart,
  Settings, LayoutGrid, LogOut, ChevronDown, ChevronRight,
  ExternalLink, Menu, X, Megaphone, MessageSquare, Users, Image, Tag
} from "lucide-react";

interface NavItem {
  label:    string;
  href?:    string;
  icon:     React.ReactNode;
  children?: { label: string; href: string }[];
  badgeKey?: string;
  roles?:    string[]; // Kimler görebilir (yoksa herkes görür)
}

const NAV: NavItem[] = [
  {
    label: "Dashboard",
    href:  "/bh-studio",
    icon:  <LayoutDashboard size={16} />,
  },
  {
    label: "Haberler",
    icon:  <Newspaper size={16} />,
    children: [
      { label: "Tüm Haberler",    href: "/bh-studio/haberler" },
      { label: "Yeni Haber Ekle", href: "/bh-studio/haberler/yeni" },
      { label: "Çöp Kutusu",      href: "/bh-studio/cop-kutusu" },
    ],
  },
  {
    label: "Yorumlar",
    href:  "/bh-studio/yorumlar",
    icon:  <MessageSquare size={16} />,
    badgeKey: "yorumlar",
    roles: ["ADMIN", "EDITOR"],
  },
  {
    label: "Kategoriler",
    href:  "/bh-studio/kategoriler",
    icon:  <FolderOpen size={16} />,
    roles: ["ADMIN", "EDITOR"],
  },
  {
    label: "Etiketler",
    href:  "/bh-studio/etiketler",
    icon:  <Tag size={16} />,
    roles: ["ADMIN", "EDITOR"],
  },
  {
    label: "Vefat İlanları",
    href:  "/bh-studio/vefat-ilanlari",
    icon:  <Heart size={16} />,
    roles: ["ADMIN", "EDITOR"],
  },
  {
    label: "Medya Kütüphanesi",
    href:  "/bh-studio/medya",
    icon:  <Image size={16} />,
    roles: ["ADMIN", "EDITOR"],
  },
  {
    label: "Anasayfa Düzeni",
    href:  "/bh-studio/anasayfa",
    icon:  <LayoutGrid size={16} />,
    roles: ["ADMIN", "EDITOR"],
  },
  {
    label: "Reklam Yönetimi",
    href:  "/bh-studio/reklamlar",
    icon:  <Megaphone size={16} />,
    roles: ["ADMIN"],
  },
  {
    label: "Kullanıcılar",
    href:  "/bh-studio/kullanicilar",
    icon:  <Users size={16} />,
    roles: ["ADMIN"],
  },
  {
    label: "Site Ayarları",
    href:  "/bh-studio/ayarlar",
    icon:  <Settings size={16} />,
    roles: ["ADMIN"],
  },
];

export function AdminSidebar({
  userRole, userName, pendingComments = 0,
}: {
  userRole: string;
  userName: string;
  pendingComments?: number;
}) {
  const pathname    = usePathname();
  const [open, setOpen]     = useState(false);            // mobil menü
  const [expanded, setExpanded] = useState<string[]>(["Haberler"]); // açık gruplar

  const toggle = (label: string) =>
    setExpanded(prev =>
      prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]
    );

  const isActive = (href: string) =>
    href === "/bh-studio"
      ? pathname === "/bh-studio"
      : pathname.startsWith(href);

  return (
    <>
      {/* ── Mobile Trigger ────────────────────────────── */}
      <button
        className="lg:hidden fixed top-3 left-3 z-50 p-2 bg-white border border-gray-200 shadow-sm"
        onClick={() => setOpen(!open)}
        aria-label="Menü"
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* ── Overlay (mobile) ──────────────────────────── */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 bg-black/30 z-40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* ── Sidebar ───────────────────────────────────── */}
      <aside
        className="flex flex-col h-full w-full"
        id="admin-sidebar"
      >
        {/* Logo */}
        <div className="px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <Link href="/bh-studio" className="flex items-baseline gap-0.5">
            <span className="text-[18px] font-black text-[#c0001e]">BH</span>
            <span className="text-[18px] font-black text-gray-900">Studio</span>
          </Link>
          <p className="text-[9px] text-gray-400 uppercase tracking-widest mt-0.5">
            Yönetim Paneli
          </p>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {NAV.filter(item => !item.roles || item.roles.includes(userRole)).map(item => (
            <div key={item.label}>
              {item.children ? (
                /* Grup */
                <>
                  <button
                    onClick={() => toggle(item.label)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                  >
                    <span className="text-gray-400">{item.icon}</span>
                    <span className="flex-1 text-left">{item.label}</span>
                    {expanded.includes(item.label)
                      ? <ChevronDown size={13} className="text-gray-400" />
                      : <ChevronRight size={13} className="text-gray-400" />}
                  </button>
                  {expanded.includes(item.label) && (
                    <div className="ml-4 border-l border-gray-100 pl-2 mb-1">
                      {item.children.map(child => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setOpen(false)}
                          className={`flex items-center gap-2 px-3 py-1.5 text-[12px] transition-colors ${
                            isActive(child.href)
                              ? "text-[#c0001e] font-bold bg-red-50"
                              : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 font-medium"
                          }`}
                        >
                          {isActive(child.href) && (
                            <span className="w-1 h-3 bg-[#c0001e] flex-shrink-0" />
                          )}
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                /* Tekil Link */
                <Link
                  href={item.href!}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-semibold transition-colors mb-0.5 ${
                    isActive(item.href!)
                      ? "bg-red-50 text-[#c0001e] border-l-2 border-[#c0001e]"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <span className={isActive(item.href!) ? "text-[#c0001e]" : "text-gray-400"}>
                    {item.icon}
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {item.badgeKey === "yorumlar" && pendingComments > 0 && (
                    <span className="text-[10px] font-black uppercase tracking-wide px-2 py-0.5 bg-[#c0001e] text-white rounded-full">
                      {pendingComments}
                    </span>
                  )}
                </Link>
              )}
            </div>
          ))}
        </nav>

        {/* Alt: Siteye Git + Çıkış */}
        <div className="border-t border-gray-100 p-3 flex-shrink-0 space-y-1">
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="flex items-center gap-2 px-3 py-2 text-[12px] font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <ExternalLink size={13} />
            Siteyi Gör
          </a>

          {/* Kullanıcı + Çıkış */}
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-100">
            <div className="w-7 h-7 bg-[#c0001e] flex items-center justify-center text-white text-[11px] font-black flex-shrink-0">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold text-gray-800 truncate">{userName}</p>
              <p className="text-[9px] text-gray-400 uppercase">{userRole}</p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/giris" })}
              className="text-gray-400 hover:text-red-600 transition-colors flex-shrink-0"
              title="Çıkış Yap"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
