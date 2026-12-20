import { education } from './education.js'
import { achievements } from './achievements.js'

// Use a milestone id from achievements.js, or an object for a standalone entry.
const sequence = [
  { date: String(education.start), title: 'Started my ' + education.degree, detail: education.college },
  'deloitte', 'rcpl', 'ibm', 'lenovo', 'wastelens',
  { date: String(education.end), title: 'B.Tech graduation', expected: true },
]

export const journey = sequence.map(entry => typeof entry === 'string'
  ? achievements.find(item => item.id === entry) : entry).filter(Boolean)
export const otherAchievements = achievements.filter(item => !sequence.includes(item.id))
