/**
 * app/api/admin/settings/route.ts
 * GET + PUT — SiteSetting Singleton (id=1)
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

async function checkAuth() {
  const session = await auth();
  if (!session?.user) return null;
  const role = (session.user as any).role;
  return role === "ADMIN" ? session : null; // Sadece ADMIN değiştirebilir
}

const settingsSchema = z.object({
  siteName:        z.string().min(1).optional(),
  siteTagline:     z.string().optional().nullable(),
  siteDescription: z.string().optional().nullable(),
  logoUrl:         z.string().optional().nullable(),
  faviconUrl:      z.string().optional().nullable(),
  contactEmail:    z.string().optional().nullable(),
  phoneNumber:     z.string().optional().nullable(),
  address:         z.string().optional().nullable(),
  facebookUrl:     z.string().optional().nullable(),
  twitterUrl:      z.string().optional().nullable(),
  instagramUrl:    z.string().optional().nullable(),
  youtubeUrl:      z.string().optional().nullable(),
  whatsappUrl:     z.string().optional().nullable(),
  metaKeywords:    z.string().optional().nullable(),
  footerText:      z.string().optional().nullable(),
  showTicker:      z.boolean().optional(),
  showEconomyBar:  z.boolean().optional(),
  showWeatherBar:  z.boolean().optional(),
  showObituary:    z.boolean().optional(),
  showPharmacy:    z.boolean().optional(),
});

/* ── GET ─────────────────────────────────────────────── */
export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const settings = await prisma.siteSetting.upsert({
    where:  { id: 1 },
    update: {},
    create: { id: 1, siteName: "Bolu Haber", siteTagline: "Bolu'nun Haber Merkezi" },
  });

  return NextResponse.json({ settings });
}

/* ── PUT ─────────────────────────────────────────────── */
export async function PUT(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const parsed = settingsSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const settings = await prisma.siteSetting.upsert({
    where:  { id: 1 },
    update: parsed.data,
    create: { id: 1, ...parsed.data },
  });

  return NextResponse.json({ settings });
}
