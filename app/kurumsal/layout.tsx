import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ChevronRight } from "lucide-react";

export default function CorporateLayout({ children }: { children: React.ReactNode }) {
  const menuLinks = [
    { label: "Hakkımızda", href: "/kurumsal/hakkimizda" },
    { label: "Künye", href: "/kurumsal/kunye" },
    { label: "İletişim", href: "/kurumsal/iletisim" },
    { label: "Yayın İlkeleri", href: "/kurumsal/yayin-ilkeleri" },
    { label: "Gizlilik ve Çerez Politikası", href: "/kurumsal/gizlilik" },
    { label: "Kullanım Koşulları", href: "/kurumsal/kullanim-kosullari" },
    { label: "KVKK Aydınlatma Metni", href: "/kurumsal/kvkk" },
  ];

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-gray-50 py-10">
        <div className="max-w-[1010px] mx-auto px-4 flex flex-col md:flex-row gap-8 items-start">
          
          {/* Sol Menü */}
          <aside className="w-full md:w-64 flex-shrink-0 sticky top-24">
            <div className="bg-white border border-gray-200">
              <h2 className="text-[14px] font-black uppercase text-white bg-[#c0001e] px-4 py-3 tracking-wide">
                Kurumsal
              </h2>
              <ul className="flex flex-col divide-y divide-gray-100">
                {menuLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex items-center justify-between px-4 py-3 text-[13px] font-bold text-gray-700 hover:text-[#c0001e] hover:bg-gray-50 transition-colors"
                    >
                      {link.label}
                      <ChevronRight size={14} className="text-gray-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Sağ İçerik Alanı */}
          <section className="flex-1 bg-white border border-gray-200 p-6 md:p-10">
            <article className="prose prose-sm md:prose-base prose-red max-w-none text-gray-700">
              {children}
            </article>
          </section>

        </div>
      </main>
      <SiteFooter />
    </>
  );
}
