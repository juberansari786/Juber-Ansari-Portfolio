import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { POST } from '../src/app/api/contact/route.js'
import { GET } from '../src/app/api/github/route.js'
import { githubHandle } from '../src/data/socials.js'

const config = {
  RESEND_API_KEY: 'test-only-key',
  CONTACT_FROM_EMAIL: 'portfolio@example.org',
  CONTACT_TO_EMAIL: 'owner@example.org',
  UPSTASH_REDIS_REST_URL: 'https://test-only.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: 'test-only-token',
}
const example = {
  name: 'A Visitor',
  email: 'visitor@example.org',
  subject: 'Building a dashboard',
  enquiryType: 'Project Collaboration',
  message: 'Can we discuss a <strong>prototype</strong>?',
  website: '',
}

beforeEach((t) => {
  Object.assign(process.env, config)
  delete process.env.GITHUB_TOKEN
  delete process.env.VERCEL
  // All external requests in this file go to local doubles, including SDK calls.
  t.mock.method(globalThis, 'fetch', () => { throw new Error('Unexpected request') })
})

function submit(fields = {}, headers = {}, body = JSON.stringify({ ...example, ...fields })) {
  return POST(new Request('https://example.org/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body,
    duplex: 'half',
  }))
}

function allowSubmission(provider) {
  fetch.mock.mockImplementation(async (url) =>
    url === config.UPSTASH_REDIS_REST_URL ? Response.json({ result: 200 }) : provider())
}

test('contact rejects cross-site, malformed and oversized requests before provider calls', async () => {
  assert.equal((await submit({}, { Origin: 'https://other.example.org' })).status, 403)
  assert.equal((await submit({}, { Origin: 'http://example.org', Host: 'example.org' })).status, 403)
  assert.equal((await submit({}, { 'Content-Type': 'text/plain' })).status, 415)
  assert.equal((await submit({}, {}, '{')).status, 400)
  assert.equal((await submit({}, { 'Content-Length': '30000' })).status, 413)
  const stream = new ReadableStream({
    start(controller) {
      for (let i = 0; i < 3; i++) controller.enqueue(new TextEncoder().encode('स'.repeat(3000)))
      controller.close()
    },
  })
  assert.equal((await submit({}, {}, stream)).status, 413)
  assert.equal(fetch.mock.callCount(), 0)
})

test('contact validates fields and blocks hidden, injected and unexpected inputs', async () => {
  const invalid = {
    name: ' ',
    subject: 'Hello\r\nBcc: someone@example.org',
    email: 'bad email',
    message: 'x'.repeat(4001),
    enquiryType: 'Custom type',
  }
  const response = await submit(invalid)
  assert.equal(response.status, 400)
  const { errors } = await response.json()
  assert.deepEqual(Object.keys(errors).sort(), Object.keys(invalid).sort())
  assert.equal((await submit({ website: 'https://example.org' })).status, 400)
  assert.equal((await submit({ to: 'other@example.org' })).status, 400)
  assert.equal(fetch.mock.callCount(), 0)
})

test('incomplete configuration and untrusted Redis endpoints disable delivery', async () => {
  for (const key of Object.keys(config)) {
    delete process.env[key]
    const response = await submit()
    assert.equal(response.status, 503)
    assert.match((await response.json()).message, /email me directly/i)
    process.env[key] = config[key]
  }
  process.env.UPSTASH_REDIS_REST_URL = 'https://not-upstash.example.org'
  assert.equal((await submit()).status, 503)
  assert.equal(fetch.mock.callCount(), 0)
})

test('Redis failures, duplicate keys and rate limits stop delivery', async () => {
  const results = [[{}, 503], [{ error: 'private error' }, 503], [{ result: 409 }, 409], [{ result: 429 }, 429]]
  for (const [result, status] of results) {
    fetch.mock.mockImplementationOnce(async () => Response.json(result))
    const response = await submit()
    assert.equal(response.status, status)
    assert.equal((await response.json()).ok, false)
    if (status !== 503) assert.equal(response.headers.get('Retry-After'), '600')
  }
  assert.equal(fetch.mock.callCount(), results.length)
})

