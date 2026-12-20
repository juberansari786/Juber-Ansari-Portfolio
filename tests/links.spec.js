import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { profile } from '../src/data/profile.js'
import { socials } from '../src/data/socials.js'
import { projects } from '../src/data/projects.js'

const waste = projects.find(project => project.slug === 'wastelens-ai')
const github = socials.find(item => item.name === 'GitHub')

// Test actual new-tab navigation, without making the suite depend on a third-party server.
async function checkTab(page, link, href, activate) {
  await expect(link).toHaveAttribute('href', href)
  await expect(link).toHaveAttribute('rel', /noopener/)
  const [tab] = await Promise.all([page.waitForEvent('popup'), activate(link)])
  try {
    await expect(tab).toHaveURL(new URL(href, page.url()).href)
    expect(await tab.evaluate(() => window.opener === null)).toBe(true)
  } finally {
    await tab.close()
  }
}

for (const touch of [false, true]) {
  test.describe(touch ? 'Phone links' : 'Desktop links', () => {
    test.use({
      hasTouch: touch, isMobile: touch, reducedMotion: 'reduce',
      viewport: touch ? { width: 360, height: 740 } : { width: 1440, height: 900 },
    })
    const activate = locator => touch ? locator.tap() : locator.click()

    test.beforeEach(async ({ page, context }) => {
      await context.route(/^https:\/\/(github\.com|www\.linkedin\.com|leetcode\.com|j-wastelens-ai\.vercel\.app)\//,
        route => route.fulfill({ contentType: 'text/plain', body: '' }))
      await page.route('**/api/github', route => route.fulfill({ json: {
        ok: true, publicRepos: 1, repositories: [{ name: 'WasteLens-AI', url: waste.githubUrl }],
      } }))
      await page.goto('/', { waitUntil: 'networkidle' })
    })

    test('hero and footer anchors, academic details and every résumé action', async ({ page }) => {
      const anchors = page.locator('#home a[href^="#"]:visible, footer a[href^="#"]:visible')
      for (const link of await anchors.all()) {
        const hash = await link.getAttribute('href')
        await activate(link)
        await expect.poll(() => new URL(page.url()).hash).toBe(hash)
        await expect(page.locator(hash)).toBeInViewport()
      }

      const education = page.locator('#education details')
      const summary = education.locator('summary')
      await activate(summary)
      await expect(education.locator('ul')).toBeVisible()
      await activate(summary)
      await expect(education.locator('ul')).toBeHidden()

      const original = await readFile('public' + profile.resume)
      for (const section of ['#home', '#resume']) {
        const [file] = await Promise.all([
          page.waitForEvent('download'), activate(page.locator(section + ' a[download]')),
        ])
        expect(await readFile(await file.path())).toEqual(original)
      }
      for (const section of ['header', '#resume', 'footer']) {
        const opener = page.locator(section + ' a[href="' + profile.resume + '"]:visible:not([download])')
        if (section !== 'header' || await opener.count()) await checkTab(page, opener, profile.resume, activate)
      }
    })

    test('all profile and repository links open the intended tab and email links address the owner', async ({ page }) => {
      // Capture the trusted browser activation just before dispatching to an external mail app.
      await page.evaluate(() => {
        window.emailActions = []
        window.addEventListener('click', event => {
          const link = event.target.closest('a[href^="mailto:"]')
          if (!link || event.defaultPrevented || !event.isTrusted) return
          window.emailActions.push(link.href)
          event.preventDefault()
        })
      })
      for (const section of ['#home', '#activity', '#contact', 'footer']) {
        for (const { url } of socials) {
          await checkTab(page, page.locator(section + ' a[href="' + url + '"]'), url, activate)
        }
      }
      await checkTab(page, page.locator('#github a').nth(1), waste.githubUrl, activate)
      for (const link of await page.locator('a[href^="mailto:"]').all()) await activate(link)
      expect(await page.evaluate(() => window.emailActions)).toEqual(Array(3).fill('mailto:' + profile.email))
    })

    test('GitHub fallback works when activity cannot load', async ({ page }) => {
      await page.route('**/api/github', route => route.fulfill({ status: 503, json: { ok: false } }))
      await page.locator('#activity').scrollIntoViewIfNeeded()
      await checkTab(page, page.getByRole('link', { name: 'Browse repositories' }),
        github.url + '?tab=repositories', activate)
    })

    test('live demo, source and all full-size screenshots open from the correct project', async ({ page }) => {
      const feature = page.locator('[data-featured="wastelens-ai"]')
      await checkTab(page, feature.getByRole('link', { name: 'Live demo' }), waste.liveUrl, activate)
      await activate(feature.getByRole('button'))
      const dialog = page.getByRole('dialog', { name: waste.title })
      await checkTab(page, dialog.getByRole('link', { name: 'View Live Project' }), waste.liveUrl, activate)
      await checkTab(page, dialog.getByRole('link', { name: 'View Source Code' }), waste.githubUrl, activate)
      for (const { src } of waste.screenshots) {
        await checkTab(page, dialog.getByRole('link', { name: /Open full-size screenshot/ }), src, activate)
        await activate(dialog.getByRole('button', { name: 'Next screenshot' }))
      }
      await activate(dialog.getByRole('button', { name: 'Previous screenshot' }))
      await expect(dialog.getByRole('img')).toHaveAttribute('alt', waste.screenshots.at(-1).alt)
      await activate(dialog.getByRole('button', { name: 'Close case study' }))
      await expect(feature.getByRole('button')).toBeFocused()
    })
  })
}
