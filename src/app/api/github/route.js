import { githubRetrySeconds, publicActivity } from '../../../lib/github.js'

export async function GET() {
  const activity = await publicActivity().catch(() => null)
  if (!activity) {
    return Response.json({ ok: false }, {
      status: 503,
      headers: {
        'Cache-Control': 'no-store',
        'Retry-After': String(githubRetrySeconds() || 60),
      },
    })
  }
  return Response.json({ ok: true, ...activity }, {
    headers: { 'Cache-Control': 'public, max-age=60, s-maxage=900, stale-while-revalidate=3600' },
  })
}
