import Image from 'next/image'
import { ArrowDown, ArrowUpRight, Download, MapPin } from 'lucide-react'
import { profile } from '@/data/profile'
import { SocialIcons } from '@/components/layout/Socials'
import { animation } from '@/config/site'
import Sculpture from '@/components/three/Sculpture'
import s from './Hero.module.css'

export default function Hero() {
  return <section id="home" className={s.hero} aria-label="Introduction">
    <div className={s.art} data-portrait="">
      <Image src={profile.portraits.hero} width={1500} height={2000} sizes="(max-width: 767px) 110vw, (max-width: 1100px) 75vw, 920px" quality={90} alt={profile.portraitAlt.hero} preload/>
      {animation.showSculpture && <Sculpture/>}
    </div>
    <div className={'wrap '+s.interior}>
      <div className={s.copy}>
        {profile.availability.enabled && <a className={s.status} href="#availability"><i/>{profile.availability.label}</a>}
        <h1 translate="no">{profile.name}<span>.</span></h1>
        <p className={s.headline}>{profile.motto[0]} <strong>{profile.motto[1]}</strong></p>
        <p className={s.role}>{profile.identity}<br/>{profile.aspiration}</p>
        <div className={s.actions}>
          <a className="btn primary" href="#work">View My Work <ArrowUpRight aria-hidden/></a>
          <a className="btn" href={profile.resume} download>Download Resume <Download aria-hidden/></a>
        </div>
        <div className={s.connect}>
          <SocialIcons/><a href="#contact">Let’s Connect <ArrowUpRight size={17} aria-hidden/></a>
        </div>
      </div>
      <div className={s.foot}>
        <a href="#about"><span><ArrowDown size={17} aria-hidden/></span> Scroll to explore</a>
        <span className={s.brand}>{profile.title}</span>
        <span><MapPin aria-hidden size={16}/>{profile.city}</span>
      </div>
    </div>
  </section>
}
