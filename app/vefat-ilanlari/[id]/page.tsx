import { prisma } from "@/lib/prisma";
import { District } from "@prisma/client";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, Calendar, ChevronLeft } from "lucide-react";
import type { Metadata } from "next";

const DISTRICT_NAMES: Record<District, string> = {
  MERKEZ: "Merkez",
  GEREDE: "Gerede",
  MENGEN: "Mengen",
  MUDURNU: "Mudurnu",
  GOYNUK: "Göynük",
  YENICAGA: "Yeniçağa",
  DORTDIVAN: "Dörtdivan",
  SEBEN: "Seben",
  KIBRISCIK: "Kıbrıscık",
};

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const { id } = await params;
  const obId = parseInt(id, 10);
  if (isNaN(obId)) return { title: "Sayfa Bulunamadı" };

  const obituary = await prisma.obituary.findUnique({
    where: { id: obId },
    select: { name: true, district: true },
  });

  if (!obituary) return { title: "İlan Bulunamadı" };

  return {
    title: `${obituary.name} Vefat Etti - ${DISTRICT_NAMES[obituary.district]} | Bolu Haber`,
    description: `${obituary.name} vefat ilanı, cenaze namazı vakti ve taziye bilgileri.`,
  };
}

export default async function VefatDetayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const obId = parseInt(id, 10);
  if (isNaN(obId)) notFound();

  const obituary = await prisma.obituary.findUnique({
    where: { id: obId, isActive: true },
  });

  if (!obituary) notFound();

  // Son İlanlar (Sidebar için)
  const recentObituaries = await prisma.obituary.findMany({
    where: { isActive: true, id: { not: obId } },
    orderBy: { deathDate: "desc" },
    take: 5,
  });

  return (
    <div className="bg-[#f4f4f4] min-h-screen py-8">
      <div className="site-container max-w-[1010px]">
        
        <Link href="/vefat-ilanlari" className="inline-flex items-center gap-1.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider hover:text-[#c0001e] transition-colors mb-6">
          <ChevronLeft size={14} />
          Tüm İlanlara Dön
        </Link>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Sol - Ana İçerik */}
          <div className="flex-1 w-full">
            <article className="bg-white border border-gray-200 shadow-sm overflow-hidden">
              
              {/* Siyah Başlık Alanı */}
              <div className="bg-gradient-to-r from-gray-900 to-black p-8 text-center text-white relative border-b-4 border-[#c0001e]">
                <div className="absolute top-4 left-4 bg-[#c0001e] text-[10px] font-black uppercase tracking-widest px-3 py-1">
                  {DISTRICT_NAMES[obituary.district]}
                </div>
                
                {obituary.imageUrl ? (
                  <div className="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-gray-800 mb-6 relative grayscale">
                    <Image src={obituary.imageUrl} alt={obituary.name} fill className="object-cover" />
                  </div>
                ) : (
                  <div className="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-gray-800 mb-6 relative bg-gray-800 flex items-center justify-center">
                    <span className="text-4xl text-gray-500 font-bold">?</span>
                  </div>
                )}
                
                <h1 className="text-3xl font-black uppercase tracking-wide mb-2">{obituary.name}</h1>
                <p className="text-gray-400 font-medium tracking-widest uppercase text-sm">Kaybımız</p>
              </div>

              {/* Bilgi Kutuları */}
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100 bg-gray-50 border-b border-gray-200">
                <div className="p-5 flex flex-col items-center text-center gap-2">
                  <Calendar size={24} className="text-[#c0001e]" />
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Vefat Tarihi</span>
                  <span className="font-bold text-gray-900">{obituary.deathDate.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}</span>
                </div>
                
                <div className="p-5 flex flex-col items-center text-center gap-2">
                  <Clock size={24} className="text-[#c0001e]" />
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Cenaze Vakti</span>
                  <span className="font-bold text-gray-900">{obituary.funeralTime || "Belirtilmemiş"}</span>
                </div>
                
                <div className="p-5 flex flex-col items-center text-center gap-2">
                  <MapPin size={24} className="text-[#c0001e]" />
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Cenaze Yeri</span>
                  <span className="font-bold text-gray-900">{obituary.funeralLocation || "Belirtilmemiş"}</span>
                </div>
              </div>

              {/* Metin İçeriği */}
              {obituary.description && (
                <div className="p-8 lg:p-10">
                  <h2 className="text-[13px] font-black text-gray-900 uppercase tracking-widest border-b border-gray-100 pb-3 mb-6">
                    Açıklama / Özgeçmiş
                  </h2>
                  <div className="prose prose-sm md:prose-base prose-red max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {obituary.description}
                  </div>
                  
                  <div className="mt-12 bg-gray-50 p-6 border-l-4 border-gray-900">
                    <p className="text-sm font-bold text-gray-900 italic">"İnna lillâhi ve inna ileyhi raciun"</p>
                    <p className="text-xs text-gray-500 mt-2">Bolu Haber ailesi olarak merhuma/merhumeye Allah'tan rahmet, kederli ailesine ve sevenlerine başsağlığı dileriz.</p>
                  </div>
                </div>
              )}
            </article>
          </div>

          {/* Sağ - Sidebar */}
          <aside className="w-full lg:w-[320px] flex-shrink-0">
            <div className="bg-white border border-gray-200 shadow-sm p-5 sticky top-24">
              <div className="flex items-center gap-2 mb-5 pb-3 border-b-2 border-gray-900">
                <div className="w-2 h-2 bg-[#c0001e]"></div>
                <h3 className="text-[13px] font-black uppercase tracking-widest text-gray-900">Son İlanlar</h3>
              </div>
              
              {recentObituaries.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {recentObituaries.map(recent => (
                    <Link key={recent.id} href={`/vefat-ilanlari/${recent.id}`} className="group flex items-start gap-4 hover:bg-gray-50 p-2 -mx-2 transition-colors">
                      <div className="w-16 h-16 bg-gray-100 flex-shrink-0 relative overflow-hidden grayscale group-hover:grayscale-0 transition-all border border-gray-200">
                        {recent.imageUrl ? (
                          <Image src={recent.imageUrl} alt={recent.name} fill className="object-cover" />
                        ) : (
                          <span className="absolute inset-0 flex items-center justify-center text-gray-400 font-bold text-xl">?</span>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[13px] font-black text-gray-900 group-hover:text-[#c0001e] transition-colors line-clamp-2 leading-snug">
                          {recent.name}
                        </span>
                        <span className="text-[10px] text-gray-500 uppercase tracking-wider font-bold mt-1">
                          {DISTRICT_NAMES[recent.district]}
                        </span>
                        <span className="text-[11px] text-gray-400 mt-1">
                          {recent.deathDate.toLocaleDateString("tr-TR")}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 italic">Başka ilan bulunmamaktadır.</p>
              )}
              
              <Link href="/vefat-ilanlari" className="block w-full text-center bg-gray-100 hover:bg-gray-200 text-gray-900 text-[11px] font-black uppercase tracking-wider py-3 mt-6 transition-colors">
                Tüm İlanları Gör
              </Link>
            </div>
          </aside>
          
        </div>
      </div>
    </div>
  );
}
