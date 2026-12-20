'use client'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, GitBranch } from 'lucide-react'
import { BrandIcon } from '@/components/layout/Socials'
import { socials } from '@/data/socials'
import s from './Activity.module.css'

const profiles = {
  GitHub: { id:'github', description:'Public repositories' },
  LeetCode: { id:'leetcode', description:'Data structures and algorithm practice' },
  LinkedIn: { id:'linkedin', description:'Professional updates and connections' },
}

function RepositoryList({ data }) {
  const [latest,...more] = data.repositories
  function link(repo) {
    return <a key={repo.url} href={repo.url} rel="noopener noreferrer" target="_blank">
      <GitBranch aria-hidden size={17}/><b>{repo.name}</b>{repo.language && <span>{repo.language}</span>}
    </a>
  }
  return <>
    {link(latest)}
    {more.length>0 && <details><summary>More repositories</summary>{more.map(link)}</details>}
  </>
}

export default function Activity() {
  const [data,setData] = useState(null)
  const el = useRef(null)
  useEffect(()=>{
    const controller = new AbortController()
    const observer = new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) return
      observer.disconnect()
      fetch('/api/github',{signal:controller.signal})
        .then(response=>response.ok ? response.json() : null)
        .then(result=>{ if(result?.ok) setData(result) })
        .catch(()=>{}) // The direct profile link remains available.
    },{rootMargin:'500px'})
    observer.observe(el.current)
    return ()=>{ observer.disconnect();controller.abort() }
  },[])
  return <section className={'section '+s.activity} ref={el} id="activity">
    <div className={'wrap '+s.layout}>
      <h2 data-reveal="">Coding profiles</h2>
      <div>{socials.map(({name,url})=>
        <div className={s.record} key={name} id={profiles[name]?.id}>
          <a href={url} target="_blank" rel="noopener noreferrer" className={s.profile}>
            <BrandIcon name={name}/>
            <div><h3>{name}</h3>
              <span>{name==='GitHub' && data
                ? data.publicRepos+' public '+(data.publicRepos===1?'repository':'repositories')
                : profiles[name]?.description}</span>
            </div>
            <ArrowUpRight aria-hidden/>
          </a>
          {name==='GitHub' && <div className={s.activitySlot}>
            <p>{data?.latestPush
              ? 'Latest push · ' + new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(data.latestPush))
              : 'Recent activity'}</p>
            {data?.repositories.length ? <RepositoryList data={data}/> :
              <a href={url+'?tab=repositories'} rel="noopener noreferrer" target="_blank"><GitBranch aria-hidden size={17}/>Browse repositories</a>}
          </div>}
        </div>)}</div>
    </div>
  </section>
}
