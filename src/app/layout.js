import './globals.css'
import PwaRegistrar from '@/components/PwaRegistrar'
import AnalyticsTracker from '@/components/AnalyticsTracker'

const SITE_URL = 'https://edphydropower.com'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'EDP Hydropower – Energias de Portugal, S.A. | Powering Life, Enriching Future',
    template: '%s | EDP Hydropower',
  },
  description:
    'EDP Hydropower – Energias de Portugal, S.A. পর্তুগালের একটি আন্তর্জাতিক জলবিদ্যুৎ ও নবায়নযোগ্য জ্বালানি কোম্পানি। Founded in 1976 in Lisbon, Portugal, focused on hydropower, solar, wind power, and clean energy distribution.',
  keywords: [
    'EDP Hydropower',
    'Energias de Portugal',
    'EDP',
    'edphydropower.com',
    'Hydropower',
    'Renewable Energy',
    'Solar Energy',
    'Wind Power',
    'Clean Energy',
    'Lisbon Portugal',
    'জলবিদ্যুৎ',
    'নবায়নযোগ্য জ্বালানি',
  ],
  authors: [{ name: 'EDP Hydropower – Energias de Portugal, S.A.', url: SITE_URL }],
  creator: 'EDP Hydropower – Energias de Portugal, S.A.',
  publisher: 'EDP Hydropower – Energias de Portugal, S.A.',
  alternates: {
    canonical: '/',
  },
  verification: {
    google: 'NjOSKGTo7gRp2wHxOJq0hR8EJ70MD6Guda4bREJJNnA',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    alternateLocale: ['en_US'],
    url: SITE_URL,
    siteName: 'EDP Hydropower',
    title: 'EDP Hydropower – Energias de Portugal, S.A.',
    description:
      'Powering Life, Enriching Future. International hydroelectric, solar, wind, and renewable energy platform headquartered in Lisbon, Portugal.',
    images: [
      {
        url: '/images/hero-edp-dark.jpg',
        width: 1200,
        height: 630,
        alt: 'EDP Hydropower – Energias de Portugal, S.A.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EDP Hydropower – Energias de Portugal, S.A.',
    description:
      'Powering Life, Enriching Future. International renewable energy and hydropower platform.',
    images: ['/images/hero-edp-dark.jpg'],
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

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'EDP Hydropower – Energias de Portugal, S.A.',
  alternateName: 'EDP Hydropower',
  url: SITE_URL,
  logo: `${SITE_URL}/images/icon-512.png`,
  foundingDate: '1976-06-30',
  description:
    'International hydroelectric power generation and renewable energy company focusing on hydropower, wind power, solar energy, and electricity distribution.',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Avenida 24 de Julho 12',
    postalCode: '1249-300',
    addressLocality: 'Lisbon',
    addressCountry: 'PT',
  },
  identifier: {
    '@type': 'PropertyValue',
    name: 'Company Registration Number',
    value: '500697256',
  },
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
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
