/**
 * lib/site-data.ts
 * Sunucu taraflı veri çekme fonksiyonları — kategoriler, ticker, site ayarları.
 * Tüm Server Component'lar buradan import eder.
 */
import { prisma } from "./prisma";

/* ── 1. Nav Kategorileri (aktif, sıralı) ─────────────── */
export async function getNavCategories() {
  try {
    return await prisma.category.findMany({
      where:   { isActive: true, parentId: null },
      orderBy: { order: "asc" },
      select:  { id: true, name: true, slug: true, color: true },
    });
  } catch {
    return [];
  }
}

/* ── 2. Son Dakika Haberleri (ticker için) ───────────── */
export async function getBreakingNews() {
  try {
    return await prisma.newsPost.findMany({
      where:   { isTicker: true, status: "PUBLISHED", deletedAt: null },
      orderBy: { publishedAt: "desc" },
      take:    8,
      select:  { id: true, title: true, slug: true },
    });
  } catch {
    return [];
  }
}

/* ── 3. Site Ayarları (singleton) ───────────────────── */
export async function getSiteSettings() {
  try {
    return await prisma.siteSetting.findUnique({ where: { id: 1 } });
  } catch {
    return null;
  }
}
