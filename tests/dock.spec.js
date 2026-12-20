import { test, expect } from '@playwright/test'
import { navigation } from '../src/config/navigation.js'
import { profile } from '../src/data/profile.js'

test.use({reducedMotion:'reduce'})
for (const [width,height] of [[320,568],[360,740],[390,844],[414,896],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080]]) {
  test('all dock destinations and clearance at '+width,async({browser,baseURL})=>{
    const phone=width<672, touch=width<1120
    const page=await browser.newPage({baseURL,viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'})
    await page.goto('/#skills',{waitUntil:'networkidle'})
    const dock=page.getByRole('navigation',{name:'Main'})
    const more=page.getByRole('button',{name:'More',exact:true})
    const menu=page.locator('#mobile-nav')
    const activate=el=>touch?el.tap():el.click()
    await expect(dock.getByRole('link',{name:'Skills'})).toHaveAttribute('aria-current','location')
    await expect(dock.getByRole('link')).toHaveCount(phone?4:7)
    const rect=await dock.boundingBox()
    expect(touch?rect.y>height-100:rect.x>width-100).toBe(true)
    for(const {id,label,compact} of navigation) {
      const hidden=phone&&!compact
      if(hidden) await more.tap()
      const link=(hidden?menu:dock).getByRole('link',{name:label,exact:true})
      await expect(link).toHaveAttribute('href','#'+id)
      const box=await link.boundingBox()
      expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44)
      await activate(link)
      await expect(menu).toBeHidden()
      await expect.poll(()=>page.locator('#'+id).evaluate(el=>Math.abs(el.getBoundingClientRect().top))).toBeLessThan(3)
      await expect(hidden?more:link).toHaveAttribute('aria-current','location')
    }
    await page.goBack()
    await expect(page.locator('#credentials')).toBeInViewport()
    await page.goForward()
    await expect(page.locator('#contact')).toBeInViewport()
    if(phone){
      await more.tap()
      const popup=page.waitForEvent('popup')
      await menu.getByText('Resume').tap()
      const tab=await popup
      await expect(tab).toHaveURL(new URL(profile.resume,baseURL).href)
      await tab.close()
      await more.tap()
      await page.touchscreen.tap(20,30)
      await expect(menu).toBeHidden()
    }
    await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight))
    const bottom=await page.getByText('Back to top').boundingBox()
    if(touch) expect(bottom.y+bottom.height).toBeLessThan(rect.y)
    await activate(page.getByText('Back to top'))
    await expect(dock.getByRole('link',{name:'Home'})).toHaveAttribute('aria-current','location')
    await activate(page.getByLabel('Juber Ansari home'))
    await page.close()
  })
}

test('keyboard traversal, hover, manual scroll and rotation',async({page})=>{
  await page.goto('/',{waitUntil:'networkidle'})
  const dock=page.getByRole('navigation',{name:'Main'})
  const work=dock.getByRole('link',{name:'Work'})
  await work.hover()
  await expect(work.getByText('Work')).toHaveCSS('opacity','1')
  await work.focus()
  await page.keyboard.press('ArrowDown')
  await expect(dock.getByRole('link',{name:'Credentials'})).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#credentials')).toBeInViewport()
  await page.locator('#about').evaluate(el=>el.scrollIntoView())
  await expect(dock.getByRole('link',{name:'About'})).toHaveAttribute('aria-current','location')
  await page.setViewportSize({width:390,height:844})
  const more=page.getByRole('button',{name:'More',exact:true})
  await more.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await expect(more).toBeFocused()
  await more.click()
  await page.setViewportSize({width:844,height:390})
  await expect(page.locator('#mobile-nav')).toBeHidden()
  await expect(dock.getByRole('link')).toHaveCount(7)
})
