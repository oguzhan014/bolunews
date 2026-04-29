import Link from "next/link";
import { NewsCardGrid, NewsCardList, NewsCardFeatured, NewsCardProps } from "./news-card";

interface SectionBlockProps {
  title: string;
  slug: string;
  news: NewsCardProps[];
  colorHex?: string;
  variant?: "grid-4" | "list" | "grid-2-list" | "featured-list";
}

export function SectionBlock({
  title,
  slug,
  news,
  colorHex = "#c0001e",
  variant = "grid-4",
}: SectionBlockProps) {
  if (!news || news.length === 0) return null;

  return (
    <section className="bg-white border border-gray-200 mb-4" id={`section-${slug}`}>
      {/* Başlık Bandı */}
      <div className="flex items-center justify-between px-3 py-2 border-b-2" style={{ borderColor: colorHex }}>
        <Link href={`/${slug}`}>
          <h2
            className="text-[13px] font-black uppercase tracking-wider hover:opacity-80 transition-opacity"
            style={{ color: colorHex }}
          >
            {title}
          </h2>
        </Link>
        <Link
          href={`/${slug}`}
          className="text-[10px] font-semibold text-gray-400 hover:text-gray-600 transition-colors flex items-center gap-0.5"
        >
          Tümü <span>›</span>
        </Link>
      </div>

      <div className="p-3">
        {/* ─── 4'lü Grid ─────────────────────────────────── */}
        {variant === "grid-4" && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {news.slice(0, 4).map((item) => (
              <NewsCardGrid key={item.slug} {...item} />
            ))}
          </div>
        )}

        {/* ─── Liste ────────────────────────────────────── */}
        {variant === "list" && (
          <div>
            {news.slice(0, 6).map((item) => (
              <NewsCardList key={item.slug} {...item} />
            ))}
          </div>
        )}

        {/* ─── 2 Büyük + Liste ──────────────────────────── */}
        {variant === "grid-2-list" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {/* Sol 2'li grid */}
            <div className="lg:col-span-2 grid grid-cols-2 gap-2.5">
              {news.slice(0, 2).map((item) => (
                <NewsCardGrid key={item.slug} {...item} />
              ))}
            </div>
            {/* Sağ liste */}
            <div className="border-l border-gray-100 pl-3">
              {news.slice(2, 6).map((item) => (
                <NewsCardList key={item.slug} {...item} />
              ))}
            </div>
          </div>
        )}

        {/* ─── Büyük + Liste ────────────────────────────── */}
        {variant === "featured-list" && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
            {/* Büyük featured */}
            {news[0] && (
              <div className="lg:col-span-3">
                <NewsCardFeatured {...news[0]} />
              </div>
            )}
            {/* Sağ liste */}
            <div className="lg:col-span-2 border-l border-gray-100 pl-3">
              {news.slice(1, 5).map((item) => (
                <NewsCardList key={item.slug} {...item} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
