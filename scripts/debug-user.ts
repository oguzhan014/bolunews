import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const pool    = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma  = new PrismaClient({ adapter } as any);

async function check() {
  const email = "admin@boluhaber.com.tr";
  const pass = "boluadmin2024";
  
  const user = await prisma.user.findUnique({ where: { email } });
  
  if (!user) {
    console.log("❌ Kullanıcı bulunamadı!");
    return;
  }
  
  console.log("✅ Kullanıcı bulundu:");
  console.log("   ID   :", user.id);
  console.log("   Email:", user.email);
  console.log("   Rol  :", user.role);
  console.log("   Hash :", user.password?.substring(0, 10) + "...");
  
  const match = await bcrypt.compare(pass, user.password || "");
  console.log("🔑 Şifre Eşleşmesi:", match ? "BAŞARILI" : "BAŞARISIZ");
}

check().finally(() => prisma.$disconnect());
