import type { MetadataRoute } from 'next'
import { base } from '../site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] },
    sitemap: base + '/sitemap.xml',
  }
}