test('the limiter trusts Vercel client addresses only on Vercel and deduplicates across clients', async () => {
  fetch.mock.mockImplementation(async () => Response.json({ result: 409 }))
  const first = { 'x-vercel-forwarded-for': '192.0.2.1' }
  const second = { 'x-vercel-forwarded-for': '192.0.2.2' }
  await submit({}, first)
  await submit({}, second)
  process.env.VERCEL = '1'
  await submit({}, first)
  await submit({}, second)
  const keys = fetch.mock.calls.map((call) => JSON.parse(call.arguments[1].body).slice(3, 6))
  assert.equal(keys[0][0], keys[1][0])
  assert.notEqual(keys[2][0], keys[3][0])
  assert.deepEqual(keys[2].slice(1), keys[3].slice(1))
})

test('only opaque keys reach Redis and the provider receives plain text and Reply-To', async () => {
  allowSubmission(() => Response.json({ id: 'accepted-by-the-test-double' }))
  const response = await submit({}, { Origin: 'https://example.org' })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  assert.equal((await response.json()).ok, true)
  const [redis, resend] = fetch.mock.calls.map((call) => call.arguments)
  assert.equal(redis[0], config.UPSTASH_REDIS_REST_URL)
  const [command, , keys, ip, email, message] = JSON.parse(redis[1].body)
  assert.equal(command, 'EVAL')
  assert.equal(keys, 3)
  for (const key of [ip, email, message]) assert.match(key, /^\{contact\}:\w+:[a-f0-9]{64}$/)
  assert.ok(!redis[1].body.includes(example.email))
  assert.equal(resend[0], 'https://api.resend.com/emails')
  assert.match(resend[1].headers.get('Idempotency-Key'), /^portfolio\/\d{4}-\d\d-\d\d\/[a-f0-9]{64}$/)
  const content = JSON.parse(resend[1].body)
  assert.deepEqual(content.to, [config.CONTACT_TO_EMAIL])
  assert.equal(content.from, config.CONTACT_FROM_EMAIL)
  assert.equal(content.reply_to, example.email)
  assert.equal(content.subject, `New Portfolio Enquiry — ${example.subject}`)
  assert.equal(content.html, undefined)
  for (const field of Object.values(example)) assert.ok(content.text.includes(field))
  assert.match(content.text, /Submission date: \d{4}-\d\d-\d\d/)
})

test('a rejected request, missing acceptance ID or timeout never reports success', async () => {
  for (const provider of [
    async () => Response.json({ message: 'private error' }, { status: 403 }),
    async () => Response.json({}),
    async () => { throw new Error('private error') },
  ]) {
    allowSubmission(provider)
    const response = await submit()
    assert.equal(response.status, 502)
    const result = await response.json()
    assert.equal(result.ok, false)
    assert.ok(!result.message.includes('private error'))
  }
})

const profile = { login: githubHandle, public_repos: 1, email: 'private@example.org' }
const repo = {
  name: 'sample', private: false, owner: { login: githubHandle }, language: 'JavaScript',
  pushed_at: '2026-01-01T00:00:00Z', stargazers_count: 2, html_url: 'https://other.example.org',
}

test('GitHub exposes validated public fields, builds safe links and caches results', async () => {
  fetch.mock.mockImplementation(async (url) => Response.json(url.includes('/repos?') ? [repo] : profile))
  const response = await GET()
  assert.equal(response.status, 200)
  assert.match(response.headers.get('Cache-Control'), /s-maxage=900/)
  const result = await response.json()
  assert.equal(result.publicRepos, 1)
  assert.equal(result.latestPush, repo.pushed_at)
  assert.deepEqual(result.languages, ['JavaScript'])
  assert.equal(result.repositories[0].url, `https://github.com/${githubHandle}/sample`)
  assert.ok(!JSON.stringify(result).includes(profile.email))
})

test('GitHub suppresses malformed, private or unavailable data and backs off on quota errors', async () => {
  for (const invalid of [{ private: true }, { name: '..' }, { pushed_at: 'invalid' }]) {
    fetch.mock.mockImplementation(async (url) =>
      Response.json(url.includes('/repos?') ? [{ ...repo, ...invalid }] : profile))
    const response = await GET()
    assert.equal(response.status, 503)
    assert.deepEqual(await response.json(), { ok: false })
  }
  fetch.mock.mockImplementation(async () => new Response(null, { status: 429, headers: { 'Retry-After': '120' } }))
  const limited = await GET()
  assert.equal(limited.status, 503)
  assert.ok(Number(limited.headers.get('Retry-After')) > 100)
  const count = fetch.mock.callCount()
  assert.equal((await GET()).status, 503)
  assert.equal(fetch.mock.callCount(), count)
})
