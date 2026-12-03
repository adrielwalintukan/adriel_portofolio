// Run with: npm test
// The GitHub app's headline numbers and heatmap columns, computed from the contributions calendar.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { summarize, toWeeks } from '../src/lib/contributions.ts'

// consecutive days from a Sunday (2026-01-04)
const days = (counts, start = '2026-01-04') =>
  counts.map((count, i) => {
    const d = new Date(`${start}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + i)
    return { date: d.toISOString().slice(0, 10), count, level: count ? 1 : 0 }
  })

test('summarize counts total, active days and streaks', () => {
  assert.deepEqual(summarize(days([1, 0, 2, 3, 0, 0, 4])), { total: 10, active: 4, longest: 2, current: 1 })
})

test('a streak that ended yesterday still counts as current when today is empty', () => {
  assert.equal(summarize(days([0, 1, 1, 0])).current, 2)
})

test('toWeeks pads the first week to the right weekday and never exceeds 7 days a week', () => {
  const weeks = toWeeks(days([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], '2026-01-07')) // a Wednesday
  assert.deepEqual(weeks[0].slice(0, 3), [null, null, null])
  assert.ok(weeks.every((w) => w.length <= 7))
  assert.equal(weeks.flat().filter(Boolean).length, 10)
})
