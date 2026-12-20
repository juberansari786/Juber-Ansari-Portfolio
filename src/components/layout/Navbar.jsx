'use client'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Ellipsis, FileText, X } from 'lucide-react'
import { useSpring, useMotionValueEvent } from 'motion/react'
import { navigation, primary, secondary } from '@/config/navigation'
import { profile } from '@/data/profile'
import useHydrated from '@/lib/useHydrated'
import Mark from './Mark'
import useSectionSpy from './useSectionSpy'
import s from './Navigation.module.css'

const spring = { stiffness: 310, damping: 26, mass: .6 }
const iconProps = { size: 22, strokeWidth: 1.7, 'aria-hidden': true }

function DockLink({ item: { id, label, icon: Icon, compact }, current }) {
  const icon = useRef(null)
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  useMotionValueEvent(x, 'change', value => icon.current?.style.setProperty('--x', value + 'px'))
  useMotionValueEvent(y, 'change', value => icon.current?.style.setProperty('--y', value + 'px'))

  function attract(event) {
    if (event.pointerType !== 'mouse' ||
      !matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left - rect.width / 2) * .14)
    y.set((event.clientY - rect.top - rect.height / 2) * .14)
  }
  function reset() { x.set(0); y.set(0) }

  return <a href={'#' + id} className={s.item} data-secondary={!compact || undefined}
    aria-label={label} aria-current={id === current ? 'location' : undefined}
    onPointerMove={attract} onPointerLeave={reset} onPointerCancel={reset}>
    <span ref={icon} className={s.icon}><Icon {...iconProps}/></span>
    <span className={s.label} aria-hidden="true">{label}</span>
  </a>
}

function MoreMenu({ current }) {
  const ready = useHydrated()
  const dialog = useRef(null)
  const trigger = useRef(null)
  const [open, setOpen] = useState(false)
  const selected = secondary.find(({ id }) => current === id)

  useEffect(() => {
    const wide = matchMedia('(min-width: 42rem)')
    function adapt() {
      if (!wide.matches || !dialog.current.open) return
      dialog.current.close()
      document.querySelector('nav[aria-label="Main"] a[aria-current]')?.focus({ preventScroll: true })
    }
    wide.addEventListener('change', adapt)
    return () => wide.removeEventListener('change', adapt)
  }, [])

  function close() { dialog.current.close() }
  function dismiss(event) {
    if (event.target !== dialog.current) return
    const rect = dialog.current.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) close()
  }

  return <>
    <button ref={trigger} className={s.item + ' ' + s.more} type="button" aria-label="More"
      aria-current={selected ? 'location' : undefined}
      aria-describedby={selected ? 'more-current' : undefined}
      aria-controls="mobile-nav" aria-haspopup="dialog" aria-expanded={open}
      commandfor="mobile-nav" command="show-modal"
      onClick={event => {
        event.preventDefault()
        if (!dialog.current.open) dialog.current.showModal()
        setOpen(true)
      }}>
      <span className={s.icon}><Ellipsis {...iconProps}/></span>
      <span className={s.label}>More</span>{selected && <span hidden id="more-current">Current section: {selected.label}</span>}
    </button>
    <dialog ref={dialog} id="mobile-nav" closedby="any" className={s.sheet} aria-labelledby="more-title"
      onClick={dismiss} onClose={() => {
        setOpen(false)
        if (trigger.current?.offsetWidth) trigger.current.focus({preventScroll:true})
      }}>
      <div className={s.title}>
        <h2 id="more-title">More</h2>
        <button type="button" commandfor="mobile-nav" command="close" aria-label="Close menu" onClick={event => {
          event.preventDefault()
          close()
          trigger.current.focus({ preventScroll: true })
        }}><X {...iconProps}/></button>
      </div>
      <nav aria-label="More destinations">
        {secondary.map(({ id, label, icon: Icon }) =>
          <a key={id} href={ready ? '#' + id : '?section=' + id + '#' + id} aria-current={current === id ? 'location' : undefined} onClick={close}>
            <Icon {...iconProps}/>{label}
          </a>
        )}
        <a href={profile.resume} target="_blank" rel="noopener noreferrer" onClick={close}>
          <FileText {...iconProps}/>View Resume <ArrowUpRight size={18} aria-hidden/>
        </a>
      </nav>
    </dialog>
  </>
}

function moveFocus(event) {
  const { key, currentTarget, target } = event
  if (event.altKey || event.ctrlKey || event.metaKey || target.parentElement !== currentTarget) return
  const items = Array.from(currentTarget.children).filter(el => el.matches('a,button') && el.offsetWidth)
  const index = items.indexOf(target)
  const next = {
    ArrowLeft: index - 1, ArrowUp: index - 1, ArrowRight: index + 1,
    ArrowDown: index + 1, Home: 0, End: items.length - 1,
  }[key]
  if (typeof next !== 'number') return
  event.preventDefault()
  items.at(next % items.length).focus({ preventScroll: true })
}

export default function Navbar() {
  const progress = useRef(null)
  const current = useSectionSpy(progress)
  const compactIndex = primary.findIndex(item => item.id === current)
  const positions = {
    '--compact': compactIndex < 0 ? primary.length : compactIndex,
    '--compact-count': primary.length + 1,
    '--full': navigation.findIndex(item => item.id === current),
    '--full-count': navigation.length,
  }

  return <header>
    <div className={s.masthead}>
      <div className={'wrap ' + s.bar}>
        <a href="#home" aria-label={profile.name + ' home'} className={s.logo}><Mark/></a>
        <a className={s.resume} href={profile.resume} target="_blank" rel="noopener noreferrer">
          Resume <ArrowUpRight size={17} aria-hidden/>
        </a>
      </div>
    </div>
    <div ref={progress} className={s.progress} aria-hidden="true"/>
    <nav className={s.dock} aria-label="Main" style={positions} onKeyDown={moveFocus}>
      <div className={s.track} aria-hidden="true"/>
      <div className={s.selection} aria-hidden="true"><span key={current}/></div>
      {navigation.map(item => <DockLink key={item.id} item={item} current={current}/>)}
      <MoreMenu current={current}/>
    </nav>
  </header>
}

