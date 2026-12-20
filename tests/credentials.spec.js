import { test, expect } from '@playwright/test'
import { certificates } from '../src/data/certificates.js'
import { experience } from '../src/data/experience.js'

test.use({ reducedMotion: 'reduce' })

async function checkScan(image, certificate) {
  await expect(image).toHaveAttribute('src', certificate.image)
  await image.scrollIntoViewIfNeeded()
  const scan = await image.evaluate(async element => {
    await element.decode()
    const rect = element.getBoundingClientRect()
    return {
      width: element.naturalWidth,
      height: element.naturalHeight,
      ratio: rect.width / rect.height,
    }
  })
  expect(scan.width).toBe(certificate.width)
  expect(scan.height).toBe(certificate.height)
  expect(scan.ratio).toBeCloseTo(certificate.width / certificate.height, 2)
}

test('gallery keeps every original in proportion and preserves the layout between scans', async ({ page }) => {
  await page.goto('/#credentials')
  const gallery = page.locator('#credentials')
  const previews = gallery.getByRole('button', { name: /^Show / })
  await expect(previews).toHaveCount(certificates.length)
  await page.evaluate(() => document.fonts.ready)
  const height = await gallery.evaluate(section => section.clientHeight)

  for (const [index, certificate] of certificates.entries()) {
    await expect(previews.nth(index)).toHaveAttribute('aria-pressed', 'true')
    await expect(gallery.getByRole('heading', { name: certificate.title })).toBeVisible()
    await checkScan(gallery.getByRole('button', { name: /^Enlarge/ }).locator('img'), certificate)
    if (certificate.credentialId) {
      await expect(gallery.getByText(certificate.credentialId, { exact: true })).toBeVisible()
    }
    expect(await gallery.evaluate(section => section.clientHeight)).toBe(height)
    await gallery.getByRole('button', { name: 'Next certificate' }).click()
  }
  await expect(previews.first()).toHaveAttribute('aria-pressed', 'true')
  await previews.first().press('ArrowLeft')
  await expect(previews.last()).toBeFocused()
  await expect(previews.last()).toHaveAttribute('aria-pressed', 'true')
})

