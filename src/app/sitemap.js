import { origin } from '@/config/site'

export default function sitemap() {
  return origin ? [{ url: origin + '/' }] : []
}
