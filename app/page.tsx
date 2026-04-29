/**
 * app/page.tsx — Ana Sayfa (Server Component)
 * HomepageBlock DB'sine tam bağlı — Hibrit sabitleme dahil
 */

// Cache anasayfayı 60 saniyede bir günceller
export const revalidate = 60;

import { prisma } from "@/lib/prisma";
import { getNavCategories, getBreakingNews, getSiteSettings } from "@/lib/site-data";
import dynamic from "next/dynamic";
import { SiteHeader }    from "@/components/layout/site-header";
import { SiteFooter }    from "@/components/layout/site-footer";
import { HeroSlider }    from "@/components/news/hero-slider";
import { CookieConsent } from "@/components/ui/cookie-consent";

const SectionBlock = dynamic(() => import("@/components/news/section-block").then(mod => mod.SectionBlock));
const MixedNewsFlow = dynamic(() => import("@/components/news/mixed-news-flow").then(mod => mod.MixedNewsFlow));
const MostRead = dynamic(() => import("@/components/news/most-read").then(mod => mod.MostRead));

const NEWS_SELECT = {
  id: true, title: true, slug: true, excerpt: true,
  imageUrl: true, viewCount: true, publishedAt: true,
  category: { select: { name: true, slug: true, color: true } },
} as const;

function toCard(p: any) {
  return {
    id:          p.id,
    title:       p.title,
    slug:        p.slug,
    excerpt:     p.excerpt ?? undefined,
    imageUrl:    p.imageUrl ?? "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80",
    viewCount:   p.viewCount,
    publishedAt: p.publishedAt?.toISOString() ?? new Date().toISOString(),
    category: {
      name:  p.category.name,
      slug:  p.category.slug,
      color: p.category.color ?? "#c0001e",
    },
  };
}
function toCardProps(posts: any[]) { return posts.map(toCard); }

function parsePinned(raw: string | null): number[] {
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}

