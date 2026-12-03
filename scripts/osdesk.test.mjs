// Run with: npm test
// The desktop's clock widget text and where a dragged icon may land.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deskClock, clampIcon, ICON_BOX } from '../src/studio/os/icons.ts'
import { AREA } from '../src/studio/os/windows.ts'

test('deskClock spells the day, date and time in the given time zone', () => {
  // 16:05 UTC on Thursday 3 Dec 2026 is 00:05 on Friday 4 Dec in Manado (UTC+8)
  assert.deepEqual(deskClock(new Date('2026-12-03T16:05:00Z'), 'Asia/Makassar'), {
    day: 'FRIDAY',
    date: '04 DECEMBER, 2026.',
    time: '00:05',
  })
})

test('a dragged icon stays fully on the desktop', () => {
  assert.deepEqual(clampIcon(-40, -10), { x: 0, y: 0 })
  assert.deepEqual(clampIcon(5000, 5000), { x: AREA.w - ICON_BOX.w, y: AREA.h - ICON_BOX.h })
  assert.deepEqual(clampIcon(120, 200), { x: 120, y: 200 })
})
