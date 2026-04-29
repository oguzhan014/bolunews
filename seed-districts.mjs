import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const districts = [
    { name: 'Merkez', slug: 'merkez', description: 'Bolu Merkez haberleri' },
    { name: 'Gerede', slug: 'gerede', description: 'Gerede haberleri' },
    { name: 'Mengen', slug: 'mengen', description: 'Mengen haberleri' },
    { name: 'Mudurnu', slug: 'mudurnu', description: 'Mudurnu haberleri' },
    { name: 'Göynük', slug: 'goynuk', description: 'Göynük haberleri' },
    { name: 'Yeniçağa', slug: 'yenicaga', description: 'Yeniçağa haberleri' },
    { name: 'Dörtdivan', slug: 'dortdivan', description: 'Dörtdivan haberleri' },
    { name: 'Seben', slug: 'seben', description: 'Seben haberleri' },
    { name: 'Kıbrıscık', slug: 'kibriscik', description: 'Kıbrıscık haberleri' }
  ];
  for (const d of districts) {
    await prisma.category.upsert({
      where: { slug: d.slug },
      update: {},
      create: { name: d.name, slug: d.slug, description: d.description, color: '#c0001e', isActive: true }
    });
  }
  console.log('İlçeler eklendi!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
