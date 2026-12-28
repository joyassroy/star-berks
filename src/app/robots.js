export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/jexo-ctrl-x9k4m2'],
      },
    ],
    sitemap: 'https://edphydropower.com/sitemap.xml',
  }
}
