import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Clock, Eye, ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const author = await prisma.user.findUnique({
    where: { id: parseInt(params.id) },
    select: { name: true, bio: true }
  });

  if (!author) return { title: "Yazar Bulunamadı" };

  return {
    title: `${author.name} | Bolu Haber`,
    description: author.bio || `${author.name} adlı yazarın Bolu Haber'deki tüm yazıları.`,
  };
}

export default async function AuthorPage({ params, searchParams }: { params: { id: string }, searchParams: { page?: string } }) {
  const authorId = parseInt(params.id);
  if (isNaN(authorId)) notFound();

  const author = await prisma.user.findUnique({
    where: { id: authorId },
    select: { name: true, bio: true, avatarUrl: true, role: true }
  });

  if (!author || author.role === "USER") notFound();

  const page = parseInt(searchParams.page || "1");
  const take = 12;
  const skip = (page - 1) * take;

  const [posts, totalCount] = await Promise.all([
    prisma.newsPost.findMany({
      where: { authorId, status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      skip,
      take,
      include: {
        category: { select: { name: true, slug: true, color: true } }
      }
    }),
    prisma.newsPost.count({ where: { authorId, status: "PUBLISHED" } })
  ]);

  const totalPages = Math.ceil(totalCount / take);

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-gray-50 py-10">
        <div className="max-w-[1010px] mx-auto px-4">
          
          {/* Yazar Profili Kutu */}
          <div className="bg-white border border-gray-200 p-8 flex flex-col md:flex-row items-center gap-6 mb-10">
            <div className="w-32 h-32 relative rounded-full overflow-hidden border-4 border-gray-100 flex-shrink-0 bg-gray-100">
              {author.avatarUrl ? (
                <Image src={author.avatarUrl} alt={author.name} fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#c0001e] text-white text-5xl font-black">
                  {author.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="text-center md:text-left flex-1">
              <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tight">{author.name}</h1>
              <span className="inline-block mt-2 px-3 py-1 bg-gray-100 text-gray-600 text-[11px] font-bold uppercase tracking-widest rounded-full">
                {author.role === "ADMIN" ? "Yönetici" : author.role === "EDITOR" ? "Editör" : "Yazar / Muhabir"}
              </span>
              <p className="text-[14px] text-gray-600 mt-4 leading-relaxed max-w-2xl">
                {author.bio || `${author.name}, Bolu Haber platformunda güncel haberler ve köşe yazıları kaleme almaktadır.`}
              </p>
            </div>
            <div className="hidden md:flex flex-col items-center justify-center p-6 bg-gray-50 border border-gray-100 min-w-[150px]">
              <span className="text-4xl font-black text-[#c0001e]">{totalCount}</span>
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mt-1">Haber</span>
            </div>
          </div>

          {/* Haber Listesi */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-2 h-6 bg-[#c0001e]" />
            <h2 className="text-[18px] font-black text-gray-900 uppercase">Yazarın Haberleri</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {posts.map(post => (
              <article key={post.id} className="bg-white border border-gray-200 group flex flex-col">
                <Link href={`/haber/${post.slug}`} className="block relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={post.imageUrl || "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80"}
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 left-2">
                    <span 
                      className="text-[10px] font-black uppercase tracking-widest text-white px-2 py-1"
                      style={{ backgroundColor: post.category.color || "#c0001e" }}
                    >
                      {post.category.name}
                    </span>
                  </div>
                </Link>
                <div className="p-4 flex flex-col flex-1">
                  <Link href={`/haber/${post.slug}`}>
                    <h3 className="text-[16px] font-bold text-gray-900 leading-snug group-hover:text-[#c0001e] transition-colors line-clamp-3">
                      {post.title}
                    </h3>
                  </Link>
                  <div className="mt-auto pt-4 flex items-center justify-between text-[11px] font-medium text-gray-400">
                    <span className="flex items-center gap-1"><Clock size={12} /> {new Date(post.publishedAt || Date.now()).toLocaleDateString("tr-TR")}</span>
                    <span className="flex items-center gap-1"><Eye size={12} /> {post.viewCount}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, i) => {
                const p = i + 1;
                return (
                  <Link
                    key={p}
                    href={`/yazar/${authorId}?page=${p}`}
                    className={`w-10 h-10 flex items-center justify-center text-[13px] font-bold transition-colors border ${
                      p === page 
                        ? "bg-[#c0001e] text-white border-[#c0001e]" 
                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {p}
                  </Link>
                );
              })}
            </div>
          )}

          {posts.length === 0 && (
            <div className="text-center py-20 text-gray-500 text-[14px]">
              Bu yazar henüz bir haber yayınlamamış.
            </div>
          )}

        </div>
      </main>
      <SiteFooter />
    </>
  );
}
