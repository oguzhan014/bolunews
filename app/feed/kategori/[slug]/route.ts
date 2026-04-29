/**
 * app/feed/kategori/[slug]/route.ts
 * Kategoriye özel RSS 2.0 Feed
 * Örn: /feed/kategori/gundem → Gündem kategorisinin tüm haberleri
 */

import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export const revalidate = 300;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .substring(0, 500);
}

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/feed/kategori/[slug]">
) {
  const { slug } = await ctx.params;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://boluhaber.com.tr";

  // Kategoriyi bul
  const category = await prisma.category.findUnique({
    where: { slug, isActive: true },
    select: { id: true, name: true, slug: true },
  });

  if (!category) {
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?><error>Kategori bulunamadı</error>`,
      { status: 404, headers: { "Content-Type": "application/xml" } }
    );
  }

  const posts = await prisma.newsPost.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      categoryId: category.id,
    },
    orderBy: { publishedAt: "desc" },
    take: 30,
    select: {
      title:       true,
      slug:        true,
      excerpt:     true,
      content:     true,
      imageUrl:    true,
      publishedAt: true,
      updatedAt:   true,
      author:      { select: { name: true } },
    },
  });

  const buildDate = new Date().toUTCString();
  const feedUrl  = `${baseUrl}/feed/kategori/${slug}`;
  const catUrl   = `${baseUrl}/${slug}`;

  const items = posts
    .map((post) => {
      const url       = `${baseUrl}/haber/${post.slug}`;
      const pubDate   = (post.publishedAt ?? post.updatedAt).toUTCString();
      const description = post.excerpt
        ? escapeXml(post.excerpt)
        : escapeXml(stripHtml(post.content));

      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${description}</description>
      <category>${escapeXml(category.name)}</category>
      <author>${escapeXml(post.author.name ?? "Bolu Haber")}</author>${
        post.imageUrl
          ? `\n      <enclosure url="${escapeXml(post.imageUrl)}" type="image/jpeg" length="0" />`
          : ""
      }
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Bolu Haber — ${escapeXml(category.name)}</title>
    <link>${catUrl}</link>
    <description>Bolu Haber ${escapeXml(category.name)} kategorisindeki son dakika haberleri.</description>
    <language>tr-TR</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
    <managingEditor>bilgi@boluhaber.com.tr (Bolu Haber)</managingEditor>
    <copyright>© ${new Date().getFullYear()} Bolu Haber - Tüm hakları saklıdır.</copyright>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
