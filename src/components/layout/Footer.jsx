import { ArrowUp } from 'lucide-react'
import Mark from './Mark'
import { profile } from '@/data/profile'
import { SocialLinks } from './Socials'
import s from './Footer.module.css'

export default function Footer() {
  return <footer className={'wrap '+s.footer}>
    <div className={s.top}>
      <div>
        <a href="#home" className={s.name}><Mark width={48}/>{profile.name}</a>
        <p>{profile.tagline.join(' × ')}</p>
      </div>
      <nav aria-label="Footer">
        <a href="#about">About</a><a href="#work">Work</a><a href="#credentials">Credentials</a>
        <a href={profile.resume} target="_blank" rel="noopener noreferrer">Resume</a>
      </nav>
    </div>
    <div className={s.top}>
      <a href={'mailto:'+profile.email}>{profile.email}</a>
      <SocialLinks/>
    </div>
    <div className={s.bottom}><span>© {new Date().getFullYear()} {profile.name}</span>
      <a href="#home">Back to top <ArrowUp size={17} aria-hidden/></a>
    </div>
  </footer>
}
