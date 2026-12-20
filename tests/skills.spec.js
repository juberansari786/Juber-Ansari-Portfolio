import { test, expect } from '@playwright/test'
import { skills, contexts } from '../src/data/skills.js'
import { learning } from '../src/data/learning.js'

for (const mobile of [false,true]) {
  test.describe('Technical skills on '+(mobile?'phone':'desktop'),()=>{
    test.use(mobile
      ? {viewport:{width:320, height:568}, hasTouch:true, isMobile:true, reducedMotion:'reduce'}
      : {viewport:{width:1280, height:800}, reducedMotion:'no-preference'})

    test('every category, technology note and learning group responds to input',async({page})=>{
      const interact = target=>mobile ? target.tap() : target.click()
      await page.goto('/#skills',{waitUntil:'networkidle'})
      const section=page.locator('#skills')
      for (const [index,{title,items,note}] of skills.entries()) {
        const category=section.getByRole('button',{name:title,exact:true})
        const panel=section.getByRole('region',{name:title,exact:true})
        if (mobile && index===0) {
          await category.tap()
          await expect(category).toHaveAttribute('aria-expanded','false')
          await expect(panel).toBeHidden()
        }
        await interact(category)
        await expect(category).toHaveAttribute('aria-expanded','true')
        await expect(section.getByRole('region')).toHaveCount(1)
        await expect(panel).toBeVisible()
        await expect(category).toBeInViewport({ratio:1})
        const detail=panel.locator('p')
        if (index!==0 || mobile) await expect(detail).toHaveText(note)
        for (const name of items) {
          if (!Object.hasOwn(contexts,name)) {
            await expect(panel.getByText(name,{exact:true})).toBeVisible()
            continue
          }
          const node=panel.getByRole('button',{name,exact:true})
          await interact(node)
          await expect(node).toHaveAttribute('aria-pressed','true')
          await expect(panel.locator('[aria-pressed=true]')).toHaveCount(1)
          await expect(detail).toHaveText(contexts[name])
          const box=await node.boundingBox()
          expect(box.width,name).toBeGreaterThanOrEqual(44)
          expect(box.height,name).toBeGreaterThanOrEqual(44)
          expect(box.x+box.width,name).toBeLessThanOrEqual(page.viewportSize().width)
        }
        const pinned=panel.locator('[aria-pressed=true]')
        if (await pinned.count()) {
          await interact(pinned)
          await expect(detail).toHaveText(note)
        }
      }
      for (const {title,topics} of learning) {
        const summary=page.locator('#learning summary').filter({hasText:title})
        const group=summary.locator('..')
        await interact(summary)
        await expect(group.locator('ul')).toBeVisible()
        for (const topic of topics) await expect(group.locator('ul')).toContainText(topic.name||topic)
        await interact(summary)
        await expect(group.locator('ul')).toBeHidden()
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize().width)
    })
  })
}

test('keyboard and pointer previews respect a saved selection, Escape returns to its category',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/#skills',{waitUntil:'networkidle'})
  const section=page.locator('#skills')
  const headings=section.locator('h3 button')
  await headings.first().focus()
  await page.keyboard.press('End')
  await expect(headings.last()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(headings.first()).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(headings.last()).toBeFocused()
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(headings.nth(1)).toHaveAttribute('aria-expanded','true')
  const panel=section.getByRole('region')
  const nodes=panel.getByRole('button')
  const detail=panel.locator('p')
  await page.keyboard.press('Tab')
  await expect(nodes.first()).toBeFocused()
  await expect(detail).toHaveText(contexts.HTML)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Space')
  await expect(nodes.nth(1)).toHaveAttribute('aria-pressed','true')
  await page.keyboard.press('ArrowLeft')
  await expect(detail).toHaveText(contexts.HTML)
  await page.keyboard.press('Shift+Tab')
  await expect(detail).toHaveText(contexts.CSS)
  await nodes.nth(2).hover()
  await expect(detail).toHaveText(contexts['React.js'])
  await headings.nth(1).hover()
  await expect(detail).toHaveText(contexts.CSS)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Escape')
  await expect(headings.nth(1)).toBeFocused()
  await expect(detail).toHaveText(skills[1].note)
})

test('a collapsed mobile accordion reopens when the two-column layout returns',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.setViewportSize({width:390,height:844})
  await page.goto('/#skills',{waitUntil:'networkidle'})
  const section=page.locator('#skills')
  await section.locator('h3 button').first().click()
  await expect(section.getByRole('region')).toHaveCount(0)
  await page.setViewportSize({width:768,height:1024})
  await expect(section.getByRole('region')).toHaveCount(1)
  await expect(section.getByRole('region')).toContainText(skills[0].note)
})
