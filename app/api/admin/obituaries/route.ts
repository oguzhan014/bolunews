/**
 * app/api/admin/obituaries/route.ts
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

const obituarySchema = z.object({
  name:            z.string().min(2, "Ad Soyad zorunludur"),
  deathDate:       z.string().min(1, "Vefat tarihi zorunludur"),
  funeralLocation: z.string().optional().nullable(),
  funeralTime:     z.string().optional().nullable(),
  description:     z.string().optional().nullable(),
  imageUrl:        z.string().optional().nullable(),
  district:        z.enum(["MERKEZ","GEREDE","MENGEN","MUDURNU","GOYNUK","YENICAGA","DORTDIVAN","SEBEN","KIBRISCIK"]),
  isActive:        z.boolean().default(true),
});

/* ── GET ─────────────────────────────────────────────── */
export async function GET(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const search   = searchParams.get("search") ?? "";
  const district = searchParams.get("district") ?? "";
  const page     = parseInt(searchParams.get("page") ?? "1");
  const limit    = 20;

  const where: any = {
    ...(search   ? { name: { contains: search, mode: "insensitive" } } : {}),
    ...(district ? { district } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.obituary.findMany({
      where,
      orderBy: { deathDate: "desc" },
      skip:    (page - 1) * limit,
      take:    limit,
    }),
    prisma.obituary.count({ where }),
  ]);

  return NextResponse.json({ items, total, page, pages: Math.ceil(total / limit) });
}

/* ── POST ────────────────────────────────────────────── */
export async function POST(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const parsed = obituarySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;
  const item = await prisma.obituary.create({
    data: {
      name:            data.name,
      deathDate:       new Date(data.deathDate),
      funeralLocation: data.funeralLocation ?? null,
      funeralTime:     data.funeralTime     ?? null,
      description:     data.description     ?? null,
      imageUrl:        data.imageUrl        ?? null,
      district:        data.district        as any,
      isActive:        data.isActive,
    },
  });
  return NextResponse.json({ item }, { status: 201 });
}
