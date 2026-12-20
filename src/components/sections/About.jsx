import Image from 'next/image'
import { ChevronDown } from 'lucide-react'
import { profile } from '@/data/profile'
import { education } from '@/data/education'
import s from './About.module.css'

export default function About(){
  return <section className={'section '+s.about} id="about">
    <div className={'wrap '+s.split}>
      <figure>
        <div className={s.frame} data-mask="">
          <Image src={profile.portraits.about} alt={profile.portraitAlt.about}
            width={1500} height={2000} quality={85} sizes="(min-width: 768px) 36vw, 88vw"/>
        </div>
        <figcaption><span>{profile.name}</span><span id="languages">Languages · {profile.languages.join(' & ')}</span></figcaption>
      </figure>
      <div>
        <h2 className="display" data-reveal="">Beyond the code.</h2>
        {profile.about.map(text=><p className={s.story} key={text}>{text}</p>)}
        <div className={s.education} id="education">
          <div><h3>Education</h3><span>{education.year} · {education.start}–{education.end}</span></div>
          <h4>{education.degree}</h4>
          <p>{education.college}<br/>{education.location}</p>
          <p>Affiliated with {education.university}</p>
          <details>
            <summary>Academic focus <ChevronDown aria-hidden size={17}/></summary>
            <ul>{education.subjects.map(subject=><li key={subject}>{subject}</li>)}</ul>
          </details>
        </div>
      </div>
    </div>
  </section>
}
