/**
 * components/news/article-sidebar.tsx
 * Detay sayfası sticky sidebar:
 * - Son haberler listesi (saatli)
 * - Reklam alanları
 */

import Image from "next/image";
import Link from "next/link";

interface SidebarPost {
  id: number;
  title: string;
  slug: string;
  imageUrl: string | null;
  publishedAt: Date | null;
  category: { name: string; slug: string; color: string | null };
}

function timeAgo(date: Date | null) {
  if (!date) return "";
  const diff = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diff < 60) return `${diff} dk`;
  if (diff < 1440) return `${Math.floor(diff / 60)} sa`;
  return `${Math.floor(diff / 1440)} gün`;
}

export function ArticleSidebar({ posts }: { posts: SidebarPost[] }) {
  const topPosts  = posts.slice(0, 4);  // Resimli üst blok
  const listPosts = posts.slice(4, 8);  // Sadece liste

  return (
    <div className="flex flex-col gap-4">

      {/* ── Üst Reklam (300×250) ───────────────────────── */}
      <div className="h-[250px] bg-gray-200 border border-dashed border-gray-300 flex flex-col items-center justify-center gap-1" id="sidebar-ad-top">
        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Reklam</span>
        <span className="text-[9px] text-gray-400">300×250</span>
      </div>

      {/* ── Son Haberler — Resimli Liste ───────────────── */}
      <div className="bg-white shadow-sm">
        {/* Başlık */}
        <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-100">
          <span className="w-1 h-4 bg-[#c0001e] flex-shrink-0" />
          <h3 className="text-[13px] font-black text-gray-900 uppercase tracking-wide">Son Haberler</h3>
        </div>

        {/* Haberler */}
        <div className="divide-y divide-gray-100">
          {topPosts.map(post => (
            <Link
              key={post.id}
              href={`/haber/${post.slug}`}
              className="flex gap-2.5 p-2.5 hover:bg-gray-50 transition-colors group"
            >
              {/* Küçük görsel */}
              {post.imageUrl && (
                <div className="relative flex-shrink-0 w-[70px] h-[52px] overflow-hidden">
                  <Image
                    src={post.imageUrl}
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="120px"
                  />
                </div>
              )}
              {/* Başlık + meta */}
              <div className="flex-1 min-w-0">
                <h4 className="text-[12px] font-semibold text-gray-800 leading-snug line-clamp-2 group-hover:text-[#c0001e] transition-colors">
                  {post.title}
                </h4>
                <div className="flex items-center gap-1.5 mt-1">
                  <span
                    className="text-[9px] font-black uppercase tracking-wider text-white px-1.5 py-0.5"
                    style={{ backgroundColor: post.category.color ?? "#c0001e" }}
                  >
                    {post.category.name}
                  </span>
                  <span className="text-[10px] text-gray-400">{timeAgo(post.publishedAt)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Orta Reklam (300×250) ──────────────────────── */}
      <div className="h-[250px] bg-gray-200 border border-dashed border-gray-300 flex flex-col items-center justify-center gap-1" id="sidebar-ad-mid">
        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Reklam</span>
        <span className="text-[9px] text-gray-400">300×250</span>
      </div>

      {/* ── Sadece Liste — Küçük Haberler ──────────────── */}
      {listPosts.length > 0 && (
        <div className="bg-white shadow-sm">
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-100">
            <span className="w-1 h-4 bg-gray-800 flex-shrink-0" />
            <h3 className="text-[13px] font-black text-gray-900 uppercase tracking-wide">Gündem</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {listPosts.map(post => (
              <Link
                key={post.id}
                href={`/haber/${post.slug}`}
                className="flex items-start gap-2 p-2.5 hover:bg-gray-50 transition-colors group"
              >
                <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#c0001e] mt-1.5" />
                <h4 className="text-[12px] font-medium text-gray-700 leading-snug line-clamp-2 group-hover:text-[#c0001e] transition-colors">
                  {post.title}
                </h4>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
