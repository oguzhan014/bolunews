/**
 * app/[categorySlug]/page.tsx
 * Kategori Sayfası — Server Component
 *
 * Layout: Detay sayfasındaki 8+4 grid sistemi
 * - Sol: Kategori başlığı + Mini manşet grid (3 haber) + Haber listesi
 * - Sağ: Sticky sidebar (Son haberler + Reklam)
 *
 * Route: /gundem, /bolu, /spor, /ekonomi vb.
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArticleSidebar } from "@/components/news/article-sidebar";

/* ── SEO ─────────────────────────────────────────────── */
export async function generateMetadata(
  { params }: { params: Promise<{ categorySlug: string }> }
): Promise<Metadata> {
  const { categorySlug } = await params;
  const cat = await prisma.category.findUnique({
    where: { slug: categorySlug },
    select: { name: true, description: true },
  });
  if (!cat) return { title: "Sayfa Bulunamadı — Bolu Haber" };
  return {
    title: `${cat.name} Haberleri — Bolu Haber`,
    description: cat.description ?? `Bolu Haber'den ${cat.name} haberleri, son dakika gelişmeleri ve daha fazlası.`,
  };
}

/* ── Static params (opsiyonel, performans için) ──────── */
export async function generateStaticParams() {
  const cats = await prisma.category.findMany({
    where: { isActive: true },
    select: { slug: true },
  });
  return cats.map(c => ({ categorySlug: c.slug }));
}

/* ── Yardımcı ────────────────────────────────────────── */
function timeAgo(date: Date | null) {
  if (!date) return "";
  const diff = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diff < 60) return `${diff} dakika önce`;
  if (diff < 1440) return `${Math.floor(diff / 60)} saat önce`;
  return `${Math.floor(diff / 1440)} gün önce`;
}

function formatDate(date: Date | null) {
  if (!date) return "";
  return date.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}

/* ══════════════════════════════════════════════════════
   Kategori Sayfası
   ══════════════════════════════════════════════════════ */
