import Image from "next/image";
import Link from "next/link";

export interface HeroNewsItem {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  imageUrl?: string | null;
  category: { name: string; slug: string };
  publishedAt?: Date | string | null;
  isTicker?: boolean;
}

function timeAgo(d?: Date | string | null) {
  if (!d) return "";
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Az önce";
  if (m < 60) return `${m} dakika önce`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} saat önce`;
  return new Date(d).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
}

interface HeroGridProps {
  news: HeroNewsItem[];
}

/**
 * CNN Türk / Haberturk tarzı ana haber grid'i
 * Slider YOK. Statik grid:
 * 
 * [BÜYÜK SOL]  [BÜYÜK SAĞ]
 * [küçük 1] [küçük 2] [küçük 3] [küçük 4]
 */
export function HeroGrid({ news }: HeroGridProps) {
  const [main1, main2, ...rest] = news;
  const smalls = rest.slice(0, 4);

  return (
    <div className="hero-grid mb-1" id="hero-grid">
      {/* ── Üst: 2 Büyük Haber ──────────────────────────── */}
      <div className="grid grid-cols-2 gap-0.5 mb-0.5">
        {/* Sol Büyük */}
        {main1 && (
          <Link href={`/haber/${main1.slug}`} className="group relative block overflow-hidden bg-gray-900" style={{ aspectRatio: "16/10" }}>
            {main1.imageUrl && (
              <Image
                src={main1.imageUrl}
                alt={main1.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                priority
                sizes="(max-width:768px) 100vw, 570px"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <span className="breaking-label text-[9px] mb-2 inline-block">{main1.category.name}</span>
              <h2 className="font-heading text-white font-black text-lg md:text-xl leading-tight group-hover:text-red-200 transition-colors">
                {main1.title}
              </h2>
              {main1.excerpt && (
                <p className="text-white/60 text-xs mt-1 line-clamp-2 hidden md:block">{main1.excerpt}</p>
              )}
              <span className="text-white/40 text-[10px] mt-1.5 block">{timeAgo(main1.publishedAt)}</span>
            </div>
          </Link>
        )}

        {/* Sağ Büyük */}
        {main2 && (
          <Link href={`/haber/${main2.slug}`} className="group relative block overflow-hidden bg-gray-800" style={{ aspectRatio: "16/10" }}>
            {main2.imageUrl && (
              <Image
                src={main2.imageUrl}
                alt={main2.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                priority
                sizes="(max-width:768px) 100vw, 570px"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <span className="breaking-label text-[9px] mb-2 inline-block">{main2.category.name}</span>
              <h2 className="font-heading text-white font-black text-lg md:text-xl leading-tight group-hover:text-red-200 transition-colors">
                {main2.title}
              </h2>
              <span className="text-white/40 text-[10px] mt-1.5 block">{timeAgo(main2.publishedAt)}</span>
            </div>
          </Link>
        )}
      </div>

      {/* ── Alt: 4 Küçük Haber ──────────────────────────── */}
      <div className="grid grid-cols-4 gap-0.5">
        {smalls.map((item) => (
          <Link
            key={item.id}
            href={`/haber/${item.slug}`}
            className="group relative block overflow-hidden bg-gray-700"
            style={{ aspectRatio: "4/3" }}
          >
            {item.imageUrl && (
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                sizes="285px"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-2.5">
              <span className="text-[8px] font-black text-red-400 uppercase tracking-wider block mb-0.5">
                {item.category.name}
              </span>
              <h3 className="font-heading text-white font-bold text-[11px] leading-snug group-hover:text-red-200 transition-colors line-clamp-3">
                {item.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
