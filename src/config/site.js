import { profile } from '@/data/profile'

function publicOrigin(value) {
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password) return url.origin
  } catch { /* Unconfigured local preview */ }
}

export const origin = publicOrigin(process.env.NEXT_PUBLIC_SITE_URL)
export const title = profile.name + ' | Aspiring Software Developer & AI Enthusiast'
export const description = 'Explore ' + profile.name + '’s portfolio of software projects, internships and technical training in computer science, full-stack development and applied AI.'
export const animation = { showSculpture: true, enable3D: true, enableScroll: true, maxDpr: 1.5 }
