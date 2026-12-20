// Run separately against a running Next.js development server: node tests/future-project.mjs
import { mkdtempSync, readFileSync, rmSync, rmdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, expect } from '@playwright/test'
import sharp from 'sharp'

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3035'
const data = new URL('../src/data/projects.js', import.meta.url)
const images = fileURLToPath(new URL('../public/images/projects/', import.meta.url))
const original = readFileSync(data, 'utf8')
const hint = original.indexOf('// ADD YOUR NEW PROJECT HERE')
expect(hint).toBeGreaterThan(original.indexOf('export const projects = ['))

// Use the actual copy-and-paste example so a broken template breaks this check too.
const sample = original.slice(hint).match(/^  \/\/ \{\r?\n(?:  \/\/   .*\r?\n)+  \/\/ \},/m)
if (!sample) throw new Error('The commented project template is missing.')
const template = sample[0].replace(/^  \/\/ /gm, '')
const insertAt = original.lastIndexOf('];')
expect(insertAt).toBeGreaterThan(hint + sample.index)
const title = 'Portfolio project explorer'
const category = 'Portfolio testing'
const technology = 'Playwright'
const browser = await chromium.launch({ channel: 'chrome' })
let directory
let insertion

function restore() {
  if (insertion) {
    const current = readFileSync(data, 'utf8')
    // Keep unrelated changes made in the editor while the browser was running.
    if (current.includes(insertion)) writeFileSync(data, current.replace(insertion, ''))
    else if (current !== original) throw new Error('The temporary project was edited. Check ' + directory)
    insertion = undefined
  }
  if (directory) {
    for (const file of ['cover.webp', 'screenshot-01.webp']) {
      rmSync(join(directory, file), { force: true })
    }
    rmdirSync(directory)
    directory = undefined
  }
}

process.once('exit', restore)
try {
  const page = await browser.newPage({
    baseURL, reducedMotion: 'reduce', hasTouch: true, viewport: { width: 1366, height: 900 },
  })
  await page.goto('/#project-explorer', { waitUntil: 'networkidle' })
  const explorer = page.locator('#project-explorer')
  const cards = explorer.getByRole('article')
  await expect(cards.first()).toBeVisible()
  const count = await cards.count()
  const featured = page.locator('[data-featured]')
  const highlights = await featured.count()
  const screen = await sharp(await explorer.screenshot()).webp().toBuffer()
  directory = mkdtempSync(join(images, 'qa-'))
  const slug = basename(directory)
  writeFileSync(join(directory, 'cover.webp'), screen)
  writeFileSync(join(directory, 'screenshot-01.webp'), screen)

  const entry = template
    .replaceAll('my-new-project', slug)
    .replace('My New Project', title)
    .replace('Full Stack Development', category)
    .replace('"React.js"', JSON.stringify(technology))
    .replace('Complete project description', 'Browse case studies by category or technology.')
    .replace('Describe the project cover', 'Portfolio explorer before this test')
    .replace('featured: false', 'featured: true')
    .replace('D32F45', '147DA3')
    .replace('order: 3', 'order: -1')
  const draft = {
    id: slug + '-draft', slug: slug + '-draft', title: 'Unpublished explorer draft',
    category: 'Private draft', published: false, featured: true, order: -2,
  }
  // Append last but request first place, independently of source order.
  expect(readFileSync(data, 'utf8')).toBe(original)
  insertion = entry + '\n' + JSON.stringify(draft) + ',\n'
  writeFileSync(data, original.slice(0, insertAt) + insertion + original.slice(insertAt))

  // Deliberately wait in the existing tab to verify Fast Refresh on save.
  const card = explorer.locator('[data-project="' + slug + '"]')
  await expect(card).toBeVisible({ timeout: 30_000 })
  await expect(cards).toHaveCount(count + 1)
  await expect(cards.first()).toHaveAttribute('data-project', slug)
  await expect(explorer.getByRole('status')).toHaveText((count + 1) + ' matching projects')
  await expect(featured).toHaveCount(highlights + 1)
  const first = featured.first()
  await expect(first).toHaveAttribute('data-featured', slug)
  await expect(first.getByRole('heading')).toHaveText(title)
  await expect(first.getByRole('link')).toHaveCount(0)
  await expect(page.getByText(draft.title, { exact: true })).toHaveCount(0)
  await expect(explorer.locator('option', { hasText: draft.category })).toHaveCount(0)
  await expect(card).toContainText(technology)
  await expect(card).toHaveCSS('--accent', /^\s*#147DA3\s*$/i)
  await card.getByRole('img').scrollIntoViewIfNeeded()
  await card.getByRole('img').evaluate(image => image.decode())

  const dialog = page.getByRole('dialog', { name: title })
  const close = dialog.getByRole('button', { name: 'Close case study' })
  await first.getByRole('button').click()
  await expect(dialog).toContainText('Browse case studies by category or technology.')
  await expect(dialog).toContainText(technology)
  await expect(dialog.getByRole('link')).toHaveCount(1)
  await expect(dialog.getByRole('link', { name: /full-size screenshot/ })).toHaveAttribute(
    'href', '/images/projects/' + slug + '/screenshot-01.webp'
  )
  await dialog.getByRole('img').scrollIntoViewIfNeeded()
  await dialog.getByRole('img').evaluate(image => image.decode())
  await close.click()
  await expect(dialog).toBeHidden()

  await page.setViewportSize({ width: 320, height: 568 })
  await explorer.getByRole('combobox').selectOption(category)
  await explorer.getByRole('searchbox').fill(technology)
  await expect(cards).toHaveCount(1)
  await expect(explorer.getByRole('status')).toHaveText('1 matching project')
  await expect(card).toBeVisible()
  for (const section of [first, explorer, card]) {
    expect(await section.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
  await card.getByRole('button').tap()
  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await close.tap()
  await expect(dialog).toBeHidden()

  restore()
  await page.reload({ waitUntil: 'networkidle' })
  await expect(cards).toHaveCount(count)
  await expect(featured).toHaveCount(highlights)
  await expect(card).toHaveCount(0)
  console.log('Future project verified on desktop and phone. Temporary data and images removed.')
} finally {
  try {
    restore()
  } finally {
    await browser.close()
  }
}
