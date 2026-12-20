import { socials } from '@/data/socials'
import { ArrowUpRight } from 'lucide-react'

const logos = {
  GitHub: <path d="M12 .9A11.25 11.25 0 0 0 8.4 22.8c.57.1.78-.25.78-.54v-2.1c-3.13.68-3.8-1.33-3.8-1.33-.51-1.31-1.25-1.66-1.25-1.66-1.03-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.63 1.22 3.27.93.1-.72.4-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.42.1-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.65 0c2.15-1.46 3.09-1.15 3.09-1.15.62 1.56.23 2.7.12 2.98.72.79 1.16 1.8 1.16 3.02 0 4.32-2.64 5.27-5.15 5.55.4.35.76 1.04.76 2.1v3.1c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .9Z"/>,
  LinkedIn: <path fillRule="evenodd" d="M3.5 1.5h17a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2ZM5 9h3v10H5Zm1.5-4.9a1.76 1.76 0 1 0 0 3.52 1.76 1.76 0 0 0 0-3.52ZM10 9h3v1.34c.55-.95 1.5-1.62 3.05-1.62C19 8.72 20 10.5 20 13.3V19h-3.1v-5.14c0-1.4-.3-2.4-1.75-2.4-1.45 0-2.05 1-2.05 2.55V19H10Z"/>,
  LeetCode: <path d="M15.6 2 4.4 13.5q-1 1.7.5 3.4l4 4q2.2 2.2 4.6 0l2.1-2M8.6 9.2q2.5-2.4 5-.1l2.25 2.3M10.75 15.3H21" fill="none" stroke="currentColor" strokeWidth="2.65" strokeLinecap="round"/>,
}
export function BrandIcon({ name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">{logos[name]}</svg>
}
export function SocialIcons() {
  return <div className="social-icons">{socials.map(({name,url}) =>
    <a key={name} href={url} title={name} aria-label={name} target="_blank" rel="noopener noreferrer"><BrandIcon name={name}/></a>
  )}</div>
}
export function SocialLinks() {
  return <div className="social-links">{socials.map(({name,url}) =>
    <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name} <ArrowUpRight size={15} aria-hidden/></a>
  )}</div>
}
