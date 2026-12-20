'use client'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, LoaderCircle } from 'lucide-react'
import { enquiryTypes, contactLimits } from '@/lib/contact-fields'
import useHydrated from '@/lib/useHydrated'
import SendOptions from './SendOptions'
import s from './Contact.module.css'

const fields = [
  { name:'name', label:'Full Name', autoComplete:'name' },
  { name:'email', label:'Email Address', type:'email', autoComplete:'email' },
  { name:'subject', label:'Subject' },
  { name:'enquiryType', label:'Enquiry Type' },
  { name:'message', label:'Message' },
]

function validate(form) {
  const errors = {}
  for (const {name} of fields) {
    const input = form.elements.namedItem(name)
    const value = input.value.trim()
    const min = contactLimits[name]?.min
    if (!value) errors[name]='This field is required.'
    else if (name==='email' && (input.validity.typeMismatch || !/^\S+@\S+\.\S+$/.test(value))) {
      errors[name]='Enter an address like name@example.com.'
    } else if (min && value.length<min) errors[name]='Enter at least '+min+' characters.'
  }
  return errors
}

export default function ContactForm({email}) {
  const ready = useHydrated()
  const [draft,setDraft] = useState(null)
  const [state,setState] = useState('ready')
  const [errors,setErrors] = useState({})
  const [feedback,say] = useState('')
  const pending = useRef(false)
  const form = useRef(null)
  const submitButton = useRef(null)
  const firstError = useRef(null)
  const sending = state==='sending'

  useEffect(()=>{
    if (firstError.current) form.current.elements.namedItem(firstError.current)?.focus()
    firstError.current = null
  },[errors])

  function edit(event) {
    const name=event.target.name
    if(errors[name]) setErrors(previous=>({ ...previous, [name]:undefined }))
    if(!pending.current && feedback) say('')
  }

  function submit(event) {
    event.preventDefault()
    if (pending.current) return
    const el=event.currentTarget
    const issues=validate(el)
    firstError.current=Object.keys(issues)[0]
    setErrors(issues)
    if (Object.keys(issues).length) {
      setState('invalid')
      say('Please check the highlighted fields.')
      return
    }
    say('')
    setState('ready')
    setDraft(Object.fromEntries(new FormData(el)))
  }

  async function direct(body) {
    if (pending.current) return
    setDraft(null)
    const el = form.current
    pending.current = true
    setState('sending')
    say('Sending your message…')
    try {
      const response = await fetch('/api/contact', {
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(body),signal:AbortSignal.timeout(15500),
      })
      const result = await response.json()
      if (response.ok && result.ok===true) {
        el.reset()
        say(result.message)
        setState('sent')
      } else {
        say(result.message || 'Your message could not be sent.')
        firstError.current=Object.keys(result.errors || {})[0]
        setErrors(result.errors || {})
        setState('failure')
      }
    } catch {
      setState('failure')
      say('I couldn’t confirm delivery. Check your connection or use the email link.')
    } finally {
      pending.current=false
    }
  }

  return <>
  <form ref={form} className={s.form} onSubmit={submit} onInput={edit} noValidate method="dialog">
    <div hidden aria-hidden="true">
      <label>Website<input autoComplete="off" name="website" tabIndex={-1}/></label>
    </div>
    {fields.map(({name,label,type,autoComplete})=>{
      const props={
        id:'contact-'+name,name,required:true,disabled:sending,
        'aria-invalid':errors[name]?'true':undefined,
        'aria-describedby':errors[name]?name+'-error':undefined,
        maxLength:contactLimits[name]?.max, minLength:contactLimits[name]?.min,
        autoComplete:autoComplete||'off',
      }
      return <div key={name} className={name==='message'?s.wide:undefined}>
        <label htmlFor={props.id}>{label}</label>
        {name==='enquiryType'
          ? <select {...props}>{enquiryTypes.map(item=><option key={item}>{item}</option>)}</select>
          : name==='message'? <textarea {...props} rows={5}/>
          : <input {...props} type={type||'text'} spellCheck={false}/>}
        {errors[name] && <small id={name+'-error'}>{errors[name]}</small>}
      </div>
    })}
    <noscript>Use Email Me Directly to compose your message.</noscript>
    <div className={s.send}>
      <button ref={submitButton} disabled={!ready || sending} className="btn primary" type="submit">
        {sending ? <>Sending… <LoaderCircle aria-hidden className={s.spinner}/></> : <>Send Message <ArrowUpRight aria-hidden/></>}
      </button>
      <a href={'mailto:'+email}>Email Me Directly <ArrowUpRight size={16} aria-hidden/></a>
    </div>
    <div role="status" aria-live="polite" className={s.feedback} data-state={state}>{feedback}</div>
  </form>
  {draft && <SendOptions email={email} draft={draft} onDirect={direct}
    onDismiss={message=>{
      setDraft(null)
      say(message || '')
      requestAnimationFrame(()=>submitButton.current?.focus({preventScroll:true}))
    }}/>}
  </>
}
