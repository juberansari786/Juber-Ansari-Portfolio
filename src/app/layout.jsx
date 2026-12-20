import localFont from 'next/font/local'
import { title, description, origin } from '@/config/site'
import './globals.css'

const display = localFont({ src:'../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2', weight:'300 700', variable:'--space' })
const body = localFont({ src:'../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', weight:'100 900', variable:'--inter' })
const mono = localFont({ src:'../../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2', weight:'400', variable:'--jetbrains', preload:false })

export const viewport = { themeColor: '#09090b', colorScheme: 'dark', viewportFit:'cover' }
export const metadata = {
  title, description,
  ...(origin && { metadataBase: new URL(origin), alternates: { canonical: '/' } }),
  openGraph: {
    title, description, type: 'profile', ...(origin && { url: origin, images:[{url:'/social-image',width:1200,height:630,alt:title}] }),
  },
  twitter: {card:'summary_large_image', title, description, ...(origin && {images:['/social-image']})},
}

export default function Layout({ children }) {
  return <html lang="en" className={[display.variable,body.variable,mono.variable].join(' ')}>
    <body>{children}</body>
  </html>
}
