import { House, UserRound, CodeXml, BriefcaseBusiness, Layers, Award, Mail } from 'lucide-react'

// Keep the order in sync with the sections in app/page.jsx.
// Each id is the section's HTML id. Compact phones send secondary links to More.
export const navigation = [
  { id: 'home', label: 'Home', icon: House, compact: true },
  { id: 'about', label: 'About', icon: UserRound, compact: true },
  { id: 'skills', label: 'Skills', icon: CodeXml, compact: true },
  { id: 'experience', label: 'Experience', icon: BriefcaseBusiness },
  { id: 'work', label: 'Work', icon: Layers, compact: true },
  { id: 'credentials', label: 'Credentials', icon: Award },
  { id: 'contact', label: 'Contact', icon: Mail },
]

export const primary = navigation.filter(item => item.compact)
export const secondary = navigation.filter(item => !item.compact)
