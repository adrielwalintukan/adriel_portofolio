// Run with: npm test
// Where the hero character looks for a pointer or tap, and what counts as a tap on touch screens.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { aimAt, isTap } from '../src/lib/heroAim.ts'

const box = { left: 0, top: 100, width: 400, height: 600 } // the character's box
const view = { width: 400, height: 800 }

test('a point at the face aims straight ahead; points to the side aim that way, within -1..1', () => {
  assert.deepEqual(aimAt(200, 280, box, view), { x: 0, y: 0 })
  assert.deepEqual(aimAt(400, 280, box, view), { x: 1, y: 0 })
  assert.deepEqual(aimAt(0, 280, box, view), { x: -1, y: 0 })
  const far = aimAt(5000, -5000, box, view)
  assert.equal(far.x, 1)
  assert.equal(far.y, -1)
})

test('a quick touch that barely moves is a tap; a swipe or a long press is not', () => {
  assert.equal(isTap({ x: 10, y: 10, t: 0 }, { x: 14, y: 13, t: 180 }), true)
  assert.equal(isTap({ x: 10, y: 10, t: 0 }, { x: 10, y: 60, t: 180 }), false) // scrolling
  assert.equal(isTap({ x: 10, y: 10, t: 0 }, { x: 11, y: 11, t: 900 }), false) // long press
})
