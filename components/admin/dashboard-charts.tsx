"use client";

import Link from "next/link";
import { Eye, BarChart2 } from "lucide-react";

interface ChartDay {
  label: string;
  count: number;
}

interface Top5Post {
  id: number;
  title: string;
  slug: string;
  viewCount: number;
  category: { name: string; color: string | null };
}

export function DashboardCharts({
  chartData,
  top5Posts,
}: {
  chartData: ChartDay[];
  top5Posts: Top5Post[];
}) {
  const maxCount = Math.max(...chartData.map(d => d.count), 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* 7 Günlük Haber Grafiği */}
      <div className="bg-white border border-gray-200 p-5">
        <div className="flex items-center gap-2 mb-5">
          <BarChart2 size={16} className="text-[#c0001e]" />
          <h3 className="text-[13px] font-black text-gray-900 uppercase tracking-wide">Son 7 Gün — Haber Sayısı</h3>
        </div>

        <div className="flex items-end gap-2 h-36">
          {chartData.map((day, i) => {
            const pct = maxCount === 0 ? 0 : (day.count / maxCount) * 100;
            const isToday = i === chartData.length - 1;
            return (
              <div key={day.label} className="flex flex-col items-center flex-1 gap-1.5">
                <span className="text-[11px] font-black text-gray-700">
                  {day.count > 0 ? day.count : ""}
                </span>
                <div className="w-full relative" style={{ height: "96px" }}>
                  <div
                    className={`absolute bottom-0 left-0 right-0 transition-all duration-700 rounded-sm ${
                      isToday ? "bg-[#c0001e]" : "bg-gray-200 hover:bg-gray-300"
                    }`}
                    style={{ height: `${Math.max(pct, day.count > 0 ? 6 : 0)}%` }}
                  />
                </div>
                <span className="text-[9px] font-bold text-gray-500 uppercase whitespace-nowrap">{day.label}</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 bg-[#c0001e]" />
            <span className="text-[10px] text-gray-500 font-bold">Bugün</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 bg-gray-200" />
            <span className="text-[10px] text-gray-500 font-bold">Önceki günler</span>
          </div>
        </div>
      </div>

      {/* En Çok Okunan Top 5 */}
      <div className="bg-white border border-gray-200 p-5">
        <div className="flex items-center gap-2 mb-5">
          <Eye size={16} className="text-[#c0001e]" />
          <h3 className="text-[13px] font-black text-gray-900 uppercase tracking-wide">En Çok Okunan — Top 5</h3>
        </div>

        {top5Posts.length > 0 ? (
          <div className="space-y-3">
            {top5Posts.map((post, index) => {
              const maxViews = top5Posts[0]?.viewCount || 1;
              const pct = (post.viewCount / maxViews) * 100;

              return (
                <div key={post.id} className="flex items-start gap-3">
                  <span className={`flex-shrink-0 w-6 h-6 flex items-center justify-center text-[11px] font-black rounded-full ${
                    index === 0 ? "bg-[#c0001e] text-white" : "bg-gray-100 text-gray-600"
                  }`}>
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/haber/${post.slug}`}
                      target="_blank"
                      className="text-[12.5px] font-bold text-gray-800 hover:text-[#c0001e] transition-colors line-clamp-1"
                    >
                      {post.title}
                    </Link>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className="text-[9px] font-black uppercase tracking-wider text-white px-1.5 py-0.5"
                        style={{ backgroundColor: post.category.color ?? "#c0001e" }}
                      >
                        {post.category.name}
                      </span>
                      <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#c0001e] rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="flex-shrink-0 text-[10px] font-bold text-gray-500 flex items-center gap-0.5">
                        <Eye size={9} />
                        {post.viewCount.toLocaleString("tr-TR")}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="h-36 flex items-center justify-center text-gray-400 text-sm">
            Henüz okunma verisi bulunmuyor.
          </div>
        )}
      </div>

    </div>
  );
}
