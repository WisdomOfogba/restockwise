import type { MetadataRoute } from 'next'

/**
 * Web app manifest, served by Next.js at /manifest.webmanifest and linked from every page.
 * Installability only: it does not make the prototype work offline (no service worker).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'RestockWise',
    short_name: 'RestockWise',
    description: 'Inventory and restock prototype for neighbourhood retailers. Sample data only.',
    start_url: '/home',
    scope: '/',
    display: 'standalone',
    background_color: '#F6F5F1', // bg.canvas
    theme_color: '#FFFFFF', // top app bar surface
    lang: 'en-NG',
    dir: 'ltr',
    categories: ['business', 'productivity'],
    prefer_related_applications: false,
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Record a sale', short_name: 'Sell', url: '/sell', icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
      { name: 'Restock list', short_name: 'Restock', url: '/restock?tab=list', icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] },
    ],
  }
}
