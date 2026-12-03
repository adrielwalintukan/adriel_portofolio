import { useEffect, useRef, useState } from 'react'
import { ExternalLink, Lock, MapPin, Star } from 'lucide-react'
import { FiGithub } from 'react-icons/fi'
import { fmtDay, summarize, toWeeks, type Day } from '../../../lib/contributions'

// mirrors GitHubProfile in api/github-profile.ts (api/ is outside this TS project)
type Repo = { name: string; description: string; language: string | null; stars: number; url: string; pushedAt: string }
type Profile = {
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
type Activity = { days: Day[] }

const HOME = 'https://github.com/adrielwalintukan'
// level 0-4 in the desktop's own palette (the site tokens are for the light page, not this dark screen)
const LEVEL = ['#1a2636', 'rgba(63,176,183,0.3)', 'rgba(63,176,183,0.55)', 'rgba(63,176,183,0.8)', '#3fb0b7']

/**
 * GitHub, as a browser tab on Adriel's profile. github.com refuses to load inside another page,
 * so the profile, recent repos and contribution calendar come from the site's own API and the
 * real page opens in a new tab.
 */
export function GitHub() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [activity, setActivity] = useState<Activity | null>(null)
  const [failed, setFailed] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const get = <T,>(url: string) => fetch(url).then((r) => (r.ok ? (r.json() as Promise<T>) : Promise.reject(r.status)))
    let live = true
    get<Profile>('/api/github-profile')
      .then((p) => live && setProfile(p))
      .catch(() => live && setFailed(true))
    // the calendar is a bonus: the profile still shows when only this fails
    get<Activity>('/api/github-activity')
      .then((a) => live && setActivity(a))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])

  // the heatmap scrolls sideways: start at the most recent weeks
  useEffect(() => {
    const el = scroller.current
    if (el && activity) el.scrollLeft = el.scrollWidth
  }, [activity])

  const stats = activity ? summarize(activity.days) : null
  const weeks = activity ? toWeeks(activity.days) : null
  const url = profile?.url ?? HOME

  return (
    <div className="flex h-full flex-col bg-[#0d1522] text-[#dbe5ea]">
      <div className="flex items-center gap-2 border-b border-white/10 bg-[#111a2b] px-3 py-1.5">
        <Lock className="h-3 w-3 shrink-0 text-[#7fd6b8]" aria-hidden="true" />
        <p className="min-w-0 flex-1 truncate rounded-md border border-white/10 bg-black/30 px-2 py-1 font-mono text-[11px] text-[#8fa0ad]">
          github.com/adrielwalintukan
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#3fb0b7] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#06202a] hover:bg-[#5cc4ca]"
        >
          Open on GitHub <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>

      {failed ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <FiGithub className="h-8 w-8 text-[#5f7186]" aria-hidden="true" />
          <p className="text-sm text-[#a7b0bd]">Couldn't load GitHub right now.</p>
          <a href={HOME} target="_blank" rel="noopener noreferrer" className="font-mono text-[11px] text-[#3fb0b7] underline underline-offset-4">
            Open the profile on GitHub
          </a>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-[190px_1fr] gap-4 overflow-y-auto p-4">
          {/* profile column */}
          <aside className="flex flex-col gap-2">
            {profile ? (
              <img src={profile.avatar} alt="" width={150} height={150} className="h-[150px] w-[150px] rounded-full border border-white/10 object-cover" />
            ) : (
              <span className="h-[150px] w-[150px] animate-pulse rounded-full bg-white/5" />
            )}
            <p className="text-base font-semibold leading-tight text-[#eef2f3]">{profile?.name ?? ' '}</p>
            <p className="-mt-1.5 font-mono text-[11px] text-[#8fa0ad]">{profile?.login ?? 'adrielwalintukan'}</p>
            {profile?.bio && <p className="text-[12px] leading-snug text-[#c4cfd8]">{profile.bio}</p>}
            {profile && (
              <p className="font-mono text-[10px] text-[#8fa0ad]">
                <b className="text-[#eef2f3]">{profile.followers}</b> followers · <b className="text-[#eef2f3]">{profile.following}</b> following
              </p>
            )}
            {profile?.location && (
              <p className="flex items-center gap-1 text-[11px] text-[#a7b0bd]">
                <MapPin className="h-3 w-3" aria-hidden="true" /> {profile.location}
              </p>
            )}
          </aside>

          <div className="flex min-w-0 flex-col gap-3">
            <dl className="grid grid-cols-4 overflow-hidden rounded-lg border border-white/10">
              {([
                ['Contributions', stats?.total],
                ['Active days', stats?.active],
                ['Longest streak', stats ? `${stats.longest}d` : undefined],
                ['Public repos', profile?.publicRepos],
              ] as const).map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse gap-0.5 border-r border-white/10 px-3 py-2 last:border-r-0">
                  <dt className="font-mono text-[9px] uppercase tracking-widest text-[#8fa0ad]">{label}</dt>
                  <dd className="text-lg font-semibold text-[#eef2f3]">{value ?? '—'}</dd>
                </div>
              ))}
            </dl>

            <div className="rounded-lg border border-white/10 p-3">
              <div ref={scroller} className="overflow-x-auto">
                <div
                  role="img"
                  aria-label={stats ? `${stats.total} GitHub contributions in the last year` : 'Loading GitHub activity'}
                  className="grid w-max"
                  style={{ gridTemplateRows: 'repeat(7, 8px)', gridAutoColumns: '8px', gridAutoFlow: 'column', gap: 2 }}
                >
                  {(weeks ?? Array.from({ length: 53 }, () => Array<Day | null>(7).fill(null))).flatMap((week, w) =>
                    week.map((day, d) => (
                      <span
                        key={`${w}-${d}`}
                        title={day ? `${day.count || 'No'} contribution${day.count === 1 ? '' : 's'} on ${fmtDay(day.date, { month: 'short', day: 'numeric', year: 'numeric' })}` : undefined}
                        className="rounded-[2px]"
                        style={{ background: day ? LEVEL[day.level] : weeks ? 'transparent' : '#16202e' }}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>

            <div>
              <p className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#8fa0ad]">Recently pushed</p>
              <ul className="grid grid-cols-2 gap-2">
                {(profile?.repos ?? []).map((r) => (
                  <li key={r.name}>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-full flex-col gap-1 rounded-lg border border-white/10 p-2.5 transition-colors hover:border-[#3fb0b7]/60 hover:bg-white/[0.03]"
                    >
                      <span className="truncate text-[12px] font-semibold text-[#3fb0b7]">{r.name}</span>
                      <span className="line-clamp-2 text-[11px] leading-snug text-[#a7b0bd]">{r.description || 'No description'}</span>
                      <span className="mt-auto flex items-center gap-3 font-mono text-[10px] text-[#8fa0ad]">
                        {r.language && <span>{r.language}</span>}
                        <span className="flex items-center gap-0.5">
                          <Star className="h-3 w-3" aria-hidden="true" /> {r.stars}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
                {!profile && [0, 1, 2, 3].map((i) => <li key={i} className="h-[74px] animate-pulse rounded-lg bg-white/5" />)}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
