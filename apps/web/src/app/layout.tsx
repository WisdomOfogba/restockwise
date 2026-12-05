import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import './globals.css'
import { INSTALL_CAPTURE_SCRIPT } from '@/lib/install-script'

export const metadata: Metadata = {
  title: 'RestockWise — prototype',
  description: 'Design prototype of the RestockWise retailer app. Sample data only.',
  robots: { index: false, follow: false },
  applicationName: 'RestockWise',
  appleWebApp: { capable: true, title: 'RestockWise', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
  // Exposes env(safe-area-inset-*) on Android edge-to-edge and iOS so fixed footers can clear
  // the gesture bar / home indicator; the on-screen keyboard resizes the layout (and 100dvh).
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NG">
      <head>
        {/*
          Plain inline script, executed while the HTML is parsed, so a beforeinstallprompt event that
          fires before hydration is still captured. (next/script beforeInteractive defers inline code
          to the Next runtime, which can be too late.)
        */}
        <script id="rw-install-capture" dangerouslySetInnerHTML={{ __html: INSTALL_CAPTURE_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
