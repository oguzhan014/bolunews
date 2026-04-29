/**
 * app/api/admin/posts/search/route.ts
 * Haber arama — PostPickerModal için
 * GET ?q=<query>&categorySlug=<slug>&status=PUBLISHED,DRAFT&limit=20
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const sp           = req.nextUrl.searchParams;
  const q            = sp.get("q")            ?? "";
  const categorySlug = sp.get("categorySlug") ?? "";
  const statusParam  = sp.get("status")       ?? "PUBLISHED";
  const limit        = Math.min(parseInt(sp.get("limit") ?? "20"), 50);

  const statuses = statusParam.split(",").filter(Boolean) as any[];

  const posts = await prisma.newsPost.findMany({
    where: {
      deletedAt: null,
      ...(statuses.length ? { status: { in: statuses } } : {}),
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
    },
    orderBy: { publishedAt: "desc" },
    take:    limit,
    select: {
      id:          true,
      title:       true,
      slug:        true,
      imageUrl:    true,
      status:      true,
      publishedAt: true,
      category:    { select: { name: true, slug: true } },
    },
  });

  return NextResponse.json({ posts });
}
