/**
 * scripts/create-admin.ts
 * Admin kullanıcı oluşturma scripti
 * Çalıştır: pnpm tsx scripts/create-admin.ts
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const pool    = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma  = new PrismaClient({ adapter } as any);

async function main() {
  const hash = await bcrypt.hash("boluadmin2024", 10);

  const user = await prisma.user.upsert({
    where:  { email: "admin@boluhaber.com.tr" },
    update: { role: "ADMIN", password: hash },
    create: {
      name:     "Bolu Haber Admin",
      email:    "admin@boluhaber.com.tr",
      password: hash,
      role:     "ADMIN",
    },
  });

  console.log("✅ Admin kullanıcı hazır:");
  console.log("   Email :", user.email);
  console.log("   Şifre : boluadmin2024");
  console.log("   Rol   :", user.role);
  console.log("");
  console.log("👉 Giriş: http://localhost:3000/giris");
}

main()
  .catch(e => { console.error("❌ Hata:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
