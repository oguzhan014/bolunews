import { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://boluhaber.com.tr'

  // Kategori yolları
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    select: { slug: true, updatedAt: true }
  })

  const categoryEntries: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${baseUrl}/${cat.slug}`,
    lastModified: cat.updatedAt,
    changeFrequency: 'daily',
    priority: 0.8,
  }))

  // Haber yolları
  const posts = await prisma.newsPost.findMany({
    where: { status: 'PUBLISHED', deletedAt: null },
    select: { slug: true, publishedAt: true, updatedAt: true }
  })

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${baseUrl}/haber/${post.slug}`,
    lastModified: post.updatedAt > (post.publishedAt || new Date()) ? post.updatedAt : (post.publishedAt || new Date()),
    changeFrequency: 'never',
    priority: 0.7,
  }))

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'always',
      priority: 1,
    },
    ...categoryEntries,
    ...postEntries,
  ]
}
