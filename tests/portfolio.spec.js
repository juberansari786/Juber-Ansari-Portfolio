import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFile } from 'node:fs/promises'
import { profile } from '../src/data/profile.js'
import { socials } from '../src/data/socials.js'

test.describe('Navigation and accessible layout',()=>{
  test.use({reducedMotion:'reduce'})
  test('all section anchors, navigation, skills and roadmap',async({page})=>{
    const errors=[]
    page.on('pageerror', e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
    await page.goto('/',{waitUntil:'networkidle'})
    expect(await page.locator('a[href^="#"]').evaluateAll(links=>links.filter(link=>!document.getElementById(link.hash.slice(1))).map(link=>link.hash))).toEqual([])
    await page.keyboard.press('Tab')
    await expect(page.getByText('Skip to content')).toBeFocused()
    const nav=page.getByRole('navigation',{name:'Main'})
    for(const name of ['About','Skills','Experience','Work','Credentials','Contact','Home']){
      const link=nav.getByRole('link',{name,exact:true})
      await link.click()
      await expect(link).toHaveAttribute('aria-current','location')
      await expect(page.locator('#'+name.toLowerCase())).toBeInViewport()
    }
    await page.locator('#home').getByText('View My Work').click()
    await expect(page.locator('#work')).toBeInViewport()
    await page.locator('#home').getByText('Let’s Connect').click()
    await expect(page.locator('#contact')).toBeInViewport()
    await page.locator('#home').getByText('Open to opportunities').click()
    await expect(page.locator('#availability')).toBeInViewport()
    await page.getByText('Back to top').click()
    await expect(page.locator('#home')).toBeInViewport()
    await nav.getByRole('link',{name:'Skills'}).click()
    const controls=page.locator('#skills button[aria-controls]')
    for(const control of await controls.all()){
      await control.click()
      await expect(control).toHaveAttribute('aria-expanded','true')
      await expect(page.locator('#'+await control.getAttribute('aria-controls')+' li').first()).toBeVisible()
    }
    await page.locator('#skills').getByRole('button',{name:'Rule-based decision systems'}).click()
    await expect(page.locator('#skills p:visible')).toContainText('expires within two days')
    for(const summary of await page.locator('#education summary,#learning summary').all()) {
      await summary.press('Enter')
      await expect(summary.locator('..')).toHaveAttribute('open','')
    }
    await expect(page.locator('#learning')).not.toContainText(/Currently learning|Future goal/)
    await expect(page.locator('canvas')).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('phone menu works with tap and Escape, closes after selection',async({browser,baseURL})=>{
    const page=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,reducedMotion:'reduce',baseURL})
    await page.goto('/',{waitUntil:'networkidle'})
    const toggle=page.getByRole('button',{name:'More',exact:true})
    const menu=page.locator('#mobile-nav')
    await toggle.tap()
    await expect(menu).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await toggle.tap()
    await menu.getByText('Experience').tap()
    await expect(menu).toBeHidden()
    await expect(page.locator('#experience')).toBeInViewport()
    await toggle.tap()
    await page.getByRole('button',{name:'Close menu'}).tap()
    await expect(menu).toBeHidden()
    await page.close()
  })

  test('responsive content fits every target width, including rotated phones',async({page})=>{
    await page.goto('/',{waitUntil:'networkidle'})
    await page.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})))
    for(const [width,height] of [[320,568],[360,740],[375,812],[390,844],[414,896],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080]]){
      await page.setViewportSize({width,height})
      const issues=await page.evaluate(()=>{
        const bad=[]
        if(document.documentElement.scrollWidth>innerWidth)bad.push('page')
        for(const node of document.querySelectorAll('a:not(.skip),button,select,input,textarea,h1,h2,h3,h4,form')){
          const rect=node.getBoundingClientRect()
          if(rect.width && (rect.left < -1 || rect.right>innerWidth+1)) bad.push(node.tagName+' '+node.textContent.slice(0,60))
        }
        const name=document.querySelector('h1').getBoundingClientRect()
        const photo=document.querySelector('#home img').getBoundingClientRect()
        if(name.right>photo.left+photo.width*.42 && name.top<photo.top+photo.height*.3)bad.push('face overlap')
        return bad
      })
      expect(issues,'width '+width).toEqual([])
    }
  })

  test('automated accessibility checks on desktop and mobile',async({page})=>{
    for(const width of [1280,375]){
      await page.setViewportSize({width,height:820})
      await page.goto('/',{waitUntil:'networkidle'})
      const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
      expect(results.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
    }
  })
})

