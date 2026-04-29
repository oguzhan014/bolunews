import { NewsCardList, NewsCardProps } from "./news-card";

interface MixedNewsFlowProps {
  news: NewsCardProps[];
}

export function MixedNewsFlow({ news }: MixedNewsFlowProps) {
  if (!news || news.length === 0) return null;

  return (
    <div className="bg-white border border-gray-200 mt-4 overflow-hidden" id="mixed-news-flow">
      {/* Başlık */}
      <div className="bg-gray-900 text-white px-4 py-2.5 flex items-center justify-between">
        <h2 className="text-[14px] font-black uppercase tracking-wider">
          Tüm Haberler & Karışık Akış
        </h2>
        <span className="text-[10px] font-medium text-white/50 italic">En güncelden eskiye</span>
      </div>

      <div className="divide-y divide-gray-100 p-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1">
          {news.map((item) => (
            <div key={item.slug} className="px-3">
              <NewsCardList {...item} />
            </div>
          ))}
        </div>
      </div>

      {/* "Daha Fazla" Butonu — şimdilik statik */}
      <div className="p-4 bg-gray-50 border-t border-gray-100">
        <button className="w-full py-2.5 bg-white border border-gray-300 text-gray-700 text-[12px] font-bold rounded-lg hover:bg-gray-100 hover:border-gray-400 transition-all shadow-sm">
          DAHA FAZLA HABER YÜKLE
        </button>
      </div>
    </div>
  );
}
