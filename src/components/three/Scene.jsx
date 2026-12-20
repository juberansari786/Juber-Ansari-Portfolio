import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrthographicCamera } from '@react-three/drei/core/OrthographicCamera'
import { Vector3, CatmullRomCurve3, DoubleSide, MathUtils } from 'three'
import { animation } from '@/config/site'
import { vertex, fragment } from './metal'

// The spine of the J, its return stroke and the two oblique cuts in the A.
// Edit the control points in a 100 × 100 artboard. Z defines the depth of a fold.
const spines = [
  [[109,-12,-8],[94,9,-6],[80,32,1],[61,64,5],[36,79,1],[19,72,-4],[22,56,-5],[36,46,-7],[52,42,-4]],
  [[-12,100,5],[10,84,2],[26,64,0],[32,50,-5],[52,39,-9]],
  [[63,108,-10],[76,77,-3],[94,61,1],[114,55,4]],
]

function buildStrip(line, detail) {
  const curve = new CatmullRomCurve3(line.map(([x,y,z])=> new Vector3(x-50,50-y,z)))
  const positions = [], coords = [], indices = []
  const divisions = detail ? 240 : 112
  const count = detail ? 9 : 6
  for (let strip = 0; strip < count; strip++) {
    const band = strip/(count-1)
    const offset = positions.length/3
    for(let i=0;i<=divisions;i++){
      const t = i/divisions
      const center=curve.getPointAt(t)
      const direction=curve.getTangentAt(t)
      const twist = Math.sin(t * 7.5 + .6) * .85
      for(let side=0;side<=1;side++){
        const d = (band-.5 + (side-.5)*.93/(count-1)) * (11+6*Math.sin(t*5))
        const extension = d*Math.cos(twist)
        positions.push(center.x-direction.y*extension, center.y+direction.x*extension, center.z+d*Math.sin(twist))
        coords.push(t,side,band)
      }
      const j=offset+i*2
      if(i) indices.push(j-2,j-1,j,j,j-1,j+1)
    }
  }
  return {position:new Float32Array(positions),coord:new Float32Array(coords),index:new Uint16Array(indices)}
}

function Fold({line,detail,material}) {
  const geom=useMemo(()=>buildStrip(line,detail),[line,detail])
  return <mesh>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[geom.position,3]}/>
      <bufferAttribute attach="attributes-fold" args={[geom.coord,3]}/>
      <bufferAttribute attach="index" args={[geom.index,1]}/>
    </bufferGeometry>
    <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={material} side={DoubleSide}/>
  </mesh>
}

function Metal({visible,detail}) {
  const group=useRef(null)
  const aim=useRef([0,0,0])
  const mat=useMemo(()=>({uShift:{value:0}}),[])
  const invalidate=useThree(state=>state.invalidate)
  const width=useThree(state=>state.size.width)
  useEffect(()=>{
    if(!visible) return
    function pointer(e) {
      if(e.pointerType !== 'mouse') return
      aim.current[0]=e.clientX/innerWidth-.5
      aim.current[1]=e.clientY/innerHeight-.5
      invalidate()
    }
    function scroll() {
      aim.current[2]=MathUtils.clamp(scrollY/innerHeight,0,1)
      invalidate()
    }
    scroll()
    window.addEventListener('pointermove',pointer,{passive:true})
    window.addEventListener('scroll',scroll,{passive:true})
    return ()=>{
      window.removeEventListener('pointermove',pointer)
      window.removeEventListener('scroll',scroll)
    }
  },[invalidate,visible])
  useFrame(({camera},delta)=>{
    if(!visible) return
    const [x,y,scroll]=aim.current
    const g=group.current
    const damp = (a,b)=>MathUtils.damp(a,b,5,Math.min(delta,.05))
    const rx = y*.21 + scroll*.38, ry=x*.26-scroll*.16
    g.rotation.x=damp(g.rotation.x,rx)
    g.rotation.y=damp(g.rotation.y,ry)
    camera.position.y=damp(camera.position.y,scroll*8)
    const light = x*.55 + y*.25 + scroll*1.1
    const shift = damp(g.children[0].material.uniforms.uShift.value, light)
    for (const mesh of g.children) mesh.material.uniforms.uShift.value = shift
    if(Math.abs(rx-g.rotation.x)+Math.abs(ry-g.rotation.y)+Math.abs(light-shift)+Math.abs(scroll*8-camera.position.y)>.0008) invalidate()
  })
  return <>
    <OrthographicCamera makeDefault position={[0,0,110]} zoom={width/100} near={1} far={200}/>
    <group ref={group}>{spines.map((line,i)=><Fold key={i} line={line} material={mat} detail={detail}/>)}</group>
  </>
}

export default function Scene({visible}) {
  const detail = window.innerWidth>=768 && (navigator.hardwareConcurrency ?? 8)>4
  return <Canvas frameloop="demand" dpr={[1,detail?animation.maxDpr:1]} gl={{alpha:true,antialias:detail,powerPreference:'low-power'}} events={undefined}>
    <Metal visible={visible} detail={detail}/>
  </Canvas>
}