export default async function KategoriPage(
  { params }: { params: Promise<{ categorySlug: string }> }
) {
  const { categorySlug } = await params;

  /* Kategori kontrolü */
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug, isActive: true },
    select: { id: true, name: true, slug: true, color: true, description: true },
  });
  if (!category) notFound();

  const catColor = category.color ?? "#c0001e";

  /* Paralel veri çekimi */
  const [featuredPosts, listPosts, sidebarPosts] = await Promise.all([
    /* Mini manşet — ilk 3 haber */
    prisma.newsPost.findMany({
      where: { status: "PUBLISHED", deletedAt: null, category: { slug: categorySlug } },
      orderBy: { publishedAt: "desc" },
      take: 3,
      select: {
        id: true, title: true, slug: true, excerpt: true,
        imageUrl: true, publishedAt: true,
        category: { select: { name: true, slug: true, color: true } },
      },
    }),
    /* Haber akışı — sonraki 20 haber */
    prisma.newsPost.findMany({
      where: { status: "PUBLISHED", deletedAt: null, category: { slug: categorySlug } },
      orderBy: { publishedAt: "desc" },
      skip: 3,
      take: 20,
      select: {
        id: true, title: true, slug: true, excerpt: true,
        imageUrl: true, publishedAt: true, viewCount: true,
        category: { select: { name: true, slug: true, color: true } },
      },
    }),
    /* Sidebar — genel son haberler */
    prisma.newsPost.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { publishedAt: "desc" },
      take: 8,
      select: {
        id: true, title: true, slug: true,
        imageUrl: true, publishedAt: true,
        category: { select: { name: true, slug: true, color: true } },
      },
    }),
  ]);

  return (
    <div className="bg-[#f4f4f4] min-h-screen">
      <div className="site-container py-4">

        {/* ── Breadcrumb ─────────────────────────────────── */}
        <nav className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-4" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-[#c0001e] transition-colors">Ana Sayfa</Link>
          <span className="text-gray-300">›</span>
          <span className="text-gray-700 font-semibold">{category.name}</span>
        </nav>

        {/* ── 8+4 Grid ───────────────────────────────────── */}
        <div className="flex gap-5 items-start">

          {/* ════════ SOL — İçerik Alanı (66%) ════════════ */}
          <div className="flex-1 min-w-0">

            {/* Kategori Başlığı */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-1.5 h-8 flex-shrink-0" style={{ backgroundColor: catColor }} />
              <div>
                <h1 className="text-[22px] font-black text-gray-900 uppercase tracking-tight leading-none">
                  {category.name} Haberleri
                </h1>
                {category.description && (
                  <p className="text-[12px] text-gray-500 mt-1">{category.description}</p>
                )}
              </div>
            </div>

            {/* ── Mini Manşet Grid ──────────────────────── */}
            {featuredPosts.length > 0 && (
              <div className="mb-5">
                {featuredPosts.length === 1 ? (
                  /* Tek haber — tam genişlik featured */
                  <FeaturedCard post={featuredPosts[0]} catColor={catColor} large />
                ) : featuredPosts.length === 2 ? (
                  /* 2 haber — 50/50 */
                  <div className="grid grid-cols-2 gap-3">
                    {featuredPosts.map(p => (
                      <FeaturedCard key={p.slug} post={p} catColor={catColor} />
                    ))}
                  </div>
                ) : (
                  /* 3 haber — 1 büyük (sol) + 2 küçük (sağ) */
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <FeaturedCard post={featuredPosts[0]} catColor={catColor} large />
                    </div>
                    <div className="flex flex-col gap-3">
                      <FeaturedCard post={featuredPosts[1]} catColor={catColor} small />
                      <FeaturedCard post={featuredPosts[2]} catColor={catColor} small />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Haber Listesi ─────────────────────────── */}
            {listPosts.length > 0 ? (
              <div className="bg-white shadow-sm">

                {/* Başlık */}
                <div className="flex items-center gap-2 px-4 py-3 border-b-2 border-gray-100">
                  <div className="w-1 h-5 flex-shrink-0" style={{ backgroundColor: catColor }} />
                  <h2 className="text-[13px] font-black text-gray-900 uppercase tracking-wider">
                    Tüm {category.name} Haberleri
                  </h2>
                </div>

                <div className="divide-y divide-gray-100">
                  {listPosts.map(post => (
                    <Link
                      key={post.slug}
                      href={`/haber/${post.slug}`}
                      className="flex gap-4 p-4 hover:bg-gray-50 transition-colors group"
                    >
                      {/* Görsel */}
                      {post.imageUrl && (
                        <div className="relative flex-shrink-0 overflow-hidden"
                          style={{ width: "160px", aspectRatio: "16/10" }}>
                          <Image
                            src={post.imageUrl}
                            alt={post.title}
                            fill
                            className="object-cover group-hover:scale-[1.04] transition-transform duration-500"
                            sizes="160px"
                          />
                        </div>
                      )}
                      {/* Metin */}
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <h3 className="text-[15px] font-black text-gray-900 leading-snug line-clamp-2 group-hover:text-[#c0001e] transition-colors mb-2">
                          {post.title}
                        </h3>
                        {post.excerpt && (
                          <p className="text-[12.5px] text-gray-500 line-clamp-2 leading-relaxed mb-2">
                            {post.excerpt}
                          </p>
                        )}
                        <div className="flex items-center gap-3 text-[11px] text-gray-400">
                          <time dateTime={post.publishedAt?.toISOString()}>
                            {formatDate(post.publishedAt)}
                          </time>
                          <span>·</span>
                          <span>{timeAgo(post.publishedAt)}</span>
                          {post.viewCount > 0 && (
                            <>
                              <span>·</span>
                              <span>{post.viewCount.toLocaleString("tr-TR")} okuma</span>
                            </>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Daha fazla yükle (şimdilik statik) */}
                <div className="p-4 bg-gray-50 border-t border-gray-100">
                  <button className="w-full py-2.5 bg-white border border-gray-300 text-gray-700 text-[12px] font-bold hover:bg-gray-100 transition-colors">
                    DAHA FAZLA HABER YÜKLE
                  </button>
                </div>
              </div>
            ) : (
              /* Haber yoksa */
              <div className="bg-white shadow-sm p-12 text-center">
                <p className="text-gray-400 text-[14px]">Bu kategoride henüz haber bulunmuyor.</p>
                <Link href="/" className="mt-4 inline-block text-[12px] font-bold text-[#c0001e] hover:underline">
                  Ana Sayfaya Dön
                </Link>
              </div>
            )}
          </div>

          {/* ════════ SAĞ — Sticky Sidebar (34%) ══════════ */}
          <aside
            className="hidden lg:block w-[300px] flex-shrink-0"
            style={{ alignSelf: "flex-start", position: "sticky", top: "8px" }}
          >
            <ArticleSidebar posts={sidebarPosts as any} />
          </aside>
        </div>
      </div>
    </div>
  );
}

/* ── Featured Card Bileşeni ────────────────────────────── */
type FeaturedPost = {
  id: number; title: string; slug: string; excerpt: string | null;
  imageUrl: string | null; publishedAt: Date | null;
  category: { name: string; slug: string; color: string | null };
};

function FeaturedCard({
  post, catColor, large = false, small = false,
}: {
  post: FeaturedPost; catColor: string; large?: boolean; small?: boolean;
}) {
  const aspectRatio = large ? "16/8" : small ? "4/3" : "16/10";
  const titleSize   = large ? "text-[18px]" : small ? "text-[12.5px]" : "text-[14px]";

  return (
    <Link
      href={`/haber/${post.slug}`}
      className="group block bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Görsel */}
      {post.imageUrl && (
        <div className="relative overflow-hidden" style={{ aspectRatio }}>
          <Image
            src={post.imageUrl}
            alt={post.title}
            fill
            className="object-cover group-hover:scale-[1.04] transition-transform duration-500"
            sizes="600px"
            unoptimized
            priority={large}
          />
          {/* Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          {/* Kategori */}
          <span
            className="absolute top-2 left-2 text-[9px] font-black uppercase tracking-widest text-white px-2 py-0.5"
            style={{ backgroundColor: catColor }}
          >
            {post.category.name}
          </span>
        </div>
      )}
      {/* Metin */}
      <div className="p-3">
        <h2 className={`${titleSize} font-black text-gray-900 leading-snug group-hover:text-[#c0001e] transition-colors ${large ? "line-clamp-3" : "line-clamp-2"}`}>
          {post.title}
        </h2>
        {large && post.excerpt && (
          <p className="text-[12px] text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
            {post.excerpt}
          </p>
        )}
        <time className="block mt-2 text-[10.5px] text-gray-400 font-medium">
          {post.publishedAt?.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}
        </time>
      </div>
    </Link>
  );
}
