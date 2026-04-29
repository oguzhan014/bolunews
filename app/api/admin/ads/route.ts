/**
 * app/api/admin/ads/route.ts
 * GET (liste) + POST (oluştur)
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

async function checkAuth() {
  const session = await auth();
  if (!session?.user) return null;
  const role = (session.user as any).role;
  return role === "ADMIN" || role === "EDITOR" ? session : null;
}

const AD_POSITIONS = ["HEADER_BANNER","SIDEBAR_TOP","SIDEBAR_MID","IN_CONTENT","FOOTER_BANNER"] as const;

const adSchema = z.object({
  name:        z.string().min(1, "Reklam adı zorunlu"),
  position:    z.enum(AD_POSITIONS),
  imageUrl:    z.string().optional().nullable(),
  targetUrl:   z.string().optional().nullable(),
  codeSnippet: z.string().optional().nullable(),
  isActive:    z.boolean().default(true),
  startDate:   z.string().optional().nullable(),
  endDate:     z.string().optional().nullable(),
});

export async function GET() {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const ads = await prisma.advertisement.findMany({
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ ads });
}

export async function POST(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const parsed = adSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const d = parsed.data;
  const ad = await prisma.advertisement.create({
    data: {
      name:        d.name,
      position:    d.position as any,
      imageUrl:    d.imageUrl    ?? null,
      targetUrl:   d.targetUrl   ?? null,
      codeSnippet: d.codeSnippet ?? null,
      isActive:    d.isActive,
      startDate:   d.startDate ? new Date(d.startDate) : null,
      endDate:     d.endDate   ? new Date(d.endDate)   : null,
    },
  });
  return NextResponse.json({ ad }, { status: 201 });
}
