import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Bureau',
    short_name: 'Bureau',
    description: 'Free UK money calculators and tools.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FDF7EA',
    theme_color: '#F7F6F5',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
