/**
 * app/api/admin/upload/route.ts
 * Görsel yükleme — /public/uploads/ klasörüne kaydeder
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { v2 as cloudinary } from "cloudinary";

// Cloudinary config (sadece env varsa çalışır)
if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

async function checkAuth() {
  const session = await auth();
  if (!session?.user) return null;
  const role = (session.user as any).role;
  if (role !== "ADMIN" && role !== "EDITOR") return null;
  return session;
}

export async function POST(req: NextRequest) {
  const session = await checkAuth();
  if (!session) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const formData = await req.formData();
  const file     = formData.get("file") as File | null;

  if (!file) return NextResponse.json({ error: "Dosya bulunamadı" }, { status: 400 });

  /* Tip kontrolü */
  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowed.includes(file.type)) {
    return NextResponse.json({ error: "Sadece JPG, PNG, WEBP ve GIF desteklenir" }, { status: 400 });
  }

  /* 5MB limit */
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: "Dosya 5MB'dan büyük olamaz" }, { status: 400 });
  }

  const bytes  = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Eğer Cloudinary ayarları girilmişse oraya yükle (Canlı Ortam)
  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    try {
      const uploadResult = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: "bolunews" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(buffer);
      });
      return NextResponse.json({ url: (uploadResult as any).secure_url });
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      return NextResponse.json({ error: "Görsel buluta yüklenemedi" }, { status: 500 });
    }
  }

  // Cloudinary yoksa lokale yükle (Geliştirme Ortamı)
  /* Benzersiz dosya adı */
  const ext      = file.name.split(".").pop() ?? "jpg";
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const uploadDir = join(process.cwd(), "public", "uploads");
  const filepath  = join(uploadDir, filename);

  /* Klasörü oluştur */
  await mkdir(uploadDir, { recursive: true });
  await writeFile(filepath, buffer);

  return NextResponse.json({ url: `/uploads/${filename}` });
}
