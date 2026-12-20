'use client'
import { useEffect } from 'react'
import { animation } from '@/config/site'

// Keep native anchor, touch and keyboard scrolling. No scroll hijacking or pinning.
export default function ScrollScenes() {
  useEffect(()=>{
    if (!animation.enableScroll) return
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    let teardown, stopped=false
    async function sync() {
      teardown?.()
      teardown=undefined
      if (motion.matches || stopped) return
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      if (stopped || motion.matches || teardown) return
      gsap.registerPlugin(ScrollTrigger)
      const compact = matchMedia('(max-width: 767px)').matches
      const offset = compact ? 12 : 22
      const context=gsap.context(()=>{
        for (const selector of ['#about h2 + p, #about h2 + p + p','#skills h3 button','#journey ol li','#experience li','#contact form > div:not([hidden])']) {
          const items = document.querySelectorAll(selector)
          if (!items.length) continue
          ScrollTrigger.batch(items, {
            once:true, start:'top 94%', interval:.07, batchMax:4,
            onEnter: batch => gsap.from(batch, {
              y:offset, opacity:.65, duration:compact ? .38 : .55, stagger:.055,
              ease:'power3.out', clearProps:'transform,opacity',
            }),
          })
        }
        for (const target of document.querySelectorAll('[data-reveal]:not([data-featured])')) {
          gsap.from(target,{y:offset, opacity:.62,duration:.68,ease:'power3.out',clearProps:'transform,opacity',
            scrollTrigger:{trigger:target,start:'top 93%',once:true}})
        }
        for (const mask of document.querySelectorAll('[data-mask]')) {
          gsap.from(mask,{clipPath:'inset(0% 0% 13% 0%)',duration:.85,ease:'power3.out',clearProps:'clipPath',
            scrollTrigger:{trigger:mask,start:'top 90%',once:true}})
          gsap.fromTo(mask.querySelector('img'),{scale:1.065,yPercent:compact?-1:-2},{scale:1.065,yPercent:compact?1:2,ease:'none',
            scrollTrigger:{trigger:mask,start:'top bottom',end:'bottom top',scrub:.5}})
        }
        for (const node of document.querySelectorAll('[data-light]')) {
          gsap.fromTo(node,{xPercent:-12,opacity:.35},{xPercent:12,opacity:.95,ease:'none',
            scrollTrigger:{trigger:node.parentElement,start:'top bottom',end:'bottom top',scrub:.7}})
        }
        for (const line of document.querySelectorAll('[data-trace]')) {
          gsap.fromTo(line,{scaleY:0,transformOrigin:'top'},{scaleY:1,ease:'none',
            scrollTrigger:{trigger:line.parentElement,start:'top 78%',end:'bottom 42%',scrub:.45}})
        }
        for(const target of document.querySelectorAll('[data-featured]')) {
          gsap.from(target,{y:offset,rotationX:compact?0:3,transformPerspective:1000,ease:'power2.out',clearProps:'transform',
            scrollTrigger:{trigger:target,start:'top 90%',end:'top 40%',scrub:.5}})
        }
      })
      let frame
      const resize = new ResizeObserver(()=>{
        cancelAnimationFrame(frame)
        // Never force a scroll position while a browser anchor animation is active.
        frame=requestAnimationFrame(()=>ScrollTrigger.refresh(true))
      })
      resize.observe(document.body)
      teardown=()=>{resize.disconnect();cancelAnimationFrame(frame);context.revert()}
    }
    sync().catch(()=>{}) // The fully visible server content also works without motion.
    motion.addEventListener('change',sync)
    return ()=>{stopped=true;motion.removeEventListener('change',sync);teardown?.()}
  },[])
  return null
}
