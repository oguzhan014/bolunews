import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://boluhaber.com.tr'
  
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/bh-studio/', '/api/admin/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
