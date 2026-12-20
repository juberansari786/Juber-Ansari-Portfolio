import { ArrowUpRight } from 'lucide-react'
import { journey, otherAchievements } from '@/data/journey'
import { awards } from '@/data/awards'
import { hackathons } from '@/data/hackathons'
import s from './Journey.module.css'

function Entry({ item }) {
  let href
  if (item.link) {
    try {
      const url = new URL(item.link)
      if (url.protocol === 'https:' && !url.username && !url.password) href = url.href
    } catch { /* Optional link omitted */ }
  }
  return <li>
    <span>{item.date}{item.expected ? ' · Expected' : ''}</span>
    <div>
      <h4>{href ? <a href={href} target="_blank" rel="noopener noreferrer">{item.title} <ArrowUpRight aria-hidden size={18}/></a> : item.title}</h4>
      {item.detail && <p>{item.detail}</p>}
    </div>
  </li>
}

function RecordList({ id, title, entries }) {
  if (!entries.length) return null
  return <div className={s.records} id={id}>
    <h3>{title}</h3><ol>{entries.map(entry=><Entry key={entry.title+entry.date} item={entry}/>)}</ol>
  </div>
}

export default async function Journey() {
  let fixtures
  if (process.env.NODE_ENV === 'development' && process.env.PREVIEW_RECOGNITION === '1') {
    fixtures = (await import('../../../tests/fixtures/recognition.js')).preview
  }
  return <section className={'wrap section '+s.journey} id="journey">
    <div className={s.heading}>
      <h2 className="display" data-reveal="">Developer journey</h2>
      <p>From my first year at MIET to the applications I build today.</p>
    </div>
    <div id="achievements">
      <h3 className="sr-only">Education and achievements</h3>
      <div className={s.timeline}>
        <div className={s.line} aria-hidden="true"><div data-trace=""/></div>
        <ol>{journey.map(item=><Entry key={item.title} item={item}/>)}</ol>
      </div>
      <RecordList id="milestones" title="Other achievements" entries={otherAchievements}/>
      {fixtures && <p className={s.notice}>Private layout preview. The following sample records are fictional.</p>}
      <RecordList id="hackathons" title="Hackathons & competitions" entries={[...hackathons,...(fixtures?.hackathons||[])]}/>
      <RecordList id="awards" title="Awards" entries={[...awards,...(fixtures?.awards||[])]}/>
    </div>
  </section>
}
