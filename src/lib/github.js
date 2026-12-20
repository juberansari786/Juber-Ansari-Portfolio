import { z } from 'zod'
import { githubHandle } from '../data/socials.js'

const login = z.string().refine((name) => name.toLowerCase() === githubHandle.toLowerCase())
const profileSchema = z.object({
  login,
  public_repos: z.int().nonnegative(),
})
const repositoriesSchema = z.array(z.object({
  name: z.string().regex(/^(?!\.{1,2}$)[\w.-]{1,100}$/),
  owner: z.object({ login }),
  private: z.literal(false),
  language: z.string().max(100).nullable(),
  stargazers_count: z.int().nonnegative(),
  pushed_at: z.iso.datetime().nullable(),
})).max(30)

// Both upstream endpoints represent the same public profile for all visitors.
// Respect GitHub's retry window on warm instances, even on cache misses.
let retryAt = 0

export function githubRetrySeconds() {
  return Math.max(0, Math.ceil((retryAt - Date.now()) / 1000))
}

async function requestGitHub(path, schema) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-public-activity',
    'X-GitHub-Api-Version': '2026-03-10',
  }
  const token = process.env.GITHUB_TOKEN?.trim()
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`https://api.github.com/users/${githubHandle}${path}`, {
    headers,
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(4500),
    redirect: 'error',
  })
  if (!response.ok) {
    if (response.status === 403 || response.status === 429) {
      const delay = Number(response.headers.get('retry-after')) || 60
      const reset = Number(response.headers.get('x-ratelimit-reset')) || 0
      retryAt = Math.max(retryAt, Date.now() + delay * 1000, reset * 1000)
    }
    throw new Error('GitHub unavailable')
  }
  return schema.parse(await response.json())
}

export async function publicActivity() {
  if (!/^[a-z\d-]{1,39}$/i.test(githubHandle) || githubRetrySeconds()) return null
  const [profile, repos] = await Promise.all([
    requestGitHub('', profileSchema),
    requestGitHub('/repos?type=owner&sort=pushed&direction=desc&per_page=30', repositoriesSchema),
  ])
  return {
    publicRepos: profile.public_repos,
    latestPush: repos.find((repo) => repo.pushed_at)?.pushed_at ?? null,
    languages: [...new Set(repos.map((repo) => repo.language).filter(Boolean))],
    repositories: repos.slice(0, 6).map((repo) => ({
      name: repo.name,
      url: `https://github.com/${githubHandle}/${repo.name}`,
      language: repo.language,
      stars: repo.stargazers_count,
      pushedAt: repo.pushed_at,
    })),
  }
}
