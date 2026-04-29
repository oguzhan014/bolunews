import { prisma } from "@/lib/prisma";
import { District } from "@prisma/client";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, Calendar } from "lucide-react";
import { DistrictFilter } from "@/components/news/district-filter";

export const metadata = {
  title: "Bolu Vefat İlanları | Bolu Haber",
  description: "Bolu ve ilçelerindeki güncel vefat ilanları, cenaze namazı vakitleri ve taziye bilgileri.",
};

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

export default async function VefatIlanlariPage({
  searchParams,
}: {
  searchParams: Promise<{ ilce?: string }>;
}) {
  const { ilce } = await searchParams;
  const filterDistrict = ilce ? (ilce.toUpperCase() as District) : undefined;

  const obituaries = await prisma.obituary.findMany({
    where: {
      isActive: true,
      ...(filterDistrict && Object.keys(DISTRICT_NAMES).includes(filterDistrict) ? { district: filterDistrict } : {}),
    },
    orderBy: { deathDate: "desc" },
    take: 50,
  });

  return (
    <div className="bg-[#f4f4f4] min-h-screen py-10">
      <div className="site-container max-w-[1010px]">
        
        {/* Başlık Alanı */}
        <div className="bg-white border-b-4 border-[#c0001e] p-6 mb-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 uppercase tracking-wide">
              Vefat İlanları
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Bolu ve ilçelerindeki güncel vefat ilanları ve cenaze bilgileri
            </p>
          </div>

          {/* İlçe Filtresi */}
          <div className="w-full md:w-auto flex items-center gap-2">
            <label htmlFor="ilce" className="text-xs font-bold text-gray-500 uppercase">İlçe Filtrele:</label>
            <DistrictFilter defaultValue={ilce || ""} districts={DISTRICT_NAMES} />
          </div>
        </div>

        {/* Liste Alanı */}
        {obituaries.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {obituaries.map((item) => (
              <Link 
                key={item.id} 
                href={`/vefat-ilanlari/${item.id}`}
                className="group bg-white border border-gray-200 overflow-hidden hover:shadow-lg transition-all flex flex-col"
              >
                {/* Görsel */}
                <div className="relative w-full h-48 bg-gray-100 flex items-center justify-center overflow-hidden border-b border-gray-100">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500 grayscale group-hover:grayscale-0"
                    />
                  ) : (
                    <div className="w-20 h-20 opacity-20 flex items-center justify-center bg-black rounded-full">
                      <span className="text-white text-3xl font-black">?</span>
                    </div>
                  )}
                  {/* District Badge */}
                  <div className="absolute top-3 right-3 bg-black/80 text-white text-[10px] font-bold uppercase px-2.5 py-1 tracking-wider backdrop-blur-sm">
                    {DISTRICT_NAMES[item.district]}
                  </div>
                </div>

                {/* İçerik */}
                <div className="p-5 flex-1 flex flex-col">
                  <h2 className="text-[17px] font-black text-gray-900 group-hover:text-[#c0001e] transition-colors leading-tight mb-4">
                    {item.name}
                  </h2>
                  
                  <div className="space-y-2 mt-auto">
                    <div className="flex items-center gap-2 text-[12.5px] text-gray-600">
                      <Calendar size={14} className="text-[#c0001e] flex-shrink-0" />
                      <span className="font-semibold text-gray-800">Vefat:</span>
                      <span>{item.deathDate.toLocaleDateString("tr-TR")}</span>
                    </div>
                    
                    {item.funeralLocation && (
                      <div className="flex items-center gap-2 text-[12.5px] text-gray-600">
                        <MapPin size={14} className="text-[#c0001e] flex-shrink-0" />
                        <span className="font-semibold text-gray-800">Cenaze Yeri:</span>
                        <span className="truncate" title={item.funeralLocation}>{item.funeralLocation}</span>
                      </div>
                    )}
                    
                    {item.funeralTime && (
                      <div className="flex items-center gap-2 text-[12.5px] text-gray-600">
                        <Clock size={14} className="text-[#c0001e] flex-shrink-0" />
                        <span className="font-semibold text-gray-800">Vakit:</span>
                        <span>{item.funeralTime}</span>
                      </div>
                    )}
                  </div>

                  {item.description && (
                    <p className="text-[12px] text-gray-500 mt-4 line-clamp-2 italic border-t border-gray-100 pt-3">
                      "{item.description}"
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white p-16 text-center border border-gray-200">
            <p className="text-gray-500 font-medium">Bu ilçe için güncel vefat ilanı bulunmamaktadır.</p>
            <Link href="/vefat-ilanlari" className="text-[#c0001e] text-sm font-bold mt-4 inline-block hover:underline">
              Tüm İlanları Gör
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
