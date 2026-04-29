/**
 * app/feed.xml/route.ts
 * RSS 2.0 Feed — Tüm yayınlanmış haberler
 * Google News, Feedly ve haber toplayıcılar için standart RSS 2.0 formatı
 * 
 * Google News uyumluluk gereksinimleri:
 * - <title> — Sitenin adı
 * - <link> — Sitenin URL'i
 * - <item> içinde <title>, <link>, <guid>, <pubDate>, <description> zorunlu
 */

import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// RSS, her request'te en güncel haberleri versin; 5 dakika CDN cache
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

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://boluhaber.com.tr";

  const posts = await prisma.newsPost.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
    },
    orderBy: { publishedAt: "desc" },
    take: 50,
    select: {
      title:       true,
      slug:        true,
      excerpt:     true,
      content:     true,
      imageUrl:    true,
      publishedAt: true,
      updatedAt:   true,
      category:    { select: { name: true } },
      author:      { select: { name: true } },
    },
  });

  const buildDate = new Date().toUTCString();

  const items = posts
    .map((post) => {
      const url        = `${baseUrl}/haber/${post.slug}`;
      const pubDate    = (post.publishedAt ?? post.updatedAt).toUTCString();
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
      <category>${escapeXml(post.category.name)}</category>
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
  xmlns:media="http://search.yahoo.com/mrss/"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Bolu Haber</title>
    <link>${baseUrl}</link>
    <description>Bolu ve ilçelerinden son dakika haberleri, gündem, ekonomi, spor ve daha fazlası.</description>
    <language>tr-TR</language>
    <lastBuildDate>${buildDate}</lastBuildDate>
    <managingEditor>bilgi@boluhaber.com.tr (Bolu Haber)</managingEditor>
    <copyright>© ${new Date().getFullYear()} Bolu Haber - Tüm hakları saklıdır.</copyright>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />
    <image>
      <url>${baseUrl}/logo.png</url>
      <title>Bolu Haber</title>
      <link>${baseUrl}</link>
    </image>
${items}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
