'use client'
import { useEffect, useState } from 'react'
import { LazyMotion, domAnimation } from 'motion/react'
import * as m from 'motion/react-m'
import { CornerDownRight, ChevronRight } from 'lucide-react'
import { skills, contexts } from '@/data/skills'
import { learning } from '@/data/learning'
import useHydrated from '@/lib/useHydrated'
import s from './Skills.module.css'

function SkillList() {
  return <div className={s.fallback}>{skills.map(({title,items,note})=>
    <details key={title} name="skill-groups">
      <summary>{title}</summary><p>{note}</p>
      {items.map(item=><details key={item}><summary>{item}</summary><p>{contexts[item] || note}</p></details>)}
    </details>
  )}</div>
}

const statuses = {active:'Currently learning',goal:'Future goal'}
const splitLayout = '(min-width: 48rem)'

function moveFocus(event, scope, selector, previous, next) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (![previous,next,'Home','End'].includes(event.key)) return
  const buttons = [...event.currentTarget.closest(scope).querySelectorAll(selector)]
  const index = buttons.indexOf(event.currentTarget)
  const target = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
    : (index + (event.key === previous ? -1 : 1) + buttons.length) % buttons.length
  event.preventDefault()
  buttons[target].focus()
}

function SkillDetails({items,note,active,animate}) {
  const [pinned,setPinned] = useState('')
  const [preview,setPreview] = useState('')
  const current = preview || pinned
  function onKeyDown(event) {
    if (event.key === 'Escape') {
      setPinned('')
      setPreview('')
      event.currentTarget.closest('.'+s.group).querySelector('h3 button').focus()
      return
    }
    moveFocus(event,'ul','button','ArrowLeft','ArrowRight')
  }
  return <>
    <m.div initial={animate && active?{opacity:.8,y:10}:false}
      animate={{opacity:1,y:0}} transition={{duration:animate ? .24 : 0}}>
      <ul>{items.map(item=><li key={item}>{Object.hasOwn(contexts,item)
        ? <button type="button" aria-pressed={pinned===item} data-current={current===item}
            onKeyDown={onKeyDown}
            onFocus={()=>setPreview(item)} onBlur={()=>setPreview('')}
            onPointerEnter={event=>{if(event.pointerType==='mouse')setPreview(item)}}
            onPointerLeave={event=>{if(event.pointerType==='mouse')setPreview('')}}
            onClick={event=>{
              const panel = event.currentTarget.closest('[role=region]')
              if (!matchMedia(splitLayout).matches) {
                requestAnimationFrame(()=>{
                  const note = panel.querySelector('p')
                  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom)
                  if (note.getBoundingClientRect().bottom > innerHeight - padding) {
                    note.scrollIntoView({block:'nearest'})
                  }
                })
              }
              setPreview('')
              setPinned(pinned===item?'':item)
            }}>{item}</button>
        : item}</li>)}</ul>
      <p aria-live="polite" aria-atomic="true"><CornerDownRight size={20} aria-hidden/>{contexts[current]||note}</p>
    </m.div>
  </>
}

export default function Skills(){
  const ready = useHydrated()
  const [selected,select] = useState(0)
  const [animate, setAnimate] = useState(false)
  useEffect(()=>{
    const layout = window.matchMedia(splitLayout)
    function restorePanel() { if (layout.matches) select(group=>group ?? 0) }
    layout.addEventListener('change',restorePanel)
    return ()=>layout.removeEventListener('change',restorePanel)
  },[])

  function activate(event,index) {
    const split = window.matchMedia(splitLayout).matches
    const group = event.currentTarget.closest('.'+s.group)
    if (selected===index) {
      if (split) group.querySelector('li button')?.focus()
      else select(null)
      return
    }
    setAnimate(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    select(index)
    // Closing a previous accordion can move the new heading above the viewport.
    if (!split) requestAnimationFrame(()=>group.scrollIntoView({block:'start'}))
  }
  return <section id="skills" className={'section '+s.section}>
    <div className="wrap">
      <h2 className="display" data-reveal="">Technical skills</h2>
      {ready ? <LazyMotion features={domAnimation}>
        <div className={s.groups} style={{'--count':skills.length}}>
          {skills.map(({title,items,note},idx)=>
            <div className={s.group} key={title}>
              <h3><button type="button" id={'skill-category-'+idx} aria-expanded={selected===idx}
                aria-controls={'skills-'+idx} onClick={event=>activate(event,idx)}
                onKeyDown={event=>moveFocus(event,'#skills','h3 button','ArrowUp','ArrowDown')}>
                {title}<ChevronRight aria-hidden size={20}/>
              </button></h3>
              <div id={'skills-'+idx} role="region" aria-labelledby={'skill-category-'+idx} hidden={selected!==idx} className={s.panel}>
                <SkillDetails key={selected===idx?'active':'idle'} items={items} note={note}
                  active={selected===idx} animate={animate}/>
              </div>
            </div>)}
        </div>
      </LazyMotion> : <SkillList/>}
      <div className={s.learning} id="learning">
        <h3>Learning interests</h3>
        <div>{learning.map(({title,topics})=>
          <details key={title}>
            <summary>{title}<ChevronRight size={18} aria-hidden/></summary>
            <ul>{topics.map(topic=>{
              const label=topic.name||topic
              return <li key={label}>{label}{statuses[topic.status] && <strong> · {statuses[topic.status]}</strong>}</li>
            })}</ul>
          </details>)}</div>
      </div>
    </div>
  </section>
}
