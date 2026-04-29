import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Bolu Haber',
    short_name: 'Bolu Haber',
    description: 'Bolu\'nun en güncel ve tarafsız haber portalı',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#c0001e',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
      // You should eventually add proper PNG icons here for PWA (192x192, 512x512)
    ],
  }
}