export default async function RootPage() {
  const [navCategories, breakingNews, siteSettings, homepageBlocks, mostReadNews, obituaries] =
    await Promise.all([
      getNavCategories(),
      getBreakingNews(),
      getSiteSettings(),
      prisma.homepageBlock.findMany({
        where:   { isActive: true },
        orderBy: { order: "asc" },
        include: {
          sidePost1: { select: { id: true, title: true, slug: true, excerpt: true, imageUrl: true, viewCount: true, publishedAt: true, category: { select: { name: true, slug: true, color: true } } } },
          sidePost2: { select: { id: true, title: true, slug: true, excerpt: true, imageUrl: true, viewCount: true, publishedAt: true, category: { select: { name: true, slug: true, color: true } } } },
        },
      }),
      prisma.newsPost.findMany({
        where:   { status: "PUBLISHED", deletedAt: null },
        orderBy: { viewCount: "desc" },
        take:    6,
        select:  NEWS_SELECT,
      }),
      prisma.obituary.findMany({
        where:   { isActive: true },
        orderBy: { deathDate: "desc" },
        take:    5,
        select:  { id: true, name: true, district: true, deathDate: true },
      }),
    ]);

  /* Fallback bloklar (DB boşsa) */
  const blocks = homepageBlocks.length > 0 ? homepageBlocks : [
    { id: "fb-slider", blockType: "slider",   title: "Son Haberler",      categorySlug: null, colorHex: "#c0001e", limit: 8, order: 0, pinnedPostIds: null, sidePost1: null, sidePost2: null, sidePost1Id: null, sidePost2Id: null },
    { id: "fb-bolu",   blockType: "category", title: "Bolu'dan Haberler", categorySlug: "bolu",    colorHex: "#c0001e", limit: 5, order: 1, pinnedPostIds: null, sidePost1: null, sidePost2: null, sidePost1Id: null, sidePost2Id: null },
    { id: "fb-gundem", blockType: "category", title: "Gündem",            categorySlug: "gundem",  colorHex: "#1e293b", limit: 4, order: 2, pinnedPostIds: null, sidePost1: null, sidePost2: null, sidePost1Id: null, sidePost2Id: null },
    { id: "fb-eko",    blockType: "category", title: "Ekonomi",           categorySlug: "ekonomi", colorHex: "#059669", limit: 5, order: 3, pinnedPostIds: null, sidePost1: null, sidePost2: null, sidePost1Id: null, sidePost2Id: null },
    { id: "fb-spor",   blockType: "category", title: "Spor",              categorySlug: "spor",    colorHex: "#2563eb", limit: 4, order: 4, pinnedPostIds: null, sidePost1: null, sidePost2: null, sidePost1Id: null, sidePost2Id: null },
  ];

  /* Her blok için hibrit haber listesi oluştur */
  const blockData = await Promise.all(blocks.map(async (block) => {
    const pinnedIds = parsePinned((block as any).pinnedPostIds ?? null);
    const slotsLeft = block.limit - pinnedIds.length;

    /* Sabitlenmiş haberleri çek (sıralı) */
    const pinnedPosts = pinnedIds.length > 0
      ? await prisma.newsPost.findMany({
          where:  { id: { in: pinnedIds }, deletedAt: null, status: "PUBLISHED" },
          select: NEWS_SELECT,
        }).then(posts => {
          // Orijinal sırayı koru
          const map = Object.fromEntries(posts.map(p => [p.id, p]));
          return pinnedIds.map(id => map[id]).filter(Boolean);
        })
      : [];

    /* Otomatik doldurma (pinned'de olmayanlar, kategoriden) */
    let autoPosts: any[] = [];
    if (slotsLeft > 0) {
      const where: any = {
        status:   "PUBLISHED",
        deletedAt: null,
        ...(block.categorySlug ? { category: { slug: block.categorySlug } } : {}),
        ...(pinnedIds.length > 0 ? { id: { notIn: pinnedIds } } : {}),
      };
      autoPosts = await prisma.newsPost.findMany({
        where,
        orderBy: { publishedAt: "desc" },
        take:    Math.max(slotsLeft, 2), // min 2 al
        select:  NEWS_SELECT,
      });
    }

    const allCards = toCardProps([...pinnedPosts, ...autoPosts]);

    /* Sağ panel kartları */
    const sideCards = [block.sidePost1, block.sidePost2]
      .filter(Boolean)
      .map(toCard);

    return { block, cards: allCards, sideCards };
  }));

  const mostRead = toCardProps(mostReadNews);

  /* Karışık akış */
  const mixed = await prisma.newsPost.findMany({
    where:   { status: "PUBLISHED", deletedAt: null },
    orderBy: { publishedAt: "desc" },
    take:    12,
    select:  NEWS_SELECT,
  }).then(toCardProps);

  return (
    <>
      <SiteHeader
        navCategories={navCategories}
        breakingNews={breakingNews}
        siteName={siteSettings?.siteName ?? "BOLU HABER"}
        siteTagline={siteSettings?.siteTagline ?? "Bolu'nun Haber Merkezi"}
      />

      <main className="bg-[#f5f5f7]">
        <div className="flex justify-center items-start">

          {/* Sol Reklam */}
          <div className="hidden xl:block w-[160px] flex-shrink-0 sticky top-4 self-start pt-4 px-2">
            <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col items-center justify-center p-2" style={{ height: "600px" }}>
              <span className="text-[9px] text-gray-300 font-bold uppercase tracking-widest mb-auto">REKLAM</span>
              <div className="flex-1 flex items-center justify-center w-full bg-gray-50 border border-dashed border-gray-200 rounded">
                <span className="text-[10px] text-gray-400">160×600</span>
              </div>
              <span className="text-[9px] text-gray-300 font-bold uppercase tracking-widest mt-auto">BOLU HABER</span>
            </div>
          </div>

          {/* Merkez İçerik */}
          <div className="flex-1 min-w-0 max-w-[1140px] pt-4">

            {/* Slider bloklar (sıraya göre) */}
            <div className="px-2 pb-1">
              {blockData.map(({ block, cards, sideCards }) => {
                if (block.blockType !== "slider") return null;
                return (
                  <div key={block.id} className="mb-4">
                    {cards.length > 0 ? (
                      <HeroSlider
                        news={cards as any}
                        sideNews={sideCards.length > 0 ? sideCards as any : undefined}
                      />
                    ) : (
                      <div className="h-64 bg-white border border-dashed border-gray-300 flex items-center justify-center text-gray-400">
                        Slider için yayında haber bulunamadı
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* İçerik + Sidebar */}
            <div className="px-2 pb-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-4">

                {/* Ana Sütun */}
                <div className="lg:col-span-8 space-y-6">
                  {blockData.map(({ block, cards }, index) => {
                    if (block.blockType === "slider") return null;

                    const variant: any =
                      block.blockType === "featured" ? "featured-list" :
                      index % 3 === 0 ? "featured-list" :
                      index % 3 === 1 ? "grid-4" :
                      "grid-2-list";

                    return (
                      <div key={block.id}>
                        <SectionBlock
                          title={block.title}
                          slug={block.categorySlug ?? block.id}
                          news={cards as any}
                          colorHex={block.colorHex}
                          variant={variant}
                        />
                        {index > 0 && index % 2 === 0 && (
                          <div className="mt-6 bg-white border border-gray-200 p-3 flex items-center justify-center h-[120px]">
                            <div className="w-full h-full bg-gray-50 border border-dashed border-gray-300 flex items-center justify-center">
                              <span className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">REKLAM ALANI — 728×90</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <MixedNewsFlow news={mixed as any} />
                </div>

                {/* Sidebar */}
                <aside className="lg:col-span-4 space-y-6">

                  {/* Hava Durumu */}
                  <div className="bg-gradient-to-br from-[#1a3a5c] to-[#2c5282] rounded-xl shadow-lg overflow-hidden text-white">
                    <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center bg-black/10">
                      <span className="text-[11px] font-black uppercase tracking-widest opacity-80">Bolu Hava Durumu</span>
                      <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">CANLI</span>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-5xl font-black mb-1 drop-shadow-md">14°<span className="text-2xl font-light opacity-60">C</span></div>
                          <div className="text-sm font-semibold flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                            Parçalı Bulutlu
                          </div>
                        </div>
                        <div className="text-6xl">⛅</div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-3 gap-2 text-center text-xs">
                        {[{ day: "Sal", icon: "🌤", temp: "16°" }, { day: "Çar", icon: "🌧", temp: "11°" }, { day: "Per", icon: "⛅", temp: "13°" }].map(d => (
                          <div key={d.day} className="bg-white/10 rounded-lg py-2">
                            <div className="text-[10px] opacity-70 font-semibold">{d.day}</div>
                            <div className="text-lg my-1">{d.icon}</div>
                            <div className="font-bold">{d.temp}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {mostRead.length > 0 && <MostRead news={mostRead as any} />}

                  {/* Sosyal Medya */}
                  <div className="bg-white border border-gray-200 overflow-hidden shadow-sm">
                    <div className="border-b border-gray-200 px-4 py-2.5 flex items-center gap-2">
                      <div className="w-0.5 h-4 bg-[#c0001e]" />
                      <h3 className="text-[11px] font-black text-gray-900 uppercase tracking-widest">Bizi Takip Edin</h3>
                    </div>
                    <div className="grid grid-cols-2">
                      {[
                        { n: "Facebook",  c: "14K", bg: "hover:bg-blue-600 hover:text-white text-blue-600" },
                        { n: "Instagram", c: "8.2K", bg: "hover:bg-pink-500 hover:text-white text-pink-500" },
                        { n: "Twitter",   c: "5.7K", bg: "hover:bg-sky-400 hover:text-white text-sky-500" },
                        { n: "YouTube",   c: "12K", bg: "hover:bg-red-600 hover:text-white text-red-600" },
                      ].map(s => (
                        <a key={s.n} href="#" className={`flex flex-col items-center justify-center py-5 border-r border-b border-gray-100 transition-all ${s.bg}`}>
                          <span className="text-sm font-black">{s.c}</span>
                          <span className="text-[10px] font-bold uppercase">{s.n}</span>
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Vefat İlanları */}
                  <div className="bg-white border border-gray-200 overflow-hidden shadow-sm">
                    <div className="bg-gray-900 px-4 py-3 flex justify-between items-center">
                      <h3 className="text-[12px] font-black text-white uppercase tracking-widest">Vefat İlanları</h3>
                      <span className="text-[10px] text-gray-400 font-bold">SON</span>
                    </div>
                    {obituaries.length === 0 ? (
                      <div className="p-4 text-center text-[12px] text-gray-400">İlan bulunmuyor</div>
                    ) : (
                      <div className="divide-y divide-gray-100">
                        {obituaries.map(o => (
                          <div key={o.id} className="p-3.5 hover:bg-gray-50 transition-colors">
                            <p className="text-[13px] font-bold text-gray-800">{o.name}</p>
                            <p className="text-[10px] text-gray-400 mt-1 uppercase font-semibold">
                              {o.district} • {o.deathDate.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                    <a href="/vefat-ilanlari" className="block py-3 bg-gray-50 text-center text-[11px] font-black text-[#c0001e] uppercase hover:bg-red-50 transition-colors border-t border-gray-100">Tüm İlanlar</a>
                  </div>

                  <div className="sticky top-20 self-start">
                    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm flex flex-col items-center">
                      <span className="text-[9px] text-gray-300 font-bold uppercase tracking-widest mb-2">REKLAM ALANI</span>
                      <div className="w-[300px] h-[250px] bg-gray-50 border border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                        <span className="text-[11px] text-gray-400">300×250</span>
                      </div>
                    </div>
                  </div>
                </aside>

              </div>
            </div>
          </div>

          {/* Sağ Reklam */}
          <div className="hidden xl:block w-[160px] flex-shrink-0 sticky top-4 self-start pt-4 px-2">
            <div className="w-full bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col items-center justify-center p-2" style={{ height: "600px" }}>
              <span className="text-[9px] text-gray-300 font-bold uppercase tracking-widest mb-auto">REKLAM</span>
              <div className="flex-1 flex items-center justify-center w-full bg-gray-50 border border-dashed border-gray-200 rounded">
                <span className="text-[10px] text-gray-400">160×600</span>
              </div>
              <span className="text-[9px] text-gray-300 font-bold uppercase tracking-widest mt-auto">BOLU HABER</span>
            </div>
          </div>

        </div>
      </main>

      <SiteFooter />
      <CookieConsent />
    </>
  );
}
