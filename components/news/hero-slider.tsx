"use client";

import { useState, useCallback, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import Image from "next/image";
import Link from "next/link";
import "swiper/css";

/* ── Tip tanımı ──────────────────────────────────────── */
export interface HeroNewsItem {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  imageUrl: string;
  category: { name: string; slug: string };
  publishedAt: string;
}

/* ── Yardımcı: kategori rengi ────────────────────────── */
function catColor(slug: string) {
  const map: Record<string, string> = {
    bolu: "#c0001e", gundem: "#1a1a2e", ekonomi: "#15803d",
    spor: "#1d4ed8", turizm: "#0e7490", saglik: "#7c3aed",
    egitim: "#92400e", teknoloji: "#0369a1",
  };
  return map[slug] ?? "#c0001e";
}

/* ── Yardımcı: "N saat önce" ─────────────────────────── */
function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 60) return `${diff} dakika önce`;
  if (diff < 1440) return `${Math.floor(diff / 60)} saat önce`;
  return `${Math.floor(diff / 1440)} gün önce`;
}

/* ══════════════════════════════════════════════════════
   HeroSlider — CNN Türk harmanlı manşet bloğu
   Sol: büyük swiper + numaralı nav
   Sağ: 4 ikincil haber grid
   ══════════════════════════════════════════════════════ */
export function HeroSlider({
  news,
  sideNews,
}: {
  news: HeroNewsItem[];
  sideNews?: HeroNewsItem[]; // Sağ panel — bağımsız 2 kart (belirtilmezse news[0..1] kullanılır)
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const swiperRef = useRef<SwiperType | null>(null);

  const onSwiper = useCallback((sw: SwiperType) => {
    swiperRef.current = sw;
  }, []);

  const onSlideChange = useCallback((sw: SwiperType) => {
    setActiveIdx(sw.realIndex);
  }, []);

  const goTo = (i: number) => {
    swiperRef.current?.slideToLoop(i);
    setActiveIdx(i);
  };

  // Slider haberleri (ilk 8)
  const sliderNews = news.slice(0, 8);
  // Sağ panel: sideNews varsa onu kullan, yoksa news'in ilk 2'si
  const gridNews   = (sideNews && sideNews.length > 0) ? sideNews.slice(0, 2) : news.slice(0, 2);

  return (
    <div className="flex gap-3 bg-white border border-gray-200 overflow-hidden mb-2 p-2">

      {/* ══ SOL: MANŞET SLIDER ══════════════════════════ */}
      <div className="w-[66%] flex-shrink-0 flex flex-col border border-gray-200">

        {/* Swiper Görseli */}
        <div className="relative overflow-hidden" style={{ aspectRatio: "16/9" }}>
          <Swiper
            modules={[Autoplay]}
            loop
            autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            onSwiper={onSwiper}
            onSlideChange={onSlideChange}
            className="w-full h-full"
          >
            {sliderNews.map((item, index) => (
              <SwiperSlide key={item.id}>
                <Link href={`/haber/${item.slug}`} className="block relative w-full h-full group">

                  {/* Görsel */}
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    sizes="(max-width: 1024px) 100vw, 800px"
                    priority={index === 0}
                  />

                  {/* Degrade overlay — alttan yukarı */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                  {/* Kategori etiketi */}
                  <div className="absolute top-3 left-3">
                    <span
                      className="text-[10px] font-black uppercase tracking-widest text-white px-2 py-1"
                      style={{ backgroundColor: catColor(item.category.slug) }}
                    >
                      {item.category.name}
                    </span>
                  </div>

                  {/* Başlık */}
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h2 className="text-white font-black text-[20px] leading-[1.2] line-clamp-3 drop-shadow-lg transition-colors">
                      {item.title}
                    </h2>
                    <p className="text-white/60 text-[11px] mt-1.5">{timeAgo(item.publishedAt)}</p>
                  </div>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* ── Numaralı Navigasyon (CNN Türk stili) ──────── */}
        <div className="flex items-center bg-white border-t border-gray-200 py-1.5 px-2 gap-1 overflow-x-auto scrollbar-none">
          {sliderNews.map((item, i) => (
            <button
              key={item.id}
              onClick={() => goTo(i)}
              title={item.title}
              className={`flex-shrink-0 w-7 h-7 flex items-center justify-center text-[12px] font-black transition-all duration-150
                ${i === activeIdx
                  ? "bg-[#c0001e] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
            >
              {i + 1}
            </button>
          ))}

          {/* Progress bar */}
          <div className="flex-1 h-0.5 bg-gray-100 ml-2 hidden md:block overflow-hidden">
            <div
              className="h-full bg-[#c0001e] transition-all duration-300"
              style={{ width: `${((activeIdx + 1) / sliderNews.length) * 100}%` }}
            />
          </div>
        </div>

        {/* ── Aktif haberin özeti (opsiyonel bilgi bandı) ─ */}
        <div className="bg-gray-50 border-t border-gray-100 px-3 py-2 min-h-[40px] flex items-center">
          <p className="text-[11.5px] text-gray-600 line-clamp-2 leading-relaxed">
            {sliderNews[activeIdx]?.excerpt ?? sliderNews[activeIdx]?.title}
          </p>
        </div>
      </div>

      {/* ══ SAĞ: 2 DİKEY KART (Referans Tasarım) ══════════ */}
      <div className="flex-1 flex flex-col gap-2">

        {gridNews.slice(0, 2).map((item) => (
          <Link
            key={item.id}
            href={`/haber/${item.slug}`}
            className="flex-1 flex flex-col group overflow-hidden border border-gray-200 hover:border-gray-400 transition-colors bg-white"
          >
            {/* Üst: Görsel */}
            <div className="relative overflow-hidden flex-shrink-0" style={{ height: "55%" }}>
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 1024px) 50vw, 300px"
              />
              {/* Hafif gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              {/* Kategori etiketi — görsel üstünde sol-alt */}
              <span
                className="absolute bottom-2 left-2 text-[9px] font-black uppercase tracking-widest text-white px-2 py-0.5"
                style={{ backgroundColor: catColor(item.category.slug) }}
              >
                {item.category.name}
              </span>
            </div>

            {/* Alt: Metin */}
            <div className="flex-1 p-2.5 flex flex-col justify-between bg-white group-hover:bg-gray-50 transition-colors">
              <h3 className="text-[12.5px] font-black text-gray-900 leading-snug line-clamp-2 group-hover:text-[#c0001e] transition-colors">
                {item.title}
              </h3>
              {item.excerpt && (
                <p className="text-[10.5px] text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                  {item.excerpt}
                </p>
              )}
              <span className="text-[10px] text-gray-400 mt-1.5 font-medium">
                {timeAgo(item.publishedAt)}
              </span>
            </div>
          </Link>
        ))}

      </div>
    </div>
  );
}


