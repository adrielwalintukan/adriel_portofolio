// Vercel function behind AdrielOS's GitHub app: the public profile and the most recently pushed repos,
// from GitHub's REST API (no token: 60 requests an hour per server IP, so the edge cache carries it).
const USER = 'adrielwalintukan'
const REPOS_SHOWN = 6

export type Repo = { name: string; description: string; language: string | null; stars: number; url: string; pushedAt: string }
export type GitHubProfile = {
  login: string
  name: string
  avatar: string
  bio: string
  location: string
  followers: number
  following: number
  publicRepos: number
  url: string
  repos: Repo[]
}

const json = (status: number, body: object, cache = 'no-store') =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': cache },
  })

const str = (v: unknown) => (typeof v === 'string' ? v : '')
const num = (v: unknown) => (typeof v === 'number' ? v : 0)

/** GitHub's user + repos answers → the fields the app shows; missing fields become empty, forks are left out. */
export function shapeProfile(user: Record<string, unknown>, repos: Record<string, unknown>[]): GitHubProfile {
  const login = str(user.login)
  return {
    login,
    name: str(user.name) || login,
    avatar: str(user.avatar_url),
    bio: str(user.bio),
    location: str(user.location),
    followers: num(user.followers),
    following: num(user.following),
    publicRepos: num(user.public_repos),
    url: str(user.html_url) || `https://github.com/${login}`,
    repos: repos
      .filter((r) => !r.fork)
      .map((r) => ({
        name: str(r.name),
        description: str(r.description),
        language: typeof r.language === 'string' ? r.language : null,
        stars: num(r.stargazers_count),
        url: str(r.html_url),
        pushedAt: str(r.pushed_at),
      }))
      .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt))
      .slice(0, REPOS_SHOWN),
  }
}

export async function GET(): Promise<Response> {
  const headers = { 'User-Agent': 'adrielwalintukan.my.id portfolio', Accept: 'application/vnd.github+json' }
  const [user, repos] = await Promise.all([
    fetch(`https://api.github.com/users/${USER}`, { headers }).catch(() => null),
    fetch(`https://api.github.com/users/${USER}/repos?per_page=30&sort=pushed`, { headers }).catch(() => null),
  ])
  if (!user?.ok || !repos?.ok) return json(502, { error: 'upstream' })
  const profile = shapeProfile((await user.json()) as Record<string, unknown>, (await repos.json()) as Record<string, unknown>[])
  // cached at Vercel's edge for an hour, so visitors never spend the unauthenticated rate limit
  return json(200, profile, 'public, s-maxage=3600, stale-while-revalidate=86400')
}
