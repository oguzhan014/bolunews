/**
 * app/haber/[slug]/page.tsx
 * Haber detay sayfası — Server Component
 * Layout: Sol %66 makale + Sağ %34 sticky sidebar (8+4 grid)
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArticleSidebar } from "@/components/news/article-sidebar";
import { CommentForm } from "@/components/news/comment-form";
import { Eye, Clock, Share2, Link2, MessageSquare } from "lucide-react";

/* ── SEO: generateMetadata ───────────────────────────── */
export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.newsPost.findUnique({
    where: { slug, status: "PUBLISHED" },
    select: { title: true, metaTitle: true, metaDescription: true, excerpt: true, imageUrl: true },
  });

  if (!post) return { title: "Haber Bulunamadı — Bolu Haber" };

  const title = post.metaTitle ?? post.title;
  const description = post.metaDescription ?? post.excerpt ?? "";

  return {
    title: `${title} — Bolu Haber`,
    description,
    openGraph: {
      title,
      description,
      images: post.imageUrl ? [post.imageUrl] : [],
      type: "article",
      siteName: "Bolu Haber",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.imageUrl ? [post.imageUrl] : [],
    },
  };
}

/* ── Yardımcı: Tarih biçimi ─────────────────────────── */
function formatDate(date: Date | null) {
  if (!date) return "";
  return date.toLocaleDateString("tr-TR", {
    day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

function timeAgo(date: Date | null) {
  if (!date) return "";
  const diff = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diff < 60) return `${diff} dakika önce`;
  if (diff < 1440) return `${Math.floor(diff / 60)} saat önce`;
  return `${Math.floor(diff / 1440)} gün önce`;
}

/* ══════════════════════════════════════════════════════
   Detay Sayfası
   ══════════════════════════════════════════════════════ */
export default async function HaberDetayPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  /* Haber + yazar + kategori + etiketler */
  const post = await prisma.newsPost.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true } },
      category: { select: { name: true, slug: true, color: true } },
      tags: true,
      comments: {
        where: { isApproved: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!post) notFound();

  /* View count artır (fire-and-forget) */
  prisma.newsPost.update({
    where: { id: post.id },
    data: { viewCount: { increment: 1 } },
  }).catch(() => {});

  /* Sidebar için son haberler */
  const sidebarPosts = await prisma.newsPost.findMany({
    where: { status: "PUBLISHED", id: { not: post.id } },
    orderBy: { publishedAt: "desc" },
    take: 8,
    select: {
      id: true, title: true, slug: true, imageUrl: true, publishedAt: true,
      category: { select: { name: true, slug: true, color: true } },
    },
  });

  const catColor = post.category.color ?? "#c0001e";

  return (
    <div className="bg-[#f4f4f4] min-h-screen">
      <div className="site-container py-4">

        {/* ── Breadcrumb ─────────────────────────────────── */}
        <nav className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-3" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-[#c0001e] transition-colors">Ana Sayfa</Link>
          <span className="text-gray-300">›</span>
          <Link href={`/${post.category.slug}`} className="hover:text-[#c0001e] transition-colors">
            {post.category.name}
          </Link>
          <span className="text-gray-300">›</span>
          <span className="text-gray-400 line-clamp-1">{post.title}</span>
        </nav>

        {/* ── 2 Kolon Grid: 8+4 ─────────────────────────── */}
        <div className="flex gap-4 items-start">

          {/* ════════ SOL — Makale Alanı (66%) ═══════════ */}
          <article className="flex-1 min-w-0 bg-white shadow-sm">

            {/* Kategori etiketi */}
            <div className="px-5 pt-5">
              <Link
                href={`/${post.category.slug}`}
                className="inline-block text-[10px] font-black uppercase tracking-widest text-white px-2.5 py-1 hover:opacity-90 transition-opacity"
                style={{ backgroundColor: catColor }}
              >
                {post.category.name}
              </Link>
            </div>

            {/* H1 — Başlık */}
            <div className="px-5 pt-3">
              <h1 className="text-[26px] md:text-[30px] font-black text-gray-900 leading-[1.2] tracking-tight">
                {post.title}
              </h1>
            </div>

            {/* Spot / Lead — sol kırmızı çizgi */}
            {post.excerpt && (
              <div className="mx-5 mt-4 border-l-4 border-[#c0001e] pl-4 bg-red-50/60 py-3 pr-3">
                <p className="text-[15px] font-semibold text-gray-800 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
            )}

            {/* Meta Bar — yazar / tarih / okuma / paylaş */}
            <div className="px-5 py-3 mt-2 border-t border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
              {/* Sol: Yazar + tarih */}
              <div className="flex items-center gap-3">
                <Link href={`/yazar/${post.author.id}`} className="flex-shrink-0 group">
                  {post.author.avatarUrl ? (
                    <Image
                      src={post.author.avatarUrl}
                      alt={post.author.name}
                      width={32} height={32}
                      className="rounded-full object-cover group-hover:ring-2 ring-[#c0001e] transition-all"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-[11px] font-bold text-gray-500 group-hover:bg-[#c0001e] group-hover:text-white transition-all">
                      {post.author.name.charAt(0)}
                    </div>
                  )}
                </Link>
                <div>
                  <Link href={`/yazar/${post.author.id}`}>
                    <p className="text-[12px] font-bold text-gray-800 hover:text-[#c0001e] transition-colors">{post.author.name}</p>
                  </Link>
                  <div className="flex items-center gap-2 text-[11px] text-gray-500">
                    <Clock size={11} />
                    <time dateTime={post.publishedAt?.toISOString()}>
                      {formatDate(post.publishedAt)}
                    </time>
                    {post.updatedAt > (post.publishedAt ?? post.createdAt) && (
                      <span className="text-gray-400">
                        · Güncellendi: {formatDate(post.updatedAt)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Sağ: Okuma sayısı + Paylaş */}
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-[11px] text-gray-500">
                  <Eye size={13} />
                  {post.viewCount.toLocaleString("tr-TR")} okuma
                </span>
                <div className="flex items-center gap-1.5">
                  <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://boluhaber.com.tr/haber/${post.slug}`)}`} target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center text-white hover:bg-blue-700 transition-colors" aria-label="Facebook">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </a>
                  <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(`https://boluhaber.com.tr/haber/${post.slug}`)}`} target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded bg-gray-900 flex items-center justify-center text-white hover:bg-gray-700 transition-colors" aria-label="X">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  </a>
                  <a href={`https://wa.me/?text=${encodeURIComponent(`${post.title} - https://boluhaber.com.tr/haber/${post.slug}`)}`} target="_blank" rel="noopener noreferrer" className="w-7 h-7 rounded bg-green-500 flex items-center justify-center text-white hover:bg-green-600 transition-colors" aria-label="WhatsApp">
                    <Share2 size={13} />
                  </a>
                </div>
              </div>
            </div>

            {/* Kapak Görseli */}
            {post.imageUrl && (
              <figure className="mt-0">
                <div className="relative w-full" style={{ aspectRatio: "16/9" }}>
                  <Image
                    src={post.imageUrl}
                    alt={post.title}
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1200px) 100vw, 740px"
                  />
                </div>
                <figcaption className="text-[10.5px] text-gray-400 px-5 py-1.5 bg-gray-50 border-b border-gray-100 italic">
                  Fotoğraf: Bolu Haber Arşivi
                </figcaption>
              </figure>
            )}

            {/* ── Haber Gövdesi (Prose) ──────────────────── */}
            <div
              className="
                prose prose-lg max-w-none px-5 py-6
                prose-headings:font-black prose-headings:text-gray-900
                prose-p:text-gray-700 prose-p:leading-[1.85] prose-p:text-[16px]
                prose-a:text-[#c0001e] prose-a:no-underline hover:prose-a:underline
                prose-blockquote:border-l-4 prose-blockquote:border-[#c0001e]
                prose-blockquote:bg-red-50 prose-blockquote:py-2 prose-blockquote:px-4
                prose-blockquote:not-italic prose-blockquote:text-gray-700
                prose-img:rounded prose-img:shadow-sm
                prose-strong:text-gray-900
              "
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* ── Etiketler ──────────────────────────────── */}
            {post.tags.length > 0 && (
              <div className="px-5 pb-4 pt-2 border-t border-gray-100 flex flex-wrap gap-2">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider self-center">Etiketler:</span>
                {post.tags.map(tag => (
                  <Link
                    key={tag.id}
                    href={`/etiket/${tag.slug}`}
                    className="text-[11px] font-semibold px-2.5 py-1 bg-gray-100 text-gray-600 hover:bg-[#c0001e] hover:text-white transition-colors rounded-sm"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}

            {/* ── Alt Paylaşım Barı ──────────────────────── */}
            <div className="px-5 py-4 bg-gray-50 border-t border-gray-100 flex items-center gap-3">
              <span className="text-[12px] font-bold text-gray-600">Bu haberi paylaş:</span>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://boluhaber.com.tr/haber/${post.slug}`)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-[11px] font-bold rounded hover:bg-blue-700 transition-colors">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg> Facebook
              </a>
              <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(`https://boluhaber.com.tr/haber/${post.slug}`)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white text-[11px] font-bold rounded hover:bg-gray-700 transition-colors">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> X (Twitter)
              </a>
              <a href={`https://wa.me/?text=${encodeURIComponent(`${post.title} - https://boluhaber.com.tr/haber/${post.slug}`)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 text-white text-[11px] font-bold rounded hover:bg-green-600 transition-colors">
                <Share2 size={13} /> WhatsApp
              </a>
            </div>

            {/* ── Yorumlar Alanı ──────────────────────────── */}
            <div className="px-5 py-6">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2 mb-4">
                <MessageSquare size={16} className="text-[#c0001e]" />
                <h3 className="text-[16px] font-black text-gray-900 uppercase">Yorumlar ({post.comments.length})</h3>
              </div>
              
              {post.comments.length > 0 ? (
                <div className="space-y-4">
                  {post.comments.map((c) => (
                    <div key={c.id} className="bg-white border border-gray-100 p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-[13px] text-gray-800">{c.authorName}</span>
                        <span className="text-[11px] text-gray-400">{formatDate(c.createdAt)}</span>
                      </div>
                      <p className="text-[14px] text-gray-700 leading-relaxed">{c.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[13px] text-gray-500 italic py-4">İlk yorumu siz yapın.</div>
              )}

              <CommentForm postId={post.id} />
            </div>

          </article>


          {/* ════════ SAĞ — Sticky Sidebar (34%) ══════════ */}
          <aside className="hidden lg:block w-[300px] flex-shrink-0" style={{ alignSelf: "flex-start", position: "sticky", top: "8px" }}>
            <ArticleSidebar posts={sidebarPosts as any} />
          </aside>
        </div>

        {/* ── İlgili Haberler (Alt — tam genişlik) ──────── */}
        <RelatedSection categorySlug={post.category.slug} currentId={post.id} />
      </div>
    </div>
  );
}

/* ── İlgili Haberler Bölümü ─────────────────────────── */
async function RelatedSection({ categorySlug, currentId }: { categorySlug: string; currentId: number }) {
  const related = await prisma.newsPost.findMany({
    where: { status: "PUBLISHED", category: { slug: categorySlug }, id: { not: currentId } },
    orderBy: { publishedAt: "desc" },
    take: 4,
    select: {
      id: true, title: true, slug: true, imageUrl: true, publishedAt: true,
      category: { select: { name: true, color: true } },
    },
  });

  if (related.length === 0) return null;

  return (
    <section className="mt-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-5 bg-[#c0001e]" />
        <h2 className="text-[15px] font-black text-gray-900 uppercase tracking-wide">Bunlar da İlginizi Çekebilir</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {related.map(item => (
          <Link
            key={item.id}
            href={`/haber/${item.slug}`}
            className="bg-white shadow-sm group hover:shadow-md transition-shadow"
          >
            {item.imageUrl && (
              <div className="relative overflow-hidden" style={{ aspectRatio: "16/10" }}>
                <Image
                  src={item.imageUrl} alt={item.title} fill
                  className="object-cover group-hover:scale-[1.04] transition-transform duration-400"
                  sizes="260px"
                />
                <span
                  className="absolute top-2 left-2 text-[9px] font-black text-white uppercase px-1.5 py-0.5"
                  style={{ backgroundColor: item.category.color ?? "#c0001e" }}
                >
                  {item.category.name}
                </span>
              </div>
            )}
            <div className="p-2.5">
              <h3 className="text-[12.5px] font-bold text-gray-900 leading-snug line-clamp-3 group-hover:text-[#c0001e] transition-colors">
                {item.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
