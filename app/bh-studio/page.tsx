import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
  Newspaper, FolderOpen, Heart, Zap,
  Eye, Plus, TrendingUp, Clock, MessageSquare, Trash2, BarChart2,
} from "lucide-react";
import { DashboardCharts } from "@/components/admin/dashboard-charts";

export const metadata = { title: "Dashboard" };

/* ── Stat Card ─────────────────────────────────────────── */
function StatCard({ icon, label, value, sub, color, href, badge }: {
  icon: React.ReactNode; label: string; value: string | number;
  sub?: string; color: string; href?: string; badge?: number;
}) {
  const inner = (
    <div className="bg-white border border-gray-200 p-5 hover:shadow-md transition-shadow group relative overflow-hidden">
      {badge != null && badge > 0 && (
        <span className="absolute top-3 right-3 min-w-[20px] h-5 bg-red-600 text-white text-[10px] font-black rounded-full flex items-center justify-center px-1.5">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
          <span style={{ color }}>{icon}</span>
        </div>
        {href && !badge && (
          <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#c0001e] transition-colors uppercase tracking-wide">
            Görüntüle →
          </span>
        )}
      </div>
      <p className="text-[30px] font-black text-gray-900 leading-none mb-1">{value}</p>
      <p className="text-[12px] font-semibold text-gray-600">{label}</p>
      {sub && <p className="text-[11px] text-gray-400 mt-1">{sub}</p>}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

/* ── Dashboard Sayfası ──────────────────────────────────── */
export default async function DashboardPage() {
  // Son 7 günün her günü için tarih dizisi
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [
    totalPublished,
    totalDraft,
    totalCategories,
    totalObituaries,
    totalBreaking,
    totalTrash,
    topPost,
    top5Posts,
    recentPosts,
    weeklyCount,
    pendingComments,
    dailyCounts,
  ] = await Promise.all([
    prisma.newsPost.count({ where: { status: "PUBLISHED", deletedAt: null } }),
    prisma.newsPost.count({ where: { status: "DRAFT", deletedAt: null } }),
    prisma.category.count({ where: { isActive: true } }),
    prisma.obituary.count({ where: { isActive: true } }),
    prisma.newsPost.count({ where: { isTicker: true, status: "PUBLISHED", deletedAt: null } }),
    prisma.newsPost.count({ where: { deletedAt: { not: null } } }),
    prisma.newsPost.findFirst({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { viewCount: "desc" },
      select: { title: true, slug: true, viewCount: true, category: { select: { name: true } } },
    }),
    // En çok okunan top 5
    prisma.newsPost.findMany({
      where: { status: "PUBLISHED", deletedAt: null },
      orderBy: { viewCount: "desc" },
      take: 5,
      select: { id: true, title: true, slug: true, viewCount: true, category: { select: { name: true, color: true } } },
    }),
    prisma.newsPost.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true, title: true, slug: true, status: true, createdAt: true,
        category: { select: { name: true, color: true } },
      },
    }),
    prisma.newsPost.count({
      where: {
        deletedAt: null,
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    }),
    prisma.comment.count({ where: { isApproved: false } }),
    // Her gün için haber sayısı (7 adet paralel sorgu)
    Promise.all(
      last7Days.map((day) => {
        const nextDay = new Date(day);
        nextDay.setDate(nextDay.getDate() + 1);
        return prisma.newsPost.count({
          where: {
            deletedAt: null,
            createdAt: { gte: day, lt: nextDay },
          },
        });
      })
    ),
  ]);

  const stats = [
    { icon: <Newspaper size={20} />, label: "Yayınlanan Haber", value: totalPublished, sub: `${totalDraft} taslak`, color: "#c0001e", href: "/bh-studio/haberler" },
    { icon: <TrendingUp size={20} />, label: "Bu Hafta Eklenen", value: weeklyCount, sub: "Son 7 gün", color: "#2563eb", href: "/bh-studio/haberler" },
    { icon: <FolderOpen size={20} />, label: "Aktif Kategori", value: totalCategories, sub: "Nav menüsünde görünür", color: "#059669", href: "/bh-studio/kategoriler" },
    { icon: <Zap size={20} />, label: "Son Dakika Haberi", value: totalBreaking, sub: "Ticker'da yayında", color: "#d97706", href: "/bh-studio/haberler" },
    { icon: <Heart size={20} />, label: "Aktif Vefat İlanı", value: totalObituaries, color: "#6b7280", href: "/bh-studio/vefat-ilanlari" },
    { icon: <Eye size={20} />, label: "En Çok Okunan", value: topPost?.viewCount.toLocaleString("tr-TR") ?? "—", sub: topPost ? `${topPost.title.substring(0, 40)}…` : "", color: "#7c3aed", href: topPost ? `/haber/${topPost.slug}` : undefined },
    { icon: <MessageSquare size={20} />, label: "Bekleyen Yorum", value: pendingComments, sub: "Onay bekliyor", color: "#db2777", href: "/bh-studio/yorumlar", badge: pendingComments },
    { icon: <Trash2 size={20} />, label: "Çöp Kutusunda", value: totalTrash, sub: "Silinmiş haberler", color: "#374151", href: "/bh-studio/cop-kutusu", badge: totalTrash },
  ];

  // Grafik verilerini hazırla
  const chartData = last7Days.map((day, i) => ({
    label: day.toLocaleDateString("tr-TR", { weekday: "short", day: "numeric" }),
    count: dailyCounts[i],
  }));

  return (
    <div className="space-y-6 max-w-6xl">

      {/* Üst Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-black text-gray-900 leading-none">Dashboard</h1>
          <p className="text-[12px] text-gray-500 mt-1">
            {new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <Link
          href="/bh-studio/haberler/yeni"
          className="flex items-center gap-2 px-4 py-2.5 bg-[#c0001e] text-white text-[12px] font-black uppercase tracking-wide hover:bg-[#a00019] transition-colors"
        >
          <Plus size={15} />
          Yeni Haber Ekle
        </Link>
      </div>

      {/* İstatistik Kartları */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Grafikler */}
      <DashboardCharts
        chartData={chartData}
        top5Posts={top5Posts.map(p => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          viewCount: p.viewCount,
          category: p.category,
        }))}
      />

      {/* Son Haberler */}
      <div className="bg-white border border-gray-200">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 bg-[#c0001e]" />
            <h2 className="text-[13px] font-black text-gray-900 uppercase tracking-wide">Son Eklenen Haberler</h2>
          </div>
          <Link href="/bh-studio/haberler" className="text-[11px] font-bold text-[#c0001e] hover:underline uppercase tracking-wide">
            Tümünü Gör →
          </Link>
        </div>

        <div className="divide-y divide-gray-50">
          {recentPosts.map(post => (
            <div key={post.id} className="flex items-center gap-4 px-5 py-3 hover:bg-gray-50 transition-colors">
              <span
                className="flex-shrink-0 text-[9px] font-black uppercase tracking-wider text-white px-2 py-0.5 whitespace-nowrap"
                style={{ backgroundColor: post.category.color ?? "#c0001e" }}
              >
                {post.category.name}
              </span>
              <span className="flex-1 text-[13px] font-semibold text-gray-800 truncate">{post.title}</span>
              <span className={`flex-shrink-0 text-[10px] font-bold px-2 py-0.5 uppercase ${
                post.status === "PUBLISHED" ? "bg-green-50 text-green-700"
                  : post.status === "DRAFT" ? "bg-yellow-50 text-yellow-700"
                  : "bg-gray-100 text-gray-500"
              }`}>
                {post.status === "PUBLISHED" ? "Yayında" : post.status === "DRAFT" ? "Taslak" : "Arşiv"}
              </span>
              <span className="flex-shrink-0 flex items-center gap-1 text-[11px] text-gray-400">
                <Clock size={11} />
                {post.createdAt.toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
              </span>
              <div className="flex-shrink-0 flex items-center gap-2">
                <Link href={`/bh-studio/haberler/${post.id}`} className="text-[11px] font-bold text-gray-500 hover:text-[#c0001e] transition-colors">
                  Düzenle
                </Link>
                <a href={`/haber/${post.slug}`} target="_blank" rel="noopener" className="text-[11px] font-bold text-gray-400 hover:text-blue-600 transition-colors">
                  Önizle
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hızlı Erişim */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Yeni Haber Ekle",          href: "/bh-studio/haberler/yeni",   color: "#c0001e" },
          { label: "Kategorileri Yönet",        href: "/bh-studio/kategoriler",      color: "#2563eb" },
          { label: "Vefat İlanı Ekle",          href: "/bh-studio/vefat-ilanlari",   color: "#6b7280" },
          { label: "Site Ayarlarını Güncelle",  href: "/bh-studio/ayarlar",          color: "#059669" },
        ].map(q => (
          <Link
            key={q.label}
            href={q.href}
            className="bg-white border border-gray-200 px-4 py-3.5 text-[12px] font-bold text-gray-700 hover:border-gray-400 hover:text-gray-900 transition-all flex items-center justify-between group"
          >
            <span>{q.label}</span>
            <span className="text-gray-300 group-hover:text-gray-500 transition-colors">→</span>
          </Link>
        ))}
      </div>

    </div>
  );
}
