import { test, expect } from '@playwright/test'
import { projects } from '../src/data/projects.js'

const published = projects.filter(project => project.published).sort((a, b) => a.order - b.order)
const waste = published.find(project => project.slug === 'wastelens-ai')
const video = published.find(project => project.slug === 'video-streaming')

test.use({ reducedMotion: 'reduce' })

async function checkImage(image, path) {
  await image.scrollIntoViewIfNeeded()
  const displayedFile = await image.evaluate(async element => {
    await element.decode()
    const url = new URL(element.currentSrc)
    return url.searchParams.get('url') || url.pathname
  })
  expect(displayedFile).toBe(path)
}

async function checkFits(container) {
  expect(await container.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true)
}

test('featured case study shows real screens, links and technical details, and traps keyboard focus', async ({ page }) => {
  await page.goto('/#work')
  const feature = page.locator('[data-featured="wastelens-ai"]')
  await expect(feature.getByRole('heading', { name: waste.title })).toBeVisible()
  await checkImage(feature.getByAltText(waste.coverAlt), waste.coverImage)
  await checkImage(feature.getByAltText(waste.mobileAlt), waste.mobileImage)
  await expect(feature.getByRole('link', { name: 'Live demo' })).toHaveAttribute('href', waste.liveUrl)

  const opener = feature.getByRole('button', { name: 'View case study for WasteLens AI' })
  await opener.press('Enter')
  const dialog = page.getByRole('dialog', { name: waste.title })
  const close = dialog.getByRole('button', { name: 'Close case study' })
  const fullSize = dialog.getByRole('link', { name: /Open full-size screenshot/ })
  await expect(close).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(fullSize).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(close).toBeFocused()
  await expect(dialog.getByRole('link', { name: 'View Live Project' })).toHaveAttribute('href', waste.liveUrl)
  await expect(dialog.getByRole('link', { name: 'View Source Code' })).toHaveAttribute('href', waste.githubUrl)
  await expect(dialog).toContainText('demonstration data')
  await expect(dialog).toContainText(waste.architecture)
  await expect(dialog.locator('code')).toHaveText(waste.database.flatMap(row => row.tables))
  for (const rule of waste.rules) await expect(dialog).toContainText(rule.explanation)

  for (const { src, alt } of waste.screenshots) {
    await checkImage(dialog.getByRole('img', { name: alt }), src)
    await expect(fullSize).toHaveAttribute('href', src)
    await dialog.getByRole('button', { name: 'Next screenshot' }).press('Enter')
  }
  await expect(fullSize).toHaveAttribute('href', waste.screenshots[0].src)
  await dialog.getByRole('button', { name: 'Previous screenshot' }).click()
  await expect(fullSize).toHaveAttribute('href', waste.screenshots.at(-1).src)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
})

test('search and category filters intersect, announce counts and reset from an empty result', async ({ page }) => {
  await page.goto('/#work')
  await page.getByRole('link', { name: 'Explore all projects' }).click()
  const explorer = page.getByRole('region', { name: 'Project explorer' })
  const search = explorer.getByRole('searchbox', { name: 'Search projects' })
  const category = explorer.getByRole('combobox', { name: 'Project category' })
  const titles = explorer.getByRole('article').getByRole('button')
  const count = explorer.getByRole('status')
  await expect(titles).toHaveText(published.map(project => project.title))
  await search.fill('  FLASK   wasteLens  ')
  await expect(titles).toHaveText([waste.title])
  await expect(count).toHaveText('1 matching project')
  await category.selectOption(video.category)
  await expect(count).toHaveText('0 matching projects')
  await expect(titles).toHaveCount(0)
  await explorer.getByRole('button', { name: 'Clear filters' }).click()
  await expect(search).toBeFocused()
  await expect(search).toHaveValue('')
  await expect(category).toHaveValue('')
  await expect(count).toHaveText(published.length + ' matching projects')
  await expect(titles).toHaveCount(published.length)
})

test('streaming project opens from the index without placeholder links or screenshot controls', async ({ page }) => {
  await page.goto('/#project-explorer')
  const card = page.locator('[data-project="video-streaming"]')
  await expect(card.getByRole('link')).toHaveCount(0)
  await checkImage(card.getByRole('img'), video.coverImage)
  const opener = card.getByRole('button')
  await opener.click()
  const dialog = page.getByRole('dialog', { name: video.title })
  await expect(dialog).toContainText(video.technologies.join(', '))
  await expect(dialog.getByRole('listitem')).toHaveText(video.features)
  await checkImage(dialog.getByRole('img'), video.coverImage)
  await expect(dialog.getByRole('link')).toHaveCount(0)
  await expect(dialog.getByRole('button', { name: /screenshot/i })).toHaveCount(0)
  await expect(dialog).not.toContainText(/pending|coming soon/i)
  await page.keyboard.press('Tab')
  const close = dialog.getByRole('button', { name: 'Close case study' })
  await expect(close).toBeFocused()
  await close.click()
  await expect(opener).toBeFocused()
})

test.describe('phone project explorer', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true })

  test('touch navigation and scrolling keep the close button reachable and preserve filters', async ({ page }) => {
    await page.goto('/#project-explorer')
    const explorer = page.locator('#project-explorer')
    const category = explorer.getByRole('combobox')
    await category.selectOption('Sustainability')
    const opener = explorer.getByRole('button', { name: 'View case study for WasteLens AI' })
    await checkFits(explorer)
    await opener.tap()
    const dialog = page.getByRole('dialog', { name: waste.title })
    await dialog.getByRole('button', { name: 'Next screenshot' }).tap()
    await checkImage(dialog.getByRole('img'), waste.screenshots[1].src)
    const lastRule = dialog.getByText(waste.rules.at(-1).explanation)
    const close = dialog.getByRole('button', { name: 'Close case study' })
    for (const viewport of [{ width: 320, height: 568 }, { width: 568, height: 320 }]) {
      await page.setViewportSize(viewport)
      await lastRule.scrollIntoViewIfNeeded()
      await expect(lastRule).toBeInViewport()
      await expect(close).toBeInViewport({ ratio: 1 })
      await checkFits(dialog)
    }
    await close.tap()
    await expect(dialog).toBeHidden()
    await expect(category).toHaveValue('Sustainability')
    await expect(opener).toBeFocused()
  })
})
