'use client'
import { useEffect, useRef } from 'react'
import { animation } from '@/config/site'
import { network } from '@/config/network'

// NET 0.5.24 expects the legacy VertexColors constant. Supply a local
// adapter to the project's Three module and batch its dots into one draw.
function start(el, NET, three) {
  const small = matchMedia('(pointer:coarse), (max-width: 767px)').matches
  const scale = Math.max(1, devicePixelRatio / (small ? 1 : animation.maxDpr))
  // Probe the actual canvas used by the renderer. Some browsers expose
  // WebGL2RenderingContext even when contexts cannot be allocated.
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true})
  if (!context) return
  class NetworkRenderer extends three.WebGLRenderer {
    constructor(options) { super({...options,canvas,context}) }
  }
  const effect = NET({
    ...network, el, scale, scaleMobile: scale, showDots: false,
    maxDistance: small ? network.mobileDistance : network.maxDistance,
    THREE: { ...three, WebGLRenderer: NetworkRenderer, VertexColors: true },
  })
  const renderer = effect.renderer
  if (!renderer || !effect.linesMesh) {
    renderer?.dispose()
    renderer?.forceContextLoss()
    if (window.VANTA?.current === effect) window.VANTA.current = null
    return
  }
  const dots = new three.InstancedMesh(
    new three.SphereGeometry(.32, 7, 5),
    new three.MeshBasicMaterial({color:0xf34b61}), effect.points.length)
  dots.frustumCulled = false
  dots.instanceMatrix.setUsage(three.DynamicDrawUsage)
  effect.cont.add(dots)
  effect.linesMesh.frustumCulled = false
  const update = effect.onUpdate.bind(effect)
  effect.onUpdate = () => {
    update()
    effect.points.forEach((point, i) => {
      point.updateMatrix()
      dots.setMatrixAt(i, point.matrix)
    })
    dots.instanceMatrix.needsUpdate = true
    const geometry = effect.linesMesh.geometry
    for (const attribute of Object.values(geometry.attributes)) {
      attribute.clearUpdateRanges()
      attribute.addUpdateRange(0, geometry.drawRange.count * 3)
    }
  }

  // Replace the scheduled callback, keeping Vanta's own frame and resize logic.
  cancelAnimationFrame(effect.req)
  const frame = effect.animationLoop
  const interval = 1000 / (small ? network.mobileFPS : network.desktopFPS)
  let last = 0, sampleStart = 0, samples = 0
  function adapt(now) {
    // Reduce the backing buffer only after a sustained slowdown. Keep CSS
    // dimensions and the DOM's text resolution unchanged.
    if (!sampleStart) sampleStart = now
    if (++samples < 24) return
    const ratio = renderer.getPixelRatio()
    if (now - sampleStart > 1080 && ratio > .7) {
      const next = devicePixelRatio / Math.max(.7, ratio * .8)
      effect.options.scale = next
      effect.options.scaleMobile = next
      effect.resize()
    }
    sampleStart = now
    samples = 0
  }
  effect.animationLoop = now => {
    if (now - last >= interval) {
      last = now - (now - last) % interval
      adapt(now)
      frame()
    } else effect.req = requestAnimationFrame(effect.animationLoop)
  }
  function visibility() {
    cancelAnimationFrame(effect.req)
    samples = sampleStart = 0
    if (!document.hidden) effect.req = requestAnimationFrame(effect.animationLoop)
  }
  document.addEventListener('visibilitychange', visibility)
  visibility()
  const observer = new ResizeObserver(effect.resize)
  observer.observe(el)
  return () => {
    observer.disconnect()
    document.removeEventListener('visibilitychange', visibility)
    dots.dispose()
    effect.destroy()
    renderer.dispose()
    renderer.forceContextLoss()
  }
}

export default function Network() {
  const host = useRef(null)
  useEffect(() => {
    if (!animation.enable3D || !window.WebGL2RenderingContext || navigator.connection?.saveData) return
    const el = host.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let stop, generation = 0
    function reset() {
      generation++
      stop?.()
      stop = undefined
      el.replaceChildren()
    }
    async function sync() {
      reset()
      if (motion.matches) return
      const token = generation
      try {
        const [{default: NET}, three] = await Promise.all([import('vanta/src/vanta.net.js'), import('three')])
        if (token === generation) stop = start(el, NET, three)
      } catch {
        if (token === generation) reset()
      }
    }
    motion.addEventListener('change', sync)
    el.addEventListener('webglcontextlost', reset, true)
    sync()
    return () => {
      motion.removeEventListener('change', sync)
      el.removeEventListener('webglcontextlost', reset, true)
      reset()
    }
  }, [])
  return <div ref={host} className="network" aria-hidden="true"/>
}
