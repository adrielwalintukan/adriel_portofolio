// One day of the public contributions calendar, as api/github-activity.ts returns it
// (mirrored, not imported: api/ is outside this TS project).
export type Day = { date: string; count: number; level: number }

export const fmtDay = (date: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...opts })

/** Headline numbers: total contributions, active days, longest and current streak. */
export function summarize(days: Day[]) {
  let total = 0
  let active = 0
  let longest = 0
  let run = 0
  for (const d of days) {
    total += d.count
    if (d.count) {
      active++
      longest = Math.max(longest, ++run)
    } else run = 0
  }
  // today may simply not have commits yet, so a streak still counts if it ended yesterday
  let current = 0
  let i = days.length - 1
  if (days[i]?.count === 0) i--
  for (; i >= 0 && days[i].count; i--) current++
  return { total, active, longest, current }
}

/** Weeks as columns (Sunday first), padded so the first column starts on the right weekday. */
export function toWeeks(days: Day[]): (Day | null)[][] {
  const cells: (Day | null)[] = [...Array(new Date(`${days[0].date}T00:00:00Z`).getUTCDay()).fill(null), ...days]
  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}
