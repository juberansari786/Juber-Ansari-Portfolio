import { origin } from '@/config/site'

export default function robots() {
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, ...(origin && { sitemap: origin + '/sitemap.xml' }) }
}
