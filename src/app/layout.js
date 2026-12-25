import './globals.css'

export const metadata = {
  title: 'EDP Hydropower - Powering Life, Enriching Future',
  description: 'EDP Hydropower mobile-first platform built with Next.js and MongoDB.',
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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="mobile-shell">{children}</div>
      </body>
    </html>
  )
}
