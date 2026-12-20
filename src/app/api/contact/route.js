import { sendEnquiry } from '../../../lib/email.js'
import { contactWindow, reserveSubmission } from '../../../lib/rate-limit.js'
import { contactConfig, contactSchema } from '../../../lib/validation.js'

export const runtime = 'nodejs'
const maxBytes = 24 * 1024
const unavailable = 'The contact form is unavailable. Please email me directly.'

function reply(status, message, errors) {
  const headers = { 'Cache-Control': 'no-store' }
  if (status === 429 || status === 409) headers['Retry-After'] = String(contactWindow)
  return Response.json({ ok: status === 200, message, errors }, { status, headers })
}

function isCrossOrigin(request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return true
  const origin = request.headers.get('origin')
  const url = new URL(request.url)
  if (!origin || origin === url.origin) return false

  // Next.js can use an internal host in request.url behind a reverse proxy.
  const host = request.headers.get('host')
  return !host || (origin !== `https://${host}` && origin !== `${url.protocol}//${host}`)
}

async function readBody(request) {
  if (Number(request.headers.get('content-length')) > maxBytes) return
  // Enforce the ceiling on streamed bodies even when Content-Length is absent.
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let size = 0
  let text = ''
  for await (const chunk of request.body) {
    size += chunk.byteLength
    if (size > maxBytes) return
    text += decoder.decode(chunk, { stream: true })
  }
  return JSON.parse(text + decoder.decode())
}

// Only expose availability. Resolve settings on the server at request time.
export function GET() {
  return Response.json({ direct: Boolean(contactConfig()) }, {
    headers: { 'Cache-Control': 'no-store' },
  })
}

export async function POST(request) {
  if (isCrossOrigin(request)) return reply(403, 'Submit this form from the portfolio.')
  const type = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (type !== 'application/json') return reply(415, 'Send the form as JSON.')

  let body
  try {
    body = await readBody(request)
  } catch {
    return reply(400, 'The form could not be read. Please check your entries.')
  }
  if (body === undefined) return reply(413, 'Please shorten your message.')
  if (body?.website) return reply(400, 'The form could not be submitted.')

  const form = contactSchema.safeParse(body)
  if (!form.success) {
    const errors = {}
    for (const issue of form.error.issues) {
      const field = issue.path[0]
      if (!field || field === 'website') continue
      errors[field] ??= issue.code === 'invalid_type' ? 'This field is required.' : issue.message
    }
    return reply(400, 'Please check the form and try again.', errors)
  }

  const config = contactConfig()
  if (!config) return reply(503, unavailable)
  let reservation
  try {
    reservation = await reserveSubmission(request, form.data, config)
  } catch {
    return reply(503, unavailable)
  }
  if (reservation.status === 429) return reply(429, 'Too many messages. Please wait ten minutes.')
  if (reservation.status === 409) {
    return reply(409, 'This message was submitted recently. Please wait ten minutes or email me directly.')
  }

  try {
    if (await sendEnquiry(form.data, config, reservation.fingerprint)) {
      return reply(200, 'Thank you. Your message was accepted for delivery.')
    }
  } catch {
    // Never expose provider errors or visitor details in the response.
  }
  return reply(502, 'I could not confirm your message was sent. Please email me directly.')
}
