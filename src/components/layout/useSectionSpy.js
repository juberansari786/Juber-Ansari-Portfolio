import { useEffect, useState } from 'react'
import { navigation } from '@/config/navigation'

// Native fragments own scrolling, focus and history. The spy only reads position.
// A selection stays lit during long jumps, even while passing several sections.
export default function useSectionSpy(progress) {
  const [current, setCurrent] = useState(navigation[0].id)

  useEffect(() => {
    const sections = navigation.map(({ id }) => document.getElementById(id)).filter(Boolean)
    let frame, pending, releaseTimer
    let active = sections[0]

    function queue() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    function release() {
      clearTimeout(releaseTimer)
      pending = null
      queue()
    }
    function measure() {
      frame = 0
      const y = window.scrollY
      const end = document.documentElement.scrollHeight - innerHeight
      const fraction = Math.min(1, Math.max(0, y / Math.max(1, end)))
      progress.current.style.transform = 'scaleX(' + fraction + ')'

      // Account for the dock and tolerate small reversals at a section boundary.
      const viewport = innerHeight - parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom)
      const line = Math.max(1, viewport * .32)
      const previous = sections.indexOf(active)
      const here = sections.findLast((section, index) =>
        section.getBoundingClientRect().top <= line + (index <= previous ? 6 : -6))
      active = y >= end - 2 ? sections.at(-1) : here || sections[0]
      if (pending === active) {
        clearTimeout(releaseTimer)
        pending = null
      }
      setCurrent((pending || active).id)
    }
    function select(hash) {
      const target = sections.find(section => '#' + section.id === hash)
      if (!target) return release()
      pending = target
      setCurrent(target.id)
      clearTimeout(releaseTimer)
      // Covers a cancelled scroll, a same-hash click and browsers without scrollend.
      releaseTimer = setTimeout(release, 1600)
      queue()
    }
    function click(event) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target.closest('a[href^="#"]')
      if (link) select(link.hash)
    }
    function historyChange() { select(location.hash) }
    function interrupt() { if (pending) release() }
    function key(event) {
      if (['PageDown', 'PageUp', 'ArrowUp', 'ArrowDown', ' ', 'Home', 'End'].includes(event.key)) interrupt()
    }
    const resize = new ResizeObserver(queue)
    sections.forEach(section => resize.observe(section))
    resize.observe(document.body)
    const listeners = {
      click, scroll: queue, resize: queue, pageshow: queue, hashchange: historyChange,
      keydown: key, pointerdown: interrupt, wheel: interrupt, touchmove: interrupt,
    }
    for (const [name, handler] of Object.entries(listeners)) {
      window.addEventListener(name, handler, { passive: true })
    }
    historyChange()
    return () => {
      for (const [name, handler] of Object.entries(listeners)) window.removeEventListener(name, handler)
      resize.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(releaseTimer)
    }
  }, [progress])

  return current
}
