import {test,expect} from '@playwright/test'
import {profile} from '../src/data/profile.js'

for (const width of [320,390,1440]) {
  test('review, cancel, copy and compose at '+width, async({browser,baseURL})=>{
    const page=await browser.newPage({baseURL,viewport:{width,height:width===320?568:844},hasTouch:width<600,reducedMotion:'reduce'})
    const activate=el=>width<600?el.tap():el.click()
    const errors=[],posts=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('request',r=>{if(r.method()==='POST')posts.push(r.url())})
    await page.route('**/api/contact',route=>route.fulfill({json:{direct:false}}))
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{
        if(innerWidth===320) throw Error('denied')
        window.copied=value
      }}})
      document.addEventListener('click',e=>{
        const a=e.target.closest('dialog a')
        if(a){e.preventDefault();window.activation=a.href}
      },true)
    })
    await page.goto('/#contact',{waitUntil:'networkidle'})
    const data={name:'Ana López',email:'visitor+web@example.org',subject:'R&D + 50% #1?',enquiryType:'Project Collaboration',message:'Hello & नमस्ते!\nLine 2 + ? / # %'}
    for(const [name,value] of Object.entries(data)){
      const field=page.locator('#contact-'+name)
      if(name==='enquiryType')await field.selectOption(value)
      else await field.fill(value)
    }
    const send=page.getByRole('button',{name:'Send Message'})
    const dialog=page.getByRole('dialog')
    const body=['Hello Juber Ansari,','','Name: '+data.name,'Email: '+data.email,'Enquiry Type: '+data.enquiryType,'Subject: '+data.subject,'','Message:',data.message,'','Regards,',data.name].join('\n')
    const normalize=s=>s.replaceAll('\r\n','\n')
    await activate(send)
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText(/Send Directly/)).toHaveCount(0)
    await activate(dialog.getByText('Copy Message'))
    if(width===320)await expect(dialog.locator('textarea')).toHaveValue(body)
    else expect(normalize(await page.evaluate(()=>window.copied))).toBe(body)
    await activate(dialog.getByText('Cancel'))
    await expect(dialog).toBeHidden()
    await expect(page.locator('#contact-message')).toHaveValue(data.message)
    await activate(send)
    await activate(dialog.getByLabel('Close send options'))
    await activate(send)
    await page.keyboard.press('Escape')
    for(const gmail of [true,false]){
      await activate(send)
      await activate(dialog.getByRole('link',{name:gmail?/Open Gmail/:/Open Default/}))
      const url=new URL(await page.evaluate(()=>window.activation))
      expect(gmail?url.origin+url.pathname:url.protocol).toBe(gmail?'https://mail.google.com/mail/':'mailto:')
      expect(gmail?url.searchParams.get('to'):url.pathname).toBe(profile.email)
      expect(url.searchParams.get(gmail?'su':'subject')).toBe(data.subject)
      expect(normalize(url.searchParams.get('body'))).toBe(body)
      await expect(dialog).toBeHidden()
      await expect(page.locator('form [role=status]')).toContainText('press Send')
    }
    expect(posts).toEqual([])
    expect(errors).toEqual([])
    await page.close()
  })
}

test('mobile network follows touch, scrolls, resizes and cleans up',async({browser,baseURL})=>{
  const page=await browser.newPage({baseURL,viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto('/',{waitUntil:'networkidle'})
  await expect(page.locator('canvas')).toHaveCount(1)
  const before=await page.evaluate(()=>window.VANTA.current.camera.tx)
  await page.touchscreen.tap(30,140)
  await expect.poll(()=>page.evaluate(()=>window.VANTA.current.camera.tx)).not.toBe(before)
  const cdp=await page.context().newCDPSession(page)
  for(const y of [640,560,450,330,180,80])await cdp.send('Input.dispatchTouchEvent',{type:y===640?'touchStart':'touchMove',touchPoints:[{x:200,y}]})
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(200)
  await expect.poll(()=>page.locator('[data-mask] img').first().evaluate(el=>el.style.transform)).toContain('scale')
  await page.setViewportSize({width:844,height:390})
  await expect.poll(()=>page.evaluate(()=>window.VANTA.current.width)).toBe(844)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await expect(page.locator('canvas')).toHaveCount(1)
  expect(errors).toEqual([])
  await page.close()
})

test('before hydration visitors can reach More, skills and the direct email link',async({browser,baseURL})=>{
  const page=await browser.newPage({baseURL,javaScriptEnabled:false,hasTouch:true,viewport:{width:390,height:844}})
  await page.goto('/')
  await page.locator('[aria-controls=mobile-nav]').tap()
  await page.locator('#mobile-nav').getByText('Contact').tap()
  await page.waitForURL(/#contact$/)
  await expect(page.locator('#mobile-nav')).toBeHidden()
  await expect(page.getByText('Email Me Directly')).toHaveAttribute('href','mailto:'+profile.email)
  await expect(page.locator('form [type=submit]')).toBeHidden()
  await page.getByText('Databases',{exact:true}).tap()
  await page.getByText('SQL',{exact:true}).tap()
  await expect(page.getByText(/A query can connect/)).toBeVisible()
  await page.close()
})
