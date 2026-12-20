import { expect, test } from '@playwright/test'

const enquiry = {
  name: 'Portfolio Visitor',
  email: 'visitor@example.org',
  subject: 'A project enquiry',
  enquiryType: 'Project Collaboration',
  message: 'Could we discuss a new web application?',
}

async function openContact(page, respond = (route) => route.abort()) {
  const submissions = []
  // Install the guard before navigation. No POST in this suite reaches a server.
  await page.route('**/*', (route) => {
    const request = route.request()
    if (request.method()==='GET' && request.url().endsWith('/api/contact')) return route.fulfill({json:{direct:true}})
    if (request.method() !== 'POST') return route.fallback()
    if (new URL(request.url()).pathname !== '/api/contact') return route.abort()
    expect(request.headers()['content-type']).toBe('application/json')
    submissions.push(request.postDataJSON())
    return respond(route)
  })
  await page.goto('/#contact')
  const section = page.locator('#contact')
  const form = section.locator('form')
  const field = (name) => form.locator(`[name="${name}"]`)
  const send = form.getByRole('button', { name: /send message/i })
  const status = section.locator('[role="status"]')
  await expect(send).toBeVisible()
  return { section, form, field, send, status, submissions }
}

async function fillForm(field, email = enquiry.email) {
  await field('name').fill(enquiry.name)
  await field('email').fill(email)
  await field('subject').fill(enquiry.subject)
  await field('enquiryType').selectOption(enquiry.enquiryType)
  await field('message').fill(enquiry.message)
  await expect(field('website')).toHaveValue('')
}

test('validation flags and focuses the first invalid field without submitting', async ({ page }) => {
  const { field, send, submissions } = await openContact(page)
  await send.click()
  await expect(field('name')).toHaveAttribute('aria-invalid', 'true')
  await expect(field('name')).toBeFocused()
  await fillForm(field, 'invalid-address')
  await send.click()
  await expect(field('email')).toHaveAttribute('aria-invalid', 'true')
  await expect(field('email')).toBeFocused()
  expect(submissions).toHaveLength(0)
})

test('a pending request disables submission and a network failure preserves the draft', async ({ page }) => {
  const { promise, resolve } = Promise.withResolvers()
  const { form, field, send, status, submissions } = await openContact(page, async (route) => {
    await promise
    await route.abort('failed')
  })
  await fillForm(field)
  try {
    await send.click()
    await page.getByRole('button',{name:/send directly/i}).click()
    await expect.poll(() => submissions.length).toBe(1)
    await expect(form.locator('button:disabled')).toBeVisible()
  } finally {
    resolve()
  }
  await expect(send).toBeEnabled()
  await expect(status).toContainText(/network|connection|try again|email me directly|could not|unable/i)
  await expect(field('message')).toHaveValue(enquiry.message)
  expect(submissions).toHaveLength(1)
})

test('an unavailable service shows the 503 message and a direct email link', async ({ page }) => {
  const message = 'The contact form is unavailable. Please email me directly.'
  const { section, field, send, status } = await openContact(page, (route) =>
    route.fulfill({ status: 503, json: { ok: false, message } }))
  await fillForm(field)
  await send.click()
  await page.getByRole('button',{name:/send directly/i}).click()
  await expect(status).toContainText(message)
  await expect(section.locator('a[href^="mailto:"]').first()).toBeVisible()
  await expect(field('message')).toHaveValue(enquiry.message)
  await expect(send).toBeEnabled()
})

test('mocked provider acceptance displays the success status without sending email', async ({ page }) => {
  const message = 'Thank you. Your message was accepted for delivery.'
  const { field, send, status, submissions } = await openContact(page, (route) =>
    route.fulfill({ status: 200, json: { ok: true, message } }))
  await fillForm(field)
  await send.click()
  await page.getByRole('button',{name:/send directly/i}).click()
  await expect(status).toContainText(message)
  expect(submissions).toEqual([{ ...enquiry, website: '' }])
})