test('viewer traps focus, supports keyboard zoom and navigation, then restores focus', async ({ page }) => {
  await page.goto('/#credentials')
  const trigger = page.locator('#credentials').getByRole('button', { name: /^View Certificate/ })
  await trigger.press('Enter')
  const viewer = page.getByRole('dialog')
  const close = viewer.getByRole('button', { name: 'Close viewer' })
  const zoom = viewer.getByRole('button', { name: /Reset zoom/ })
  await expect(close).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(viewer.getByRole('button', { name: 'Next certificate' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(close).toBeFocused()

  const scan = viewer.getByRole('img')
  await checkScan(scan, certificates[0])
  const original = await scan.boundingBox()
  await page.keyboard.press('+')
  await expect(zoom).toHaveText('150%')
  expect((await scan.boundingBox()).width / original.width).toBeCloseTo(1.5, 1)
  await page.keyboard.press('-')
  await expect(zoom).toHaveText('100%')
  await page.keyboard.press('=')
  await page.keyboard.press('0')
  await expect(zoom).toHaveText('100%')
  await page.keyboard.press('+')
  await page.keyboard.press('ArrowRight')
  await expect(zoom).toHaveText('100%')
  await checkScan(scan, certificates[1])
  await page.keyboard.press('ArrowLeft')
  await checkScan(scan, certificates[0])
  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
  await expect(trigger).toBeFocused()
})

async function checkInternships(page, activate) {
  await page.goto('/#experience', { waitUntil: 'networkidle' })
  const timeline = page.locator('#experience')
  const entries = timeline.getByRole('listitem')
  await expect(entries).toHaveCount(experience.length)
  for (const [index, entry] of experience.entries()) {
    const row = entries.nth(index)
    await expect(row.getByRole('heading', { name: entry.role })).toBeVisible()
    await expect(row).toContainText(entry.period)
    const trigger = row.getByRole('button', { name: /^View Certificate/ })
    if (!entry.certificateId) {
      await expect(trigger).toHaveCount(0)
      continue
    }
    const certificate = certificates.find(item => item.id === entry.certificateId)
    expect(certificate).toBeDefined()
    await activate(trigger)
    const viewer = page.getByRole('dialog', { name: certificate.title })
    await checkScan(viewer.getByRole('img'), certificate)
    await activate(viewer.getByRole('button', { name: 'Close viewer' }))
    await expect(viewer).toBeHidden()
    await expect(trigger).toBeFocused()
  }
}

for (const phone of [false, true]) {
  test.describe(phone ? 'phone gallery' : 'desktop gallery', () => {
    test.use(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : {})
    const activate = locator => phone ? locator.tap() : locator.click()

    test('each internship opens its own certificate and returns focus to that entry', async ({ page }) => {
      await checkInternships(page, activate)
    })

    test('every thumbnail, preview and View Certificate opens the selected original', async ({ page }) => {
      await page.goto('/#credentials', { waitUntil: 'networkidle' })
      const gallery = page.locator('#credentials')
      const thumbnails = gallery.getByRole('button', { name: /^Show / })
      const viewer = page.getByRole('dialog')
      const preview = gallery.getByRole('button', { name: /^Enlarge/ })
      const view = gallery.getByRole('button', { name: /^View Certificate/ })

      await activate(gallery.getByRole('button', { name: 'Previous certificate' }))
      await expect(thumbnails.last()).toHaveAttribute('aria-pressed', 'true')
      await activate(gallery.getByRole('button', { name: 'Next certificate' }))
      await expect(thumbnails.first()).toHaveAttribute('aria-pressed', 'true')

      for (const [index, certificate] of certificates.entries()) {
        const thumb = thumbnails.nth(index)
        await activate(thumb)
        await expect(thumb).toHaveAttribute('aria-pressed', 'true')
        await checkScan(preview.locator('img'), certificate)
        for (const trigger of [preview, view]) {
          await activate(trigger)
          await expect(viewer).toHaveAccessibleName(certificate.title)
          expect(await viewer.boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize() })
          const image = viewer.getByRole('img')
          await checkScan(image, certificate)
          await expect(image).toBeInViewport({ ratio: 0.99 })
          await activate(viewer.getByRole('button', { name: 'Close viewer' }))
          await expect(viewer).toBeHidden()
          await expect(trigger).toBeFocused()
        }
      }
    })
  })
}

test('zoom limits, mouse dragging, keyboard pan, and gallery selection after closing', async ({ page }) => {
  await page.goto('/#credentials', { waitUntil: 'networkidle' })
  const gallery = page.locator('#credentials')
  const trigger = gallery.getByRole('button', { name: /^Enlarge/ })
  await trigger.click()
  const viewer = page.getByRole('dialog')
  const area = viewer.getByRole('region')
  const zoomIn = viewer.getByRole('button', { name: 'Zoom in' })
  const zoomOut = viewer.getByRole('button', { name: 'Zoom out' })
  const reset = viewer.getByRole('button', { name: /Reset zoom/ })
  await expect(zoomOut).toBeDisabled()
  await expect(reset).toBeDisabled()
  for (let step = 0; step < 6; step++) await zoomIn.click()
  await expect(zoomIn).toBeDisabled()
  await expect(reset).toHaveText('400%')
  await zoomOut.click()
  await expect(reset).toHaveText('350%')
  const box = await area.boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  const offset = () => area.evaluate(node => [node.scrollLeft, node.scrollTop])
  const [left, top] = await offset()
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x - 100, y - 60, { steps: 5 })
  await page.mouse.up()
  expect(await offset()).toEqual([left + 100, top + 60])
  await area.press('ArrowLeft')
  await expect.poll(async () => (await offset())[0]).toBeLessThan(left + 100)
  await expect(viewer).toHaveAccessibleName(certificates[0].title)
  await reset.click()
  await expect(reset).toHaveText('100%')
  expect(await offset()).toEqual([0, 0])
  await viewer.getByRole('button', { name: 'Previous certificate' }).click()
  await checkScan(viewer.getByRole('img'), certificates.at(-1))
  await viewer.getByRole('button', { name: 'Next certificate' }).click()
  await viewer.getByRole('button', { name: 'Next certificate' }).click()
  await checkScan(viewer.getByRole('img'), certificates[1])
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await checkScan(trigger.locator('img'), certificates[1])
})

// Use real Chromium touch input so native scrolling and pointer cancellation run.
async function swipe(page, fromX, toX, y) {
  const client = await page.context().newCDPSession(page)
  try {
    const send = (type, x) => client.send('Input.dispatchTouchEvent', {
      type, touchPoints: x === undefined ? [] : [{ x, y }],
    })
    await send('touchStart', fromX)
    for (let n = 1; n <= 8; n++) await send('touchMove', fromX + (toX - fromX) * n / 8)
    await send('touchEnd')
  } finally {
    await client.detach()
  }
}

test.describe('phone certificate viewer', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true })

  test('swipe changes only fitted images and pans enlarged images', async ({ page }) => {
    await page.goto('/#credentials', { waitUntil: 'networkidle' })
    const preview = page.locator('#credentials').getByRole('button', { name: /^Enlarge/ })
    await preview.tap()
    const viewer = page.getByRole('dialog')
    const area = viewer.getByRole('region')
    await viewer.getByRole('button', { name: 'Zoom in' }).tap()
    const left = await area.evaluate(node => node.scrollLeft)
    await swipe(page, 260, 60, 300)
    await expect.poll(() => area.evaluate(node => node.scrollLeft)).toBeGreaterThan(left)
    await expect(viewer).toHaveAccessibleName(certificates[0].title)
    await page.keyboard.press('0')
    await expect(area).toHaveAttribute('tabindex', '-1')
    await swipe(page, 260, 236, 300)
    await expect(viewer).toHaveAccessibleName(certificates[0].title)
    await swipe(page, 260, 60, 300)
    await expect(viewer).toHaveAccessibleName(certificates[1].title)
    await swipe(page, 60, 260, 300)
    await expect(viewer).toHaveAccessibleName(certificates[0].title)
    await page.keyboard.press('Escape')
    await expect(preview).toBeFocused()
  })

  test('touch controls remain reachable in portrait and landscape', async ({ page }) => {
    await page.goto('/#credentials')
    const gallery = page.locator('#credentials')
    const preview = gallery.getByRole('button', { name: /^Enlarge/ })
    await gallery.getByRole('button', { name: /^Show / }).last().tap()
    await expect(preview.locator('img')).toHaveAttribute('src', certificates.at(-1).image)
    await preview.tap()
    const viewer = page.getByRole('dialog')
    const zoom = viewer.getByRole('button', { name: /Reset zoom/ })
    await expect(viewer).toBeVisible()
    for (const size of [{ width: 320, height: 568 }, { width: 568, height: 320 }]) {
      await page.setViewportSize(size)
      await checkScan(viewer.getByRole('img'), certificates.at(-1))
      const controlsFit = await viewer.getByRole('button').evaluateAll(buttons =>
        buttons.every(button => {
          const rect = button.getBoundingClientRect()
          return rect.width >= 44 && rect.height >= 44 && rect.left >= 0 && rect.top >= 0 &&
            rect.right <= innerWidth && rect.bottom <= innerHeight
        })
      )
      expect(controlsFit).toBe(true)
      await viewer.getByRole('button', { name: 'Zoom in' }).tap()
      await expect(zoom).toHaveText('150%')
      await viewer.getByRole('button', { name: 'Zoom out' }).tap()
      await expect(zoom).toHaveText('100%')
      await viewer.getByRole('button', { name: 'Zoom in' }).tap()
      await zoom.tap()
      await expect(zoom).toHaveText('100%')
      await viewer.getByRole('button', { name: 'Next certificate' }).tap()
      await checkScan(viewer.getByRole('img'), certificates[0])
      await viewer.getByRole('button', { name: 'Previous certificate' }).tap()
    }
    await viewer.getByRole('button', { name: 'Close viewer' }).tap()
    await expect(preview).toBeFocused()
  })
})
