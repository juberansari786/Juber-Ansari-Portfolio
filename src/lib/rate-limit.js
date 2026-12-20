import { createHmac } from 'node:crypto'
import { isIP } from 'node:net'

export const contactWindow = 600

// One atomic operation across all instances, including simultaneous double clicks.
// Count valid attempts only. Each key expires even if the function stops mid-request.
const reserve = `
  local function over_limit(key, maximum)
    local count = redis.call('INCR', key)
    if count == 1 then redis.call('EXPIRE', key, ARGV[1]) end
    return count > maximum
  end
  if over_limit(KEYS[1], 5) or over_limit(KEYS[2], 3) then return 429 end
  if not redis.call('SET', KEYS[3], '1', 'EX', ARGV[1], 'NX') then return 409 end
  return 200
`

export async function reserveSubmission(request, form, config) {
  // Trust only Vercel's injected address. Elsewhere a shared bucket is safer
  // than allowing a caller to choose their own forwarding headers.
  const ip = process.env.VERCEL === '1' && request.headers.get('x-vercel-forwarded-for')
  const client = ip && isIP(ip) ? ip : 'shared'
  const token = config.UPSTASH_REDIS_REST_TOKEN
  const digest = (value) => createHmac('sha256', token).update(value).digest('hex')
  const { name, email, enquiryType, subject, message } = form
  const fingerprint = digest(JSON.stringify([
    config.CONTACT_FROM_EMAIL, config.CONTACT_TO_EMAIL, name, email, enquiryType, subject, message,
  ]))
  const response = await fetch(config.UPSTASH_REDIS_REST_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(3000),
    body: JSON.stringify([
      'EVAL', reserve, 3,
      `{contact}:ip:${digest(client)}`,
      `{contact}:email:${digest(email.toLowerCase())}`,
      `{contact}:message:${fingerprint}`,
      contactWindow,
    ]),
  })
  if (!response.ok) throw new Error('Rate limit service unavailable')
  const { result, error } = await response.json()
  if (error || ![200, 409, 429].includes(result)) throw new Error('Unexpected rate limit response')
  return { status: result, fingerprint }
}
