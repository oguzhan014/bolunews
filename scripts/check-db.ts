import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) } as any);

  const posts = await (prisma as any).newsPost.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true, title: true, category: { select: { slug: true } } },
    orderBy: { publishedAt: "desc" },
  });

  console.log("📰 DB'deki PUBLISHED haberler:");
  posts.forEach((p: any) => console.log(`  [${p.category.slug}] ${p.slug}`));
  console.log(`\nToplam: ${posts.length} haber`);

  await prisma.$disconnect();
  await pool.end();
}

main().catch(console.error);

