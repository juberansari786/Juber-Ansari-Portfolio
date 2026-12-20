import Image from 'next/image'
import { ArrowUpRight, Download, FileText } from 'lucide-react'
import { profile } from '@/data/profile'
import { SocialLinks } from '@/components/layout/Socials'
import ContactForm from './ContactForm'
import s from './Contact.module.css'

export default function Contact() {
  const internshipList = new Intl.ListFormat('en',{type:'disjunction'}).format(profile.internships)
  return <>
    <section className={'wrap section '+s.opportunities} id="availability">
      <div>
        <h2>{profile.availability.enabled ? profile.availability.label : 'Career interests'}</h2>
        <p>My internship interests include {internshipList}.</p>
        <p>{profile.interests.join(' · ')}</p>
      </div>
      <div id="resume" className={s.resume}>
        <h3><FileText size={24} aria-hidden/> Resume <span>PDF</span></h3>
        <div><a href={profile.resume} target="_blank" rel="noopener noreferrer">View Resume <ArrowUpRight aria-hidden size={17}/></a>
          <a href={profile.resume} download>Download Resume <Download size={17} aria-hidden/></a></div>
      </div>
    </section>
    <section id="contact" className={'section '+s.contact}>
      <div aria-hidden="true" className={s.light} data-light=""/>
      <div className={'wrap '+s.layout}>
        <div className={s.photo} data-mask="">
          <Image src={profile.portraits.contact} alt={profile.portraitAlt.contact} width={1500} height={2000}
            quality={85} sizes="(min-width: 960px) 35vw, (min-width: 600px) 45vw, 88vw"/>
        </div>
        <div className={s.text}>
          <h2 className="display" data-reveal="">LET’S CONNECT<span>.</span></h2>
          <p>Have a project in mind, an internship opportunity, or an idea worth exploring? I’d love to hear from you.</p>
          <a className={s.email} href={'mailto:'+profile.email}>{profile.email}</a>
          <SocialLinks/>
        </div>
        <ContactForm email={profile.email}/>
      </div>
    </section>
  </>
}
