// Run with: npm test
// Which pixels of the collar band are the neck: those reached from the seed through smooth colour changes.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fillNeck } from '../src/lib/neckFill.ts'

// a tiny RGBA image from rows of letters: S skin, s shaded skin, J dark jacket, H warm hood highlight, . empty
const COLORS = { S: [220, 160, 130, 255], s: [190, 140, 125, 255], J: [45, 30, 25, 255], H: [215, 150, 110, 255], '.': [0, 0, 0, 0] }
const img = (rows) => {
  const w = rows[0].length
  const data = new Uint8ClampedArray(w * rows.length * 4)
  rows.forEach((r, y) => [...r].forEach((ch, x) => data.set(COLORS[ch], (y * w + x) * 4)))
  return { data, w, h: rows.length }
}
const kept = (mask, w) => [...mask].reduce((rows, v, i) => {
  const y = Math.floor(i / w)
  rows[y] = (rows[y] ?? '') + (v ? '#' : '.')
  return rows
}, [])

test('the neck and its soft shading are kept; the jacket and a separate hood highlight are not', () => {
  const { data, w, h } = img([
    'JJSSSSJJHH',
    'JJSSsSJJHH',
    'JJSsssJJJJ',
    'JJJSSJJJJJ',
  ])
  assert.deepEqual(kept(fillNeck(data, w, h, 3, 0), w), [
    '..####....',
    '..####....',
    '..####....',
    '...##.....',
  ])
})

test('an empty seed keeps nothing', () => {
  const { data, w, h } = img(['....', '....'])
  assert.ok(fillNeck(data, w, h, 1, 0).every((v) => v === 0))
})
