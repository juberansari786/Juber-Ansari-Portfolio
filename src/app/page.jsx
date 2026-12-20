import Network from '@/components/three/Network'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Hero from '@/components/sections/Hero'
import About from '@/components/sections/About'
import Skills from '@/components/sections/Skills'
import Experience from '@/components/certificates/Experience'
import ProjectShowcase from '@/components/projects/ProjectShowcase'
import Certificates from '@/components/certificates/Certificates'
import Journey from '@/components/sections/Journey'
import Activity from '@/components/sections/Activity'
import Contact from '@/components/sections/Contact'
import ScrollScenes from '@/components/animations/ScrollScenes'
import { profile } from '@/data/profile'
import { education } from '@/data/education'
import { socials } from '@/data/socials'
import { origin } from '@/config/site'

const person={
  '@context':'https://schema.org',
  '@type':'Person',
  name:profile.name,
  description:profile.identity+' · '+profile.aspiration,
  ...(origin && {url:origin, image:origin+profile.portraits.social}),
  affiliation:{'@type':'CollegeOrUniversity',name:education.college},
  knowsLanguage:profile.languages,
  sameAs:socials.map(social=>social.url),
}

export default function Home() {
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <Network/>
    <Navbar/>
    <main id="main">
      <Hero/>
      <About/>
      <Skills/>
      <Experience/>
      <ProjectShowcase/>
      <Certificates/>
      <Journey/>
      <Activity/>
      <Contact/>
    </main>
    <Footer/>
    <ScrollScenes/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(person).replace(/</g,'\\u003c')}}/>
  </>
}
