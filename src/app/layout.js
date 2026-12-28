import './globals.css'
import PwaRegistrar from '@/components/PwaRegistrar'
import AnalyticsTracker from '@/components/AnalyticsTracker'

export const metadata = {
  title: 'EDP Hydropower',
  verification: {
    google: 'NjOSKGTo7gRp2wHxOJq0hR8EJ70MD6Guda4bREJJNnA',
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'EDP Hydropower',
  },
  icons: {
    icon: '/images/icon-192.png',
    apple: '/images/icon-192.png',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#0a6eff',
}

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <PwaRegistrar />
        <AnalyticsTracker />
        <div className="mobile-shell">{children}</div>
      </body>
    </html>
  )
}
