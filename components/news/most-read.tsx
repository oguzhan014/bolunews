import Link from "next/link";

interface MostReadProps {
  news: Array<{
    id: number;
    title: string;
    slug: string;
    viewCount?: number;
    category: { name: string; slug: string };
  }>;
}

export function MostRead({ news = [] }: MostReadProps) {
  const DEMO = [
    { id: 1, title: "Bolu'da konut fiyatları rekor kırdı, uzmanlar uyarıyor", slug: "bolu-konut-rekor", category: { name: "Ekonomi", slug: "ekonomi" } },
    { id: 2, title: "Gerede'de fabrika yangını: İşçiler tahliye edildi", slug: "gerede-fabrika-yangin", category: { name: "Bolu", slug: "bolu" } },
    { id: 3, title: "Boluspor yeni transferini KAP'a bildirdi", slug: "boluspor-transfer", category: { name: "Spor", slug: "spor" } },
    { id: 4, title: "Bolu'nun tarihi çarşısı restore edilecek", slug: "bolu-carsisi-restore", category: { name: "Bolu", slug: "bolu" } },
    { id: 5, title: "Mudurnu'da doğal yaşam alanı projesi onaylandı", slug: "mudurnu-dogal-yasam", category: { name: "Gündem", slug: "gundem" } },
  ];

  const items = news.length > 0 ? news : DEMO;

  return (
    <div className="bg-white border border-gray-200" id="most-read-widget">
      {/* Başlık */}
      <div className="bg-gray-900 text-white text-[11px] font-black uppercase tracking-widest text-center py-2 px-3">
        En Çok Okunanlar
      </div>
      <div className="divide-y divide-gray-100">
        {items.slice(0, 5).map((item, idx) => (
          <Link
            key={item.id}
            href={`/haber/${item.slug}`}
            className="flex items-start gap-3 p-3 group hover:bg-gray-50 transition-colors"
            id={`most-read-${idx + 1}`}
          >
            {/* Numara */}
            <span className="rank-badge flex-shrink-0">{idx + 1}</span>
            {/* İçerik */}
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-gray-800 leading-snug line-clamp-2 group-hover:text-[#c0001e] transition-colors font-heading">
                {item.title}
              </p>
              <span className="text-[10px] text-[#c0001e] font-semibold mt-0.5 block">
                {item.category.name}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
