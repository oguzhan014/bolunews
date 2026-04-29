"use client";
import { useEffect, useState } from "react";

interface TickerItem {
  id: number;
  title: string;
  slug: string;
}

const DEMO_ITEMS: TickerItem[] = [
  { id: 1, title: "Bolu'da şiddetli yağış bekleniyor — vatandaşlar uyarıldı", slug: "bolu-yagis-uyarisi" },
  { id: 2, title: "Bolu Belediyesi yeni park projesi için düğmeye bastı", slug: "bolu-park-projesi" },
  { id: 3, title: "Gerede'de trafik kazası: 2 yaralı", slug: "gerede-trafik-kazasi" },
  { id: 4, title: "Bolu'da konut fiyatları son çeyrekte yüzde 12 arttı", slug: "bolu-konut-fiyatlari" },
  { id: 5, title: "Mengen Aşçılık Festivali tarihleri açıklandı", slug: "mengen-festival" },
];

export function BreakingTicker({ items = DEMO_ITEMS }: { items?: TickerItem[] }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const tickerText = items.map((i) => `● ${i.title}`).join("   ");

  return (
    <div className="bg-[#c0001e] text-white overflow-hidden" id="breaking-ticker">
      <div className="site-container flex items-stretch">
        {/* Son Dakika Etiketi */}
        <div className="flex-shrink-0 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest flex items-center px-3 py-1.5 gap-1 z-10">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          SON DAKİKA
        </div>

        {/* Kayan Metin */}
        <div className="flex-1 overflow-hidden relative">
          <div className="ticker-track inline-block py-1.5 text-[12px] font-semibold">
            <span>{tickerText}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{tickerText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
