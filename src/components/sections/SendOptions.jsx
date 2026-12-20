'use client'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Copy, Mail, Send, X } from 'lucide-react'
import s from './SendOptions.module.css'

function compose(email, { name, email: visitor, enquiryType, subject, message }) {
  const body = [
    'Hello Juber Ansari,', '', 'Name: '+name, 'Email: '+visitor,
    'Enquiry Type: '+enquiryType, 'Subject: '+subject, '',
    'Message:', message, '', 'Regards,', name,
  ].join('\r\n')
  const encode = encodeURIComponent
  const gmail = 'https://mail.google.com/mail/?view=cm&fs=1&to='+encode(email)
    +'&su='+encode(subject)+'&body='+encode(body)
  const mailto = 'mailto:'+email+'?subject='+encode(subject)+'&body='+encode(body)
  return { body, gmail, mailto }
}

export default function SendOptions({draft,email,onDirect,onDismiss}) {
  const modal = useRef(null)
  const [available,setAvailable] = useState(false)
  const [copy,setCopy] = useState('')
  const {body,gmail,mailto} = compose(email,draft)
  useEffect(()=>{
    const el = modal.current
    el.showModal()
    const controller = new AbortController()
    fetch('/api/contact',{cache:'no-store',signal:controller.signal})
      .then(response=>response.ok ? response.json() : null)
      .then(data=>setAvailable(data?.direct===true))
      .catch(()=>{}) // Keep local composition available offline.
    return ()=>{
      controller.abort()
      el.close()
    }
  },[])

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(body)
      setCopy('copied')
    } catch { setCopy('manual') }
  }
  function composeElsewhere() {
    // Let the native link dispatch before removing the dialog.
    setTimeout(()=>onDismiss('Review your draft in your email app and press Send. If it didn’t open, choose Send Message again to copy the draft.'),0)
  }
  return <dialog className={s.dialog} ref={modal} aria-labelledby="send-title"
    onCancel={()=>onDismiss()} onClick={event=>{
      if (event.target!==modal.current) return
      const rect=modal.current.getBoundingClientRect()
      if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) onDismiss()
    }}>
    <button type="button" className={s.close} aria-label="Close send options" onClick={()=>onDismiss()}><X aria-hidden/></button>
    <h2 id="send-title">How would you like to send your message?</h2>
    <p>To {email}</p>
    <a href={gmail} target="_blank" rel="noopener noreferrer" onClick={composeElsewhere}>
      <Mail aria-hidden/><span>Open Gmail<small>Review and send in a new tab.</small></span><ArrowUpRight aria-hidden/>
    </a>
    <a href={mailto} onClick={composeElsewhere}>
      <Send aria-hidden/><span>Open Default Email App<small>Review and send on your device.</small></span><ArrowUpRight aria-hidden/>
    </a>
    {available && <button className={s.direct} onClick={()=>onDirect(draft)}>
      <Send aria-hidden/><span>Send Directly Through Website<small>Send now without opening another app.</small></span>
    </button>}
    <div className={s.actions}>
      <button onClick={copyMessage}><Copy size={17} aria-hidden/>Copy Message</button>
      <button onClick={()=>onDismiss()}>Cancel</button>
    </div>
    <div role="status">{copy==='copied'?'Message copied. Paste it into your email app.':copy==='manual'?'Select and copy the message below.':''}</div>
    {copy==='manual' && <textarea aria-label="Message to copy" readOnly value={body} onFocus={e=>e.target.select()} rows={6}/>}
  </dialog>
}
