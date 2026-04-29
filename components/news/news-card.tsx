import Image from "next/image";
import Link from "next/link";

export interface NewsCardProps {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  imageUrl?: string | null;
  category: { name: string; slug: string };
  publishedAt?: Date | string | null;
  variant?: "grid" | "list" | "featured";
}

function timeAgo(d?: Date | string | null) {
  if (!d) return "";
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m} dakika önce`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} saat önce`;
  return new Date(d).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
}

/* ─── Grid Card (kare resim + başlık) ────────────── */
export function NewsCardGrid({ id, title, slug, imageUrl, category, publishedAt }: NewsCardProps) {
  return (
    <article className="news-card group bg-white border border-gray-200 overflow-hidden hover:shadow-md transition-shadow" id={`news-grid-${id}`}>
      <Link href={`/haber/${slug}`}>
        <div className="relative overflow-hidden" style={{ aspectRatio: "16/10" }}>
          <div className="absolute inset-0 bg-gray-200">
            {imageUrl ? (
              <Image src={imageUrl} alt={title} fill className="news-card-img object-cover" sizes="(max-width:768px) 100vw, 400px" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                <span className="text-2xl font-black text-gray-400 font-heading">BH</span>
              </div>
            )}
          </div>
          {/* Kategori Etiketi */}
          <span className="absolute top-2 left-2 breaking-label text-[9px]">{category.name}</span>
        </div>
        <div className="p-3">
          <h3 className="font-heading text-[13px] font-black leading-snug text-gray-900 line-clamp-3 group-hover:text-[#c0001e] transition-colors">
            {title}
          </h3>
          <span className="block mt-1.5 text-[10px] text-gray-400">{timeAgo(publishedAt)}</span>
        </div>
      </Link>
    </article>
  );
}

/* ─── List Card (küçük resim + başlık yan yana) ─── */
export function NewsCardList({ id, title, slug, imageUrl, category, publishedAt }: NewsCardProps) {
  return (
    <article className="news-card group flex gap-3 py-2.5 border-b border-gray-100 last:border-0" id={`news-list-${id}`}>
      <Link href={`/haber/${slug}`} className="flex-shrink-0">
        <div className="relative w-20 h-14 bg-gray-200 overflow-hidden rounded">
          {imageUrl ? (
            <Image src={imageUrl} alt={title} fill className="news-card-img object-cover" sizes="80px" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-black text-gray-400">BH</span>
            </div>
          )}
        </div>
      </Link>
      <div className="flex-1 min-w-0">
        <Link href={`/haber/${slug}`}>
          <h3 className="font-heading text-[12px] font-bold leading-snug text-gray-900 line-clamp-2 group-hover:text-[#c0001e] transition-colors">
            {title}
          </h3>
        </Link>
        <div className="flex items-center gap-1.5 mt-1">
          <Link href={`/${category.slug}`} className="text-[10px] text-[#c0001e] font-semibold hover:underline">
            {category.name}
          </Link>
          <span className="text-gray-300 text-[10px]">·</span>
          <span className="text-[10px] text-gray-400">{timeAgo(publishedAt)}</span>
        </div>
      </div>
    </article>
  );
}

/* ─── Featured Card (büyük, tek haber) ─────────── */
export function NewsCardFeatured({ id, title, slug, excerpt, imageUrl, category, publishedAt }: NewsCardProps) {
  return (
    <article className="news-card group relative overflow-hidden bg-gray-900" style={{ aspectRatio: "4/3" }} id={`news-featured-${id}`}>
      <Link href={`/haber/${slug}`}>
        <div className="absolute inset-0">
          {imageUrl ? (
            <Image src={imageUrl} alt={title} fill className="news-card-img object-cover opacity-80" sizes="600px" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
              <span className="text-4xl font-black text-gray-600 font-heading">BH</span>
            </div>
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <span className="breaking-label text-[9px] mb-1.5 inline-block">{category.name}</span>
          <h2 className="font-heading text-white font-black text-base leading-snug group-hover:text-red-200 transition-colors line-clamp-3">
            {title}
          </h2>
          {excerpt && (
            <p className="text-white/60 text-[11px] mt-1 line-clamp-2">{excerpt}</p>
          )}
          <span className="text-white/40 text-[10px] mt-1 block">{timeAgo(publishedAt)}</span>
        </div>
      </Link>
    </article>
  );
}