test('original PDF opens and downloads, social destinations and production metadata are genuine',async({page,request})=>{
  await page.goto('/',{waitUntil:'networkidle'})
  for(const social of socials) await expect(page.locator('#home a[aria-label="'+social.name+'"]')).toHaveAttribute('href',social.url)
  const pdf=await readFile('public'+profile.resume)
  const response=await request.get(profile.resume)
  expect(response.headers()['content-type']).toMatch(/application\/pdf/)
  expect(await response.body()).toEqual(pdf)
  const view=page.locator('#resume').getByText('View Resume')
  await expect(view).toHaveAttribute('target','_blank')
  await expect(view).toHaveAttribute('href',profile.resume)
  const opened=page.waitForEvent('popup')
  await view.click()
  const tab=await opened
  await expect(tab).toHaveURL(new RegExp(profile.resume+'$'))
  await tab.close()
  for(const id of ['home','resume']) {
    const file=page.waitForEvent('download')
    await page.locator('#'+id).getByText('Download Resume').click()
    expect(await readFile(await (await file).path())).toEqual(pdf)
  }
  const person=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
  expect(person.name).toBe(profile.name)
  expect(person.sameAs).toEqual(socials.map(i=>i.url))
  for(const path of ['/icon.svg','/social-image','/sitemap.xml','/robots.txt']) expect((await request.get(path)).ok()).toBeTruthy()
  await expect(page.locator('body')).not.toContainText(/Sustainable Technology Challenge|Software Engineering Innovation Recognition|Full Stack Development Hackathon|Unpublished explorer draft/)
})

test('WebGL responds to input, scroll effects run and context loss leaves static art',async({page})=>{
  await page.goto('/',{waitUntil:'networkidle'})
  const canvas=page.locator('.network canvas')
  await expect(canvas).toBeVisible()
  const art=page.locator('#home img[alt=""]')
  const initial=await page.evaluate(()=>[window.VANTA.current.t,window.VANTA.current.camera.tx])
  const before=await page.screenshot()
  await page.mouse.move(1310,190)
  await page.waitForTimeout(550)
  expect((await page.screenshot()).equals(before)).toBe(false)
  expect(await page.evaluate(()=>window.VANTA.current.t)).toBeGreaterThan(initial[0])
  expect(await page.evaluate(()=>window.VANTA.current.camera.tx)).not.toBe(initial[1])
  await expect(canvas).toHaveCSS('pointer-events','none')
  await page.evaluate(()=>scrollTo({top:520,behavior:'instant'}))
  await expect.poll(()=>page.locator('[data-mask] img').first().evaluate(el=>el.style.transform)).toContain('scale')
  await canvas.evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await expect(canvas).toHaveCount(0)
  await expect(art).toHaveCSS('opacity','1')
  await expect(page.locator('main h1')).toBeVisible()
})

test('no WebGL and failed GitHub request preserve portfolio links',async({page})=>{
  await page.addInitScript(()=>{window.WebGL2RenderingContext=undefined})
  await page.route('**/api/github',route=>route.fulfill({status:503,json:{ok:false}}))
  await page.goto('/',{waitUntil:'networkidle'})
  await page.waitForTimeout(1200)
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('#home img[alt=""]')).toBeVisible()
  await page.locator('#activity').scrollIntoViewIfNeeded()
  await expect(page.locator('#github a').first()).toHaveAttribute('href',socials.find(s=>s.name==='GitHub').url)
})

for (const phone of [false,true]){
  test('smooth navigation reaches Contact while activity loads on '+(phone?'phone':'desktop'),async({browser,baseURL})=>{
    const page=await browser.newPage({baseURL,reducedMotion:'no-preference',
      ...(phone?{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{})})
    await page.route('**/api/github',route=>route.fulfill({json:{
      ok:true, publicRepos:1, latestPush:'2026-11-30T16:32:26Z',
      repositories:[{name:'WasteLens-AI',url:'https://github.com/juberansari786/WasteLens-AI',language:'Python'}],
    }}))
    await page.goto('/',{waitUntil:'networkidle'})
    if(phone) await page.getByRole('button',{name:'More',exact:true}).tap()
    const nav = page.getByRole('navigation',{name:phone?'More destinations':'Main'})
    await nav.getByRole('link',{name:'Contact'}).click()
    await expect(page.locator('#github')).toContainText('Latest push')
    await expect.poll(()=>page.evaluate(()=>Math.abs(document.querySelector('#contact').getBoundingClientRect().top-document.querySelector('header').offsetHeight))).toBeLessThan(3)
    await page.close()
  })
}

